"use strict";

const PRACTICE_MODES = ["quiz", "flashcards", "match"];

// Definitions so close that both would look correct in the same question or round.
const TOO_SIMILAR = [
  ["Apply", "Use"],
  ["Find", "Calculate"],
  ["Contrast", "Distinguish"],
  ["Annotate", "Label"],
];

const practiceState = {
  set: "all",
};

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function areTooSimilar(first, second) {
  return TOO_SIMILAR.some((pair) => pair.includes(first.term) && pair.includes(second.term));
}

function pickDistinct(list, count, start = []) {
  const picked = [...start];
  for (const term of shuffled(list)) {
    if (picked.length === count) break;
    if (!picked.some((other) => other === term || areTooSimilar(other, term))) picked.push(term);
  }
  return picked;
}

function practiceTerms() {
  if (practiceState.set === "hard") return COMMAND_TERMS.filter((term) => term.hard);
  if (practiceState.set === "new") {
    const { mastered } = loadProgress();
    return COMMAND_TERMS.filter((term) => !mastered.includes(term.term));
  }
  return COMMAND_TERMS;
}

// Hides cross-references and the term's own name, which would give the answer away.
function hiddenNameDefinition(term) {
  return term.definition
    .replace(/\s*\(See also[^)]*\)\.?/, "")
    .replace(new RegExp(`\\b${term.term}s?\\b`, "gi"), "_____");
}

function showMode(mode) {
  PRACTICE_MODES.forEach((name) => {
    document.getElementById(`mode-${name}`).hidden = name !== mode;
    const tab = document.querySelector(`.tab[href="#/${name}"]`);
    tab.classList.toggle("is-active", name === mode);
    if (name === mode) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  if (mode === "quiz" && !quiz) startQuiz();
  if (mode === "flashcards") showDeck();
  if (mode === "match" && !round) startRound();
}

function resetPractice() {
  stopQuiz();
  quiz = null;
  deck = null;
  round = null;
}

function changePracticeSet(value) {
  practiceState.set = value;
  resetPractice();
  showMode(location.hash.replace("#/", ""));
}
