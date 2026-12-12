"use strict";

function refreshAppChrome() {
  const name = getName();
  const year = getYear();
  const photo = getPhoto();
  document.getElementById("header-date").textContent = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
  document.getElementById("header-name").textContent = name;
  document.getElementById("header-year").textContent = getSession() === "guest" ? `Guest · ${year}` : `${year} student`;
  setAvatar(document.getElementById("header-avatar"), name, photo);
  document.getElementById("dash-title").textContent = `Welcome back, ${name.split(" ")[0]}.`;
  document.getElementById("myp-year").value = year;
  document.getElementById("profile-name").value = name === "Student" ? "" : name;
  setAvatar(document.getElementById("profile-avatar"), name, photo);
}

function renderStats(containerId) {
  const progress = loadProgress();
  const mastered = progress.mastered.length;
  const masteryPct = Math.round((mastered / COMMAND_TERMS.length) * 100);
  const accuracy = progress.quizTotal ? Math.round((progress.quizCorrect / progress.quizTotal) * 100) : 0;
  const hours = Math.floor(progress.practiceMinutes / 60);
  const mins = progress.practiceMinutes % 60;
  const timeLabel = hours ? `${hours}h ${mins}m` : `${mins}m`;
  const stats = [
    [String(mastered), "Command terms mastered", `of ${COMMAND_TERMS.length} total`, `${masteryPct}%`],
    [`${accuracy}%`, "Quiz accuracy", progress.quizTotal ? `${progress.quizCorrect} of ${progress.quizTotal} correct` : "No quizzes yet", `${accuracy}%`],
    [String(progress.streak), "Current streak", progress.streak === 1 ? "day in a row" : "days in a row", `${Math.min(100, progress.streak * 12)}%`],
    [timeLabel, "Practice time", "spent on practice", `${Math.min(100, progress.practiceMinutes)}%`],
  ];
  document.getElementById(containerId).innerHTML = stats.map(([number, label, detail, width]) => `
    <article class="stat-card">
      <p class="stat-card__label">${label}</p>
      <p class="stat-card__value">${escapeHtml(number)}</p>
      <p class="stat-card__sub">${escapeHtml(detail)}</p>
      <div class="progress__bar"><div class="progress__fill" data-width="${width}"></div></div>
    </article>
  `).join("");
  document.querySelectorAll(`#${containerId} .progress__fill`).forEach((bar) => {
    bar.style.width = bar.dataset.width;
  });
}

function renderSyncStatus() {
  const isGuest = getSession() === "guest";
  let title = "Everything is saved.";
  let body = "Your mastered terms, quiz results and study time are stored in your account.";
  let status = "Synced with your account";
  if (isGuest) {
    title = "Guest mode";
    body = "Your progress is saved on this device only. Create an account to keep it on any device.";
    status = "Not synced";
  } else if (localStorage.getItem(KEYS.unsynced) || !isCloudReady()) {
    title = "Saved on this device.";
    body = "Your latest changes will reach your account when the connection is back.";
    status = "Waiting to sync";
  }
  document.getElementById("status-title").textContent = title;
  document.getElementById("status-body").textContent = body;
  document.getElementById("sync-text").textContent = status;
  document.getElementById("status-register").hidden = !isGuest;
}

// The parts that only apply to guests or only to accounts.
function renderSessionControls() {
  const isGuest = getSession() === "guest";
  document.getElementById("logout-label").textContent = isGuest ? "Exit guest mode" : "Log out";
  document.getElementById("delete-account").hidden = isGuest;
  document.getElementById("profile-hint").textContent = isGuest
    ? "Guest profile details stay in this browser."
    : "Profile details are saved to your account.";
}

// Called when newer data arrives from another device. Practice is left alone mid-question.
function refreshAccountViews() {
  const route = location.hash.replace("#/", "");
  if (!document.getElementById("profile-dialog").open) refreshAppChrome();
  if (route === "dashboard") renderDashboard();
  if (route === "progress") renderProgress();
}

function renderDashboard() {
  renderSyncStatus();
  renderStats("stat-grid");
  const progress = loadProgress();
  // Suggest the terms students found hardest first.
  const next = COMMAND_TERMS.find((term) => term.hard && !progress.mastered.includes(term.term))
    || COMMAND_TERMS.find((term) => !progress.mastered.includes(term.term))
    || COMMAND_TERMS[0];
  document.getElementById("continue-level").textContent = next.family;
  document.getElementById("continue-more").dataset.term = next.term;
  document.getElementById("continue-term").textContent = next.term;
  document.getElementById("continue-def").textContent = next.definition;
}

function renderProgress() {
  renderStats("progress-stats");
  const progress = loadProgress();
  const remaining = COMMAND_TERMS.length - progress.mastered.length;
  const pct = Math.round((progress.mastered.length / COMMAND_TERMS.length) * 100);
  document.getElementById("mastery-figure").innerHTML = `${progress.mastered.length} <span>of ${COMMAND_TERMS.length}</span>`;
  document.getElementById("mastery-bar").style.width = `${pct}%`;
  document.getElementById("mastery-copy").textContent = remaining
    ? `${remaining} more terms to complete your library.`
    : "You have completed the full library.";
  const familyNames = FAMILIES.filter((name) => name !== "All terms");
  document.getElementById("family-rows").innerHTML = familyNames.map((family) => {
    const group = COMMAND_TERMS.filter((term) => term.family === family);
    const done = group.filter((term) => progress.mastered.includes(term.term)).length;
    const width = group.length ? Math.round((done / group.length) * 100) : 0;
    return `<div class="family-row"><div class="family-row__meta"><strong>${family}</strong><span>${done}/${group.length}</span></div><div class="progress__bar"><div class="progress__fill" style="width:${width}%"></div></div></div>`;
  }).join("");
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const max = Math.max(8, ...progress.week);
  document.getElementById("week-bars").innerHTML = progress.week.map((value, index) => {
    const height = Math.max(3, Math.round((value / max) * 72));
    return `<div class="barchart__col"><span class="barchart__value">${value || ""}</span><div class="barchart__bar" style="height:${height}px"></div><span class="barchart__label">${labels[index]}</span></div>`;
  }).join("");
  document.getElementById("week-bars").setAttribute("aria-label", `Practice activities each day, Monday to Sunday: ${progress.week.join(", ")}`);
  document.getElementById("streak-copy").textContent = progress.streak
    ? `You are on a ${progress.streak}-day study streak.`
    : "Start a study streak today.";
  document.getElementById("hard-progress").innerHTML = COMMAND_TERMS.filter((term) => term.hard).map((term) => {
    const done = progress.mastered.includes(term.term);
    const mark = done ? `✓<span class="sr-only"> mastered</span> ` : "";
    return `<button type="button" class="term-pill${done ? " is-done" : ""}" data-term="${escapeHtml(term.term)}">${mark}${escapeHtml(term.term)}</button>`;
  }).join("");
}
