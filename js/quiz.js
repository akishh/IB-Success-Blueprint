"use strict";

const QUIZ_LENGTH = 10;
const LOADING_TIME = 600;

let quiz = null;
let quizTimer = 0;

function stopQuiz() {
  window.clearTimeout(quizTimer);
}

function showQuizPart(id) {
  ["quiz-loading", "quiz-play", "quiz-complete", "quiz-none"].forEach((part) => {
    document.getElementById(part).hidden = part !== id;
  });
}

function startQuiz() {
  stopQuiz();
  const pool = practiceTerms();
  if (!pool.length) {
    quiz = null;
    showQuizPart("quiz-none");
    return;
  }
  const items = shuffled(pool).slice(0, QUIZ_LENGTH).map((term) => ({
    term,
    options: shuffled(pickDistinct(COMMAND_TERMS, 4, [term])),
  }));
  quiz = { items, index: 0, selected: "", revealed: false, score: 0, answers: [], startedAt: Date.now() };
  renderQuiz();

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  showQuizPart("quiz-loading");
  quizTimer = window.setTimeout(() => showQuizPart("quiz-play"), reducedMotion ? 0 : LOADING_TIME);
}

function selectOption(termName) {
  if (!quiz || quiz.revealed) return;
  quiz.selected = termName;
  renderQuiz();
  document.querySelector(".option-btn.is-selected").focus();
}

function renderQuiz() {
  const item = quiz.items[quiz.index];
  const total = quiz.items.length;
  const answered = quiz.index + (quiz.revealed ? 1 : 0);
  document.getElementById("quiz-chip").textContent = `Question ${quiz.index + 1} of ${total}`;
  document.getElementById("quiz-pct").textContent = `${Math.round((answered / total) * 100)}%`;
  document.getElementById("quiz-bar").style.transform = `scaleX(${answered / total})`;
  document.getElementById("quiz-question").textContent = hiddenNameDefinition(item.term);
  document.getElementById("quiz-options").innerHTML = item.options.map((option) => {
    const classes = ["btn", "btn--outline", "option-btn"];
    const isSelected = quiz.selected === option.term;
    if (isSelected) classes.push("is-selected");
    if (quiz.revealed && option.term === item.term.term) classes.push("is-right");
    if (quiz.revealed && isSelected && option.term !== item.term.term) classes.push("is-wrong");
    return `<button type="button" class="${classes.join(" ")}" data-option="${encodeURIComponent(option.term)}" aria-pressed="${isSelected}" ${quiz.revealed ? "disabled" : ""}>${escapeHtml(option.term)}</button>`;
  }).join("");

  const feedback = document.getElementById("quiz-feedback");
  const action = document.getElementById("quiz-action");
  if (!quiz.revealed) {
    feedback.hidden = true;
    action.textContent = "Check answer";
    action.disabled = !quiz.selected;
    return;
  }
  const correct = quiz.selected === item.term.term;
  const title = correct
    ? `<span class="check" aria-hidden="true">✓</span> Correct`
    : `Not quite. It was ${escapeHtml(item.term.term)}.`;
  feedback.hidden = false;
  feedback.className = `quiz-feedback quiz-reveal ${correct ? "is-right" : "is-wrong"}`;
  feedback.innerHTML = `<p class="feedback-title">${title}</p><p class="feedback-body">How to answer: ${escapeHtml(item.term.steps.join(" "))}</p>`;
  action.disabled = false;
  action.textContent = quiz.index === total - 1 ? "See results" : "Next question";
}

function checkOrAdvanceQuiz() {
  if (!quiz) return;
  const item = quiz.items[quiz.index];
  if (!quiz.revealed) {
    if (!quiz.selected) return;
    const correct = quiz.selected === item.term.term;
    quiz.revealed = true;
    quiz.answers.push({ term: item.term, selected: quiz.selected, correct });
    if (correct) {
      quiz.score += 1;
      markMastered(item.term.term);
    }
    renderQuiz();
    return;
  }
  if (quiz.index === quiz.items.length - 1) {
    finishQuiz();
    return;
  }
  quiz.index += 1;
  quiz.selected = "";
  quiz.revealed = false;
  renderQuiz();
}

function reviewHtml(entry) {
  const definition = escapeHtml(hiddenNameDefinition(entry.term));
  const name = escapeHtml(entry.term.term);
  if (entry.correct) {
    return `<li class="result-item result-item--correct"><span class="result-item__icon" aria-hidden="true">✓</span><div><p><span class="sr-only">Correct: </span>${name}</p><p class="result-item__ans">${definition}</p></div></li>`;
  }
  return `<li class="result-item result-item--wrong"><span class="result-item__icon" aria-hidden="true">!</span><div><p>${definition}</p><p class="result-item__ans">You answered <b>${escapeHtml(entry.selected)}</b>. Correct: <b>${name}</b>.</p><button type="button" class="term-card__more" data-term="${name}">How to answer ${name}</button></div></li>`;
}

function finishQuiz() {
  const progress = loadProgress();
  progress.quizCorrect += quiz.score;
  progress.quizTotal += quiz.items.length;
  saveProgress(progress);
  recordActivity(minutesSince(quiz.startedAt));

  const percent = Math.round((quiz.score / quiz.items.length) * 100);
  let verdict = "Review the terms below and try again.";
  if (percent >= 90) verdict = "Nearly every term was correct.";
  else if (percent >= 75) verdict = "Most terms were correct.";
  else if (percent >= 50) verdict = "Half or more were correct. Review and retry.";

  showQuizPart("quiz-complete");
  document.getElementById("quiz-score").innerHTML = `${quiz.score} <span>/ ${quiz.items.length}</span>`;
  document.getElementById("quiz-summary").textContent = `${percent}% accuracy. ${verdict}`;
  document.getElementById("quiz-review").innerHTML = quiz.answers.map(reviewHtml).join("");
}
