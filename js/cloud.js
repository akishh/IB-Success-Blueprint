"use strict";

const SERVER_WAIT = 10000;

const cloud = {
  auth: null,
  db: null,
  user: null,
  stopListening: null,
  waitTimer: 0,
  ready: false,
  revision: 0,
  // Set while a new account is being registered.
  newName: "",
};

function isCloudReady() {
  return Boolean(cloud.auth);
}

function initCloud() {
  if (!FIREBASE_CONFIG.apiKey || !FIREBASE_CONFIG.projectId || !window.firebase) return;
  try {
    firebase.initializeApp(FIREBASE_CONFIG);
    cloud.db = firebase.firestore();
    cloud.auth = firebase.auth();
    cloud.auth.onAuthStateChanged(handleAuthChange);
  } catch (error) {
    console.error(error);
    cloud.auth = null;
  }
}

function userDocument() {
  return cloud.db.collection("users").doc(cloud.user.uid);
}

function handleAuthChange(user) {
  stopSync();
  cloud.user = user;
  if (user) startSync(user);
  else if (getSession() === "account") endAccountSession();
}

function startSync(user) {
  if (localStorage.getItem(KEYS.uid) !== user.uid) {
    clearData("account");
  } else if (getSession() === "account") {
    // This device already has a copy, so it can be used before the server answers.
    cloud.ready = true;
    if (localStorage.getItem(KEYS.unsynced)) pushAccount();
  }

  cloud.waitTimer = window.setTimeout(() => {
    if (!cloud.ready) syncFailed("The server did not answer. Check your connection and try again.");
  }, SERVER_WAIT);

  cloud.stopListening = userDocument().onSnapshot(
    { includeMetadataChanges: true },
    (snapshot) => handleSnapshot(snapshot, user),
    (error) => {
      console.error(error);
      syncFailed("Your saved data could not be loaded. Please try again later.");
    },
  );
}

function stopSync() {
  window.clearTimeout(cloud.waitTimer);
  if (cloud.stopListening) cloud.stopListening();
  cloud.stopListening = null;
  cloud.ready = false;
}

function syncFailed(message) {
  if (cloud.ready) return;
  toast(message);
  stopSync();
  resetAuthForms();
  cloud.auth.signOut();
}

function handleSnapshot(snapshot, user) {
  if (snapshot.metadata.hasPendingWrites) return;
  // An empty answer from the cache does not prove the account is new.
  if (snapshot.metadata.fromCache && (!snapshot.exists || !cloud.ready)) return;

  if (!snapshot.exists) {
    if (cloud.ready) pushAccount();
    else createAccountData(user);
    return;
  }
  if (!localStorage.getItem(KEYS.unsynced)) cacheAccount(user.uid, snapshot.data());
  enterAccount();
}

function cacheAccount(uid, data) {
  localStorage.setItem(KEYS.uid, uid);
  writeValue("name", data.name || "", "account");
  writeValue("year", data.year || "", "account");
  writeValue("photo", data.photo || "", "account");
  writeValue("progress", JSON.stringify(data.progress || emptyProgress()), "account");
}

// First sign-in of a new account: guest progress moves into it when it was just registered.
function createAccountData(user) {
  const isNew = Boolean(cloud.newName);
  cacheAccount(user.uid, {
    name: cloud.newName || user.displayName || user.email.split("@")[0],
    year: isNew ? readValue("year", "guest") : "",
    photo: isNew ? readValue("photo", "guest") : "",
    progress: isNew ? loadProgress("guest") : emptyProgress(),
  });
  if (isNew) clearData("guest");
  enterAccount();
  cloudChanged();
}

function enterAccount() {
  const justSignedIn = !cloud.ready || getSession() !== "account";
  window.clearTimeout(cloud.waitTimer);
  cloud.ready = true;
  if (!justSignedIn) {
    refreshAccountViews();
    return;
  }
  setSession("account");
  cloud.newName = "";
  resetPractice();
  resetAuthForms();
  navigate("dashboard");
  toast(`Welcome, ${getName().split(" ")[0]}!`);
}

function cloudChanged() {
  if (getSession() !== "account") return;
  localStorage.setItem(KEYS.unsynced, "yes");
  pushAccount();
}

function pushAccount() {
  if (!cloud.ready || !cloud.user) return;
  cloud.revision += 1;
  const revision = cloud.revision;
  userDocument()
    .set({
      name: getName().slice(0, 60),
      year: getYear(),
      photo: getPhoto(),
      progress: loadProgress("account"),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    })
    .then(() => {
      // A newer change may still be on its way.
      if (revision === cloud.revision) localStorage.removeItem(KEYS.unsynced);
      renderSyncStatus();
    })
    .catch((error) => {
      console.error(error);
      toast("Couldn't save to your account.");
    });
  renderSyncStatus();
}

function endAccountSession() {
  stopSync();
  clearData("account");
  setSession("");
  resetPractice();
  navigate("welcome");
}

async function deleteAccount() {
  const user = cloud.user;
  if (!user || !cloud.ready) {
    toast("Connect to the internet to delete your account.");
    return;
  }
  // Firebase only deletes accounts that signed in recently.
  if (Date.now() - Date.parse(user.metadata.lastSignInTime) > 5 * 60000) {
    toast("For safety, log out, log in again and then delete.");
    return;
  }
  if (!window.confirm("Delete your account and all of its progress? This cannot be undone.")) return;
  const reference = userDocument();
  stopSync();
  try {
    await reference.delete();
    await user.delete();
    endAccountSession();
    toast("Your account was deleted.");
  } catch (error) {
    console.error(error);
    toast("The account could not be deleted. Please try again.");
    startSync(user);
  }
}
