"use strict";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const AUTH_MESSAGES = {
  "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
  "auth/invalid-credential": "Email or password is incorrect.",
  "auth/user-not-found": "Email or password is incorrect.",
  "auth/wrong-password": "Email or password is incorrect.",
  "auth/weak-password": "Please choose a stronger password.",
  "auth/too-many-requests": "Too many attempts. Wait a few minutes and try again.",
  "auth/network-request-failed": "No connection. Check your internet and try again.",
  "auth/operation-not-allowed": "Email sign-in is not switched on for this project yet.",
};

function authMessage(error) {
  return AUTH_MESSAGES[error.code] || "Something went wrong. Please try again.";
}

function setFieldError(id, message) {
  const input = document.getElementById(id);
  const error = document.querySelector(`[data-error-for="${id}"]`);
  input.classList.toggle("is-invalid", Boolean(message));
  error.textContent = message || "";
  error.classList.toggle("is-visible", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function setFormError(id, message) {
  const error = document.getElementById(id);
  error.textContent = message;
  error.hidden = !message;
}

function passwordProblem(password) {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-zA-Z]/.test(password)) return "Password must contain at least one letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  return "";
}

function setBusy(buttonId, label) {
  const button = document.getElementById(buttonId);
  button.dataset.label = button.innerHTML;
  button.textContent = label;
  button.disabled = true;
}

function resetAuthForms() {
  ["login-submit", "register-submit"].forEach((id) => {
    const button = document.getElementById(id);
    if (button.dataset.label) button.innerHTML = button.dataset.label;
    delete button.dataset.label;
    button.disabled = !isCloudReady();
  });
  document.querySelectorAll(".form-notice").forEach((notice) => {
    notice.hidden = isCloudReady();
  });
}

function handleLogin(event) {
  event.preventDefault();
  if (!isCloudReady()) return;
  setFormError("login-form-error", "");
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  setFieldError("login-email", EMAIL_RE.test(email) ? "" : "That doesn’t look like a valid email address.");
  setFieldError("login-password", password ? "" : "Enter your password.");
  if (!EMAIL_RE.test(email) || !password) return;

  setBusy("login-submit", "Logging in…");
  cloud.newName = "";
  cloud.auth.signInWithEmailAndPassword(email, password)
    .then(() => event.target.reset())
    .catch((error) => {
      resetAuthForms();
      setFormError("login-form-error", authMessage(error));
    });
}

function handleRegister(event) {
  event.preventDefault();
  if (!isCloudReady()) return;
  setFormError("register-form-error", "");
  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value;
  const confirm = document.getElementById("register-confirm").value;
  const pwProblem = passwordProblem(password);
  setFieldError("register-name", name ? "" : "Please tell us your name.");
  setFieldError("register-email", EMAIL_RE.test(email) ? "" : "That doesn’t look like a valid email address.");
  setFieldError("register-password", pwProblem);
  setFieldError("register-confirm", password === confirm ? "" : "Passwords do not match.");
  const agreed = document.getElementById("register-consent").checked;
  setFieldError("register-consent", agreed ? "" : "Tick the box to agree before creating an account.");
  if (!name || !EMAIL_RE.test(email) || pwProblem || password !== confirm || !agreed) return;

  setBusy("register-submit", "Creating account…");
  cloud.newName = name;
  cloud.auth.createUserWithEmailAndPassword(email, password)
    .then((result) => {
      event.target.reset();
      return result.user.updateProfile({ displayName: name });
    })
    .catch((error) => {
      cloud.newName = "";
      resetAuthForms();
      setFormError("register-form-error", authMessage(error));
    });
}

function resetPassword() {
  setFormError("login-form-error", "");
  if (!isCloudReady()) return;
  const email = document.getElementById("login-email").value.trim();
  if (!EMAIL_RE.test(email)) {
    setFieldError("login-email", "Type your email here first, then press “Forgot password?”.");
    return;
  }
  setFieldError("login-email", "");
  const sent = "If an account exists for that email, a reset link is on its way. Check spam too.";
  cloud.auth.sendPasswordResetEmail(email)
    .then(() => toast(sent))
    .catch((error) => {
      if (error.code === "auth/user-not-found") toast(sent);
      else setFormError("login-form-error", authMessage(error));
    });
}

function continueAsGuest() {
  setSession("guest");
  resetPractice();
  navigate("dashboard");
}

function logout() {
  if (getSession() === "guest") {
    setSession("");
    resetPractice();
    navigate("welcome");
    return;
  }
  if (!isCloudReady()) {
    toast("Connect to the internet and reload the page to log out.");
    return;
  }
  if (localStorage.getItem(KEYS.unsynced)
    && !window.confirm("Your latest progress has not reached the server yet. Log out and lose it?")) {
    return;
  }
  endAccountSession();
  cloud.auth.signOut();
}

function togglePassword(button) {
  const ids = button.dataset.togglePassword.split(",");
  const show = ids.some((id) => document.getElementById(id).type === "password");
  ids.forEach((id) => {
    document.getElementById(id).type = show ? "text" : "password";
  });
  button.textContent = show ? "Hide" : "Show";
}
