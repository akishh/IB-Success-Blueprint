"use strict";

const ROUND_SIZE = 5;

let round = null;

function startRound() {
  const pool = practiceTerms();
  // A small set is topped up so there is always something to tell apart.
  const size = Math.min(ROUND_SIZE, pool.length);
  let terms = pickDistinct(pool, size);
  if (terms.length && terms.length < 3) terms = pickDistinct(COMMAND_TERMS, 3, terms);
  round = {
    terms: shuffled(terms),
    definitions: shuffled(terms),
    matched: [],
    selected: "",
    mistakes: 0,
    startedAt: Date.now(),
  };
  document.getElementById("match-status").textContent = "";
  renderRound();
}

function renderRound() {
  const hasTerms = round.terms.length > 0;
  document.getElementById("match-area").hidden = !hasTerms;
  document.getElementById("match-none").hidden = hasTerms;

  document.getElementById("match-terms").innerHTML = round.terms.map((term) => {
    const done = round.matched.includes(term.term);
    const selected = round.selected === term.term;
    return `<button type="button" class="match-item match-term${done ? " is-right" : ""}${selected ? " is-selected" : ""}" data-match-term="${escapeHtml(term.term)}" draggable="${!done}" aria-pressed="${selected}" ${done ? "disabled" : ""}>${escapeHtml(term.term)}</button>`;
  }).join("");

  document.getElementById("match-definitions").innerHTML = round.definitions.map((term) => {
    const done = round.matched.includes(term.term);
    const label = done ? `<strong>✓ ${escapeHtml(term.term)}</strong> ` : "";
    return `<button type="button" class="match-item${done ? " is-right" : ""}" data-match-definition="${escapeHtml(term.term)}" ${done ? "disabled" : ""}>${label}${escapeHtml(hiddenNameDefinition(term))}</button>`;
  }).join("");

  document.getElementById("match-score").textContent =
    `${round.matched.length} of ${round.terms.length} matched · ${round.mistakes} ${round.mistakes === 1 ? "mistake" : "mistakes"}`;
}

function selectMatchTerm(name) {
  round.selected = round.selected === name ? "" : name;
  renderRound();
  document.querySelector(`[data-match-term="${name}"]`).focus();
}

function tryMatch(termName, definitionName) {
  const status = document.getElementById("match-status");
  if (!termName) {
    status.textContent = "Pick a term first, then its definition.";
    return;
  }
  round.selected = "";

  if (termName !== definitionName) {
    round.mistakes += 1;
    renderRound();
    const target = document.querySelector(`[data-match-definition="${definitionName}"]`);
    target.classList.add("is-wrong");
    target.focus();
    status.textContent = `${termName} does not match that definition. Try again.`;
    return;
  }

  round.matched.push(termName);
  renderRound();
  status.textContent = `Correct: ${termName}.`;
  if (round.matched.length === round.terms.length) {
    recordActivity(minutesSince(round.startedAt));
    status.textContent = `All matched with ${round.mistakes} ${round.mistakes === 1 ? "mistake" : "mistakes"}. Start a new round to keep going.`;
    document.getElementById("match-new").focus();
  } else {
    document.querySelector(".match-term:not(:disabled)").focus();
  }
}

function bindMatchEvents() {
  const board = document.getElementById("match-board");

  board.addEventListener("click", (event) => {
    const term = event.target.closest("[data-match-term]");
    if (term) selectMatchTerm(term.dataset.matchTerm);
    const definition = event.target.closest("[data-match-definition]");
    if (definition) tryMatch(round.selected, definition.dataset.matchDefinition);
  });

  board.addEventListener("dragstart", (event) => {
    const term = event.target.closest("[data-match-term]");
    if (term) event.dataTransfer.setData("text/plain", term.dataset.matchTerm);
  });

  board.addEventListener("dragover", (event) => {
    if (event.target.closest("[data-match-definition]:not(:disabled)")) event.preventDefault();
  });

  board.addEventListener("drop", (event) => {
    const definition = event.target.closest("[data-match-definition]:not(:disabled)");
    if (!definition) return;
    event.preventDefault();
    const name = event.dataTransfer.getData("text/plain");
    if (round.terms.some((term) => term.term === name)) tryMatch(name, definition.dataset.matchDefinition);
  });
}
