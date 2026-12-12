"use strict";

const COMPARE_PAIRS = [
  {
    terms: ["Describe", "Explain"],
    difference: "Describe says what happens. Explain says why it happens.",
    task: "A cup of hot tea is left on a table.",
    prompts: ["Describe what happens to the temperature of the tea.", "Explain why the temperature of the tea changes."],
    answers: ["The temperature falls quickly at first, then more slowly, until it reaches room temperature.", "The tea is hotter than the air, so thermal energy moves from the tea to its surroundings. As the difference gets smaller, the transfer slows down."],
  },
  {
    terms: ["Analyse", "Evaluate"],
    difference: "Analyse breaks something into parts and links them. Evaluate judges how good it is.",
    task: "A school replaces paper textbooks with tablets.",
    prompts: ["Analyse the effects of the change.", "Evaluate the change."],
    answers: ["The change affects cost, because devices must be bought and repaired; learning, because students can search and watch videos; and attention, because other apps are close. Cost and attention both depend on school rules.", "A strength is quick access to up-to-date material. A limitation is the price and the distraction. Overall the change is worthwhile only if the school can manage how tablets are used."],
  },
  {
    terms: ["Compare", "Contrast"],
    difference: "Compare asks for similarities only. Contrast asks for differences only.",
    task: "Look at rivers and lakes.",
    prompts: ["Compare rivers and lakes.", "Contrast rivers and lakes."],
    answers: ["Both rivers and lakes are bodies of water on land, and both can supply drinking water and homes for fish.", "A river flows in one direction along a channel, whereas a lake is water held in a basin with little flow."],
  },
  {
    terms: ["Outline", "Summarize"],
    difference: "Outline gives the main points of a topic. Summarize reduces a longer text or set of information to its theme.",
    task: "You have read a three-page article about plastic pollution.",
    prompts: ["Outline the sources of plastic pollution.", "Summarize the article."],
    answers: ["The main sources are packaging, fishing equipment and tiny fibres from clothes.", "The article argues that plastic pollution is growing and harms sea life, and that using less plastic matters more than cleaning it up later."],
  },
  {
    terms: ["Explain", "Justify"],
    difference: "Explain gives reasons why something happens. Justify gives reasons why your answer or choice is right.",
    task: "A student walks to school instead of going by car.",
    prompts: ["Explain how walking affects the heart rate.", "Justify the decision to walk."],
    answers: ["Muscles need more oxygen while walking, so the heart beats faster to carry more oxygen to them.", "Walking is the better choice because it is daily exercise and produces no exhaust gases, and the school is only ten minutes away."],
  },
];

let activePair = 0;

function renderCompare() {
  document.getElementById("pair-chips").innerHTML = COMPARE_PAIRS
    .map((pair, index) => chipHtml(pair.terms.join(" vs "), "data-pair", index, index === activePair))
    .join("");

  const pair = COMPARE_PAIRS[activePair];
  document.getElementById("pair-difference").textContent = pair.difference;
  document.getElementById("pair-task").textContent = pair.task;
  document.getElementById("pair-columns").innerHTML = pair.terms.map((name, side) => {
    const term = findTerm(name);
    return `
      <article class="panel compare-card">
        <h2 class="compare-card__name">${escapeHtml(term.term)}</h2>
        <p class="term-card__def">${escapeHtml(term.definition)}</p>
        <h3>How to answer</h3>
        <ol>${term.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
        <h3>${escapeHtml(pair.prompts[side])}</h3>
        <div class="answer answer--strong"><p>${escapeHtml(pair.answers[side])}</p></div>
      </article>
    `;
  }).join("");
}

function selectPair(index) {
  activePair = index;
  renderCompare();
}
