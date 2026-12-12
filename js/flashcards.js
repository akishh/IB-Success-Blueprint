"use strict";

let deck = null;

function showDeck() {
  if (!deck) {
    deck = { cards: shuffled(practiceTerms()), index: 0, flipped: false, definitionFirst: false };
    document.getElementById("card-direction").checked = false;
  }
  renderCard();
}

function renderCard() {
  const hasCards = deck.cards.length > 0;
  document.getElementById("card-area").hidden = !hasCards;
  document.getElementById("card-none").hidden = hasCards;
  if (!hasCards) return;

  const term = deck.cards[deck.index];
  const steps = `<ol>${term.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`;
  const name = `<p class="flashcard__term">${escapeHtml(term.term)}</p>`;
  const front = document.getElementById("card-front");
  const back = document.getElementById("card-back");

  if (deck.definitionFirst) {
    front.innerHTML = `<p class="kicker">Which term?</p><p class="flashcard__definition">${escapeHtml(hiddenNameDefinition(term))}</p>`;
    back.innerHTML = `${name}<h3>How to answer</h3>${steps}`;
  } else {
    front.innerHTML = `<p class="kicker">Command term</p>${name}`;
    back.innerHTML = `<p class="flashcard__definition">${escapeHtml(term.definition)}</p><h3>How to answer</h3>${steps}`;
  }

  document.getElementById("card-count").textContent = `Card ${deck.index + 1} of ${deck.cards.length}`;
  const isMastered = loadProgress().mastered.includes(term.term);
  const masterButton = document.getElementById("card-master");
  masterButton.textContent = isMastered ? "✓ Mastered" : "Mark as mastered";
  masterButton.setAttribute("aria-pressed", String(isMastered));
  setFlipped(deck.flipped);
}

function setFlipped(flipped) {
  deck.flipped = flipped;
  document.getElementById("flashcard").classList.toggle("is-flipped", flipped);
  // The hidden face must not be read by screen readers.
  document.getElementById("card-front").setAttribute("aria-hidden", String(flipped));
  document.getElementById("card-back").setAttribute("aria-hidden", String(!flipped));
}

function flipCard() {
  setFlipped(!deck.flipped);
}

function moveCard(step) {
  const total = deck.cards.length;
  deck.index = (deck.index + step + total) % total;
  // Turn back without the animation, so the next answer is never visible mid-flip.
  const card = document.getElementById("flashcard");
  card.classList.add("no-motion");
  deck.flipped = false;
  renderCard();
  card.offsetHeight;
  card.classList.remove("no-motion");
}

function setCardDirection(definitionFirst) {
  deck.definitionFirst = definitionFirst;
  moveCard(0);
}

function toggleMastered() {
  const term = deck.cards[deck.index].term;
  if (loadProgress().mastered.includes(term)) {
    unmarkMastered(term);
  } else {
    markMastered(term);
    recordActivity(0);
    toast(`${term} marked as mastered.`);
  }
  renderCard();
}
