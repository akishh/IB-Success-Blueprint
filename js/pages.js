"use strict";

const termsView = {
  filter: "All terms",
  query: "",
};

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
  document.getElementById("header-year").textContent = `${year} student`;
  setAvatar(document.getElementById("header-avatar"), name, photo);
  document.getElementById("dash-title").textContent = `Welcome back, ${name.split(" ")[0]}.`;
  document.getElementById("myp-year").value = year;
  document.getElementById("profile-name").value = name === "Student" ? "" : name;
  setAvatar(document.getElementById("profile-avatar"), name, photo);
}

function renderDashboard() {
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
    [timeLabel, "Practice time", "saved in this browser", `${Math.min(100, progress.practiceMinutes)}%`],
  ];
  document.getElementById("stat-grid").innerHTML = stats.map(([number, label, detail, width]) => `
    <article class="stat-card">
      <p class="stat-card__label">${label}</p>
      <p class="stat-card__value">${escapeHtml(number)}</p>
      <p class="stat-card__sub">${escapeHtml(detail)}</p>
      <div class="progress__bar"><div class="progress__fill" data-width="${width}"></div></div>
    </article>
  `).join("");
  document.querySelectorAll("#stat-grid .progress__fill").forEach((bar) => {
    bar.style.width = bar.dataset.width;
  });
  const next = COMMAND_TERMS.find((term) => !progress.mastered.includes(term.term)) || COMMAND_TERMS[20];
  document.getElementById("continue-level").textContent = next.difficulty;
  document.getElementById("continue-term").textContent = next.term;
  document.getElementById("continue-def").textContent = next.definition;
}

function renderTerms() {
  const query = termsView.query.trim().toLowerCase();
  const terms = COMMAND_TERMS.filter((term) => {
    const matchesFilter = termsView.filter === "All terms" || term.family === termsView.filter;
    const matchesQuery = `${term.term} ${term.definition} ${term.action} ${term.family}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  document.getElementById("term-filters").innerHTML = FAMILIES.map((item) => {
    const isActive = item === termsView.filter;
    return `<button type="button" class="chip${isActive ? " is-active" : ""}" data-filter="${item}" aria-pressed="${isActive}">${item}</button>`;
  }).join("");
  document.getElementById("term-count").textContent = `${terms.length} ${terms.length === 1 ? "term" : "terms"} found`;
  document.getElementById("term-empty").hidden = terms.length > 0;
  document.getElementById("term-grid").innerHTML = terms.map((term) => `
    <article class="term-card">
      <div class="term-card__head">
        <h2 class="term-card__name">${escapeHtml(term.term)}</h2>
        <span class="badge">${escapeHtml(term.family)}</span>
      </div>
      <p class="term-card__def">${escapeHtml(term.definition)}</p>
    </article>
  `).join("");
}

function resetTermSearch() {
  termsView.filter = "All terms";
  termsView.query = "";
  document.getElementById("term-search").value = "";
  renderTerms();
}

function renderProgress() {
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
    return `<div class="barchart__col"><div class="barchart__bar" style="height:${height}px"></div><span class="barchart__label">${labels[index]}</span></div>`;
  }).join("");
  document.getElementById("week-bars").setAttribute("aria-label", `Quizzes finished each day, Monday to Sunday: ${progress.week.join(", ")}`);
  document.getElementById("streak-copy").textContent = progress.streak
    ? `You are on a ${progress.streak}-day study streak.`
    : "Start a study streak today.";
}
