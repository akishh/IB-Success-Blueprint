"use strict";

const QUIZ_LENGTH = 16;

let quiz = null;

function shuffled(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Cross-references and the term's own name would give the answer away.
function quizDefinition(term) {
  return term.definition
    .replace(/\s*\(See also[^)]*\)\.?/, "")
    .replace("“Show that” questions", "These questions");
}

function startQuiz() {
  const items = shuffled(COMMAND_TERMS).slice(0, QUIZ_LENGTH).map((term) => {
    const distractors = shuffled(COMMAND_TERMS.filter((other) => other.id !== term.id)).slice(0, 3);
    return {
      term,
      options: shuffled([term, ...distractors]),
    };
  });
  quiz = { items, index: 0, selected: "", revealed: false, score: 0, answers: [] };
  document.getElementById("quiz-play").hidden = false;
  document.getElementById("quiz-complete").hidden = true;
  renderQuiz();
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
  document.getElementById("quiz-step").textContent = `Question ${quiz.index + 1} of ${total}`;
  document.getElementById("quiz-chip").textContent = `Question ${quiz.index + 1} of ${total}`;
  document.getElementById("quiz-pct").textContent = `${Math.round((quiz.index / total) * 100)}%`;
  document.getElementById("quiz-bar").style.width = `${((quiz.index + 1) / total) * 100}%`;
  document.getElementById("quiz-question").textContent = quizDefinition(item.term);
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
    action.textContent = "Check answer →";
    action.disabled = !quiz.selected;
  } else {
    const correct = quiz.selected === item.term.term;
    feedback.hidden = false;
    feedback.className = `quiz-feedback quiz-reveal ${correct ? "is-right" : "is-wrong"}`;
    feedback.innerHTML = correct
      ? `<p class="feedback-title"><span class="check" aria-hidden="true">✓</span> Correct</p>`
      : `<p class="feedback-title">Not quite — it was ${escapeHtml(item.term.term)}.</p><p class="feedback-body">How to answer: ${escapeHtml(item.term.steps.join(" "))}</p>`;
    action.disabled = false;
    action.textContent = quiz.index === total - 1 ? "See results →" : "Next question →";
  }
}

function checkOrAdvanceQuiz() {
  if (!quiz) return;
  const item = quiz.items[quiz.index];
  if (!quiz.revealed) {
    if (!quiz.selected) return;
    const correct = quiz.selected === item.term.term;
    quiz.revealed = true;
    quiz.answers.push({
      definition: quizDefinition(item.term),
      selected: quiz.selected,
      answer: item.term.term,
      action: item.term.steps.join(" "),
      correct,
    });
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

function finishQuiz() {
  const progress = loadProgress();
  progress.quizCorrect += quiz.score;
  progress.quizTotal += quiz.items.length;
  saveProgress(progress);
  recordActivity(8);
  const percent = Math.round((quiz.score / quiz.items.length) * 100);
  let verdict = "Keep practising — it will click.";
  if (percent >= 90) verdict = "Outstanding — you own these terms.";
  else if (percent >= 75) verdict = "Strong work — solid recall.";
  else if (percent >= 50) verdict = "Good effort — review and retry.";
  document.getElementById("quiz-play").hidden = true;
  document.getElementById("quiz-complete").hidden = false;
  document.getElementById("quiz-score").innerHTML = `${quiz.score} <span>/ ${quiz.items.length}</span>`;
  document.getElementById("quiz-summary").textContent = `${percent}% accuracy — ${verdict}`;
  document.getElementById("quiz-review").innerHTML = quiz.answers.map((entry) => {
    if (entry.correct) {
      return `<li class="result-item result-item--correct"><span class="result-item__icon" aria-hidden="true">✓</span><div><p>${escapeHtml(entry.definition)}</p></div></li>`;
    }
    return `<li class="result-item result-item--wrong"><span class="result-item__icon" aria-hidden="true">!</span><div><p>${escapeHtml(entry.definition)}</p><p class="result-item__ans">You answered <b>${escapeHtml(entry.selected)}</b>. Correct: <b>${escapeHtml(entry.answer)}</b>. ${escapeHtml(entry.action)}</p></div></li>`;
  }).join("");
}
