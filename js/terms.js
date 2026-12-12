"use strict";

const termsView = {
  family: "All terms",
  subject: "all",
  hardOnly: false,
  query: "",
};

function findTerm(name) {
  return COMMAND_TERMS.find((term) => term.term === name);
}

function matchesTerm(term) {
  if (termsView.family !== "All terms" && term.family !== termsView.family) return false;
  if (termsView.subject !== "all" && !term.subjects.includes(termsView.subject)) return false;
  if (termsView.hardOnly && !term.hard) return false;
  const text = [term.term, ...(term.aliases || []), term.definition, term.family].join(" ").toLowerCase();
  return text.includes(termsView.query.trim().toLowerCase());
}

// Terms whose name starts with the search go first, so "use" shows Use before definitions that contain it.
function searchRank(term) {
  const query = termsView.query.trim().toLowerCase();
  const names = [term.term, ...(term.aliases || [])];
  return names.some((name) => name.toLowerCase().startsWith(query)) ? 0 : 1;
}

function chipHtml(label, attribute, value, isActive) {
  return `<button type="button" class="chip${isActive ? " is-active" : ""}" ${attribute}="${value}" aria-pressed="${isActive}">${escapeHtml(label)}</button>`;
}

function renderTermFilters() {
  document.getElementById("term-filters").innerHTML = FAMILIES
    .map((family) => chipHtml(family, "data-family", family, family === termsView.family))
    .join("");

  const subjects = [["all", "All subjects"], ...Object.entries(SUBJECTS)];
  const subjectChips = subjects.map(([key, label]) => chipHtml(label, "data-subject", key, key === termsView.subject));
  subjectChips.push(chipHtml("★ Hardest in our survey", "data-hard", "toggle", termsView.hardOnly));
  document.getElementById("subject-filters").innerHTML = subjectChips.join("");
}

function renderTerms() {
  const terms = COMMAND_TERMS.filter(matchesTerm).sort((a, b) => searchRank(a) - searchRank(b));
  renderTermFilters();
  document.getElementById("term-count").textContent = `${terms.length} ${terms.length === 1 ? "term" : "terms"} found`;
  document.getElementById("term-empty").hidden = terms.length > 0;
  document.getElementById("term-grid").innerHTML = terms.map((term) => `
    <article class="term-card">
      <div class="term-card__head">
        <h2 class="term-card__name">${escapeHtml(term.term)}</h2>
        <span class="badge">${escapeHtml(term.family)}</span>
      </div>
      ${term.hard ? `<span class="badge badge--hard">★ Students find this hard</span>` : ""}
      <p class="term-card__def">${escapeHtml(term.definition)}</p>
      <button type="button" class="term-card__more" data-term="${escapeHtml(term.term)}" aria-haspopup="dialog">How to answer →<span class="sr-only"> ${escapeHtml(term.term)}</span></button>
    </article>
  `).join("");
}

function resetTermSearch() {
  termsView.family = "All terms";
  termsView.subject = "all";
  termsView.hardOnly = false;
  termsView.query = "";
  document.getElementById("term-search").value = "";
  renderTerms();
}

function openTerm(name) {
  const term = findTerm(name);
  if (!term) return;
  const tips = Object.entries(term.tips || {})
    .map(([key, tip]) => `<li><strong>${escapeHtml(SUBJECTS[key])}:</strong> ${escapeHtml(tip)}</li>`)
    .join("");

  document.getElementById("term-title").textContent = term.term;
  document.getElementById("term-detail").innerHTML = `
    <div class="tag-row">
      <span class="badge">${escapeHtml(term.family)}</span>
      ${term.subjects.map((key) => `<span class="badge">${escapeHtml(SUBJECTS[key])}</span>`).join("")}
    </div>
    <h3>Official definition</h3>
    <p>${escapeHtml(term.definition)}</p>
    <h3>How to answer</h3>
    <ol>${term.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
    <h3>Example task</h3>
    <p>${escapeHtml(term.task)}</p>
    <div class="answer answer--weak"><p class="answer__label">✗ Weak answer</p><p>${escapeHtml(term.weak)}</p></div>
    <div class="answer answer--strong"><p class="answer__label">✓ Good answer</p><p>${escapeHtml(term.strong)}</p></div>
    <p class="answer__why"><strong>Why it works:</strong> ${escapeHtml(term.why)}</p>
    ${tips ? `<h3>By subject</h3><ul>${tips}</ul>` : ""}
  `;
  openDialog("term-dialog");
  document.getElementById("term-dialog").scrollTop = 0;
}
