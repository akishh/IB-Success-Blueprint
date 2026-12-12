"use strict";

const PHOTO_LIMIT = 300000;

function handlePageClick(event) {
  const themeButton = event.target.closest("[data-theme-toggle]");
  if (themeButton) toggleTheme();

  const dialogButton = event.target.closest("[data-open-dialog]");
  if (dialogButton) openDialog(dialogButton.dataset.openDialog);

  const closeButton = event.target.closest("[data-close-dialog]");
  if (closeButton) closeButton.closest("dialog").close();

  // A click on the dialog element itself means the backdrop was clicked.
  if (event.target.matches("dialog")) event.target.close();

  if (event.target.closest("[data-feedback]")) openFeedback();

  const passwordButton = event.target.closest("[data-toggle-password]");
  if (passwordButton) togglePassword(passwordButton);

  const chip = event.target.closest(".chip");
  if (chip) handleChip(chip);

  const termButton = event.target.closest("[data-term]");
  if (termButton) openTerm(termButton.dataset.term);

  const option = event.target.closest("[data-option]");
  if (option) selectOption(decodeURIComponent(option.dataset.option));
}

function handleChip(chip) {
  const group = chip.parentElement.id;
  const { family, subject, hard, pair } = chip.dataset;
  if (family) termsView.family = family;
  if (subject) termsView.subject = subject;
  if (hard) termsView.hardOnly = !termsView.hardOnly;
  if (pair) selectPair(Number(pair));
  else renderTerms();
  // The chips are redrawn, so put keyboard focus back on the one that was used.
  const selector = Object.entries(chip.dataset).map(([key, value]) => `[data-${key}="${value}"]`).join("");
  document.querySelector(`#${group} ${selector}`).focus();
}

function openProfile() {
  refreshAppChrome();
  document.getElementById("photo-error").classList.remove("is-visible");
  openDialog("profile-dialog");
}

function saveProfile(event) {
  event.preventDefault();
  const name = document.getElementById("profile-name").value.trim();
  if (name) localStorage.setItem(KEYS.name, name);
  localStorage.setItem(KEYS.year, document.getElementById("myp-year").value);
  closeDialogs();
  // Re-render so the greeting and header pick up the new name.
  refreshAppChrome();
  toast("Profile saved.");
}

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const tooLarge = file.size > PHOTO_LIMIT;
  document.getElementById("photo-error").classList.toggle("is-visible", tooLarge);
  if (tooLarge) return;
  const reader = new FileReader();
  reader.onload = () => {
    localStorage.setItem(KEYS.photo, String(reader.result));
    refreshAppChrome();
  };
  reader.readAsDataURL(file);
}

function bindEvents() {
  document.addEventListener("click", handlePageClick);
  window.addEventListener("hashchange", () => {
    renderRoute();
    focusMain();
  });

  // Handled in JS so the skip link does not change the hash used for routing.
  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    focusMain();
  });

  document.getElementById("form-login").addEventListener("submit", handleLogin);
  document.getElementById("form-register").addEventListener("submit", handleRegister);
  document.getElementById("logout").addEventListener("click", logout);

  document.getElementById("open-profile").addEventListener("click", openProfile);
  document.getElementById("profile-form").addEventListener("submit", saveProfile);
  document.getElementById("photo-input").addEventListener("change", handlePhoto);

  document.getElementById("open-nav").addEventListener("click", () => setNavOpen(true));
  document.getElementById("sidebar-overlay").addEventListener("click", () => setNavOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setNavOpen(false);
  });

  document.getElementById("term-search").addEventListener("input", (event) => {
    termsView.query = event.target.value;
    renderTerms();
  });
  document.getElementById("term-reset").addEventListener("click", resetTermSearch);

  document.getElementById("quiz-action").addEventListener("click", checkOrAdvanceQuiz);
  document.getElementById("quiz-retry").addEventListener("click", startQuiz);
  document.getElementById("practice-set").addEventListener("change", (event) => changePracticeSet(event.target.value));

  document.getElementById("card-flip").addEventListener("click", flipCard);
  document.getElementById("flashcard").addEventListener("click", flipCard);
  document.getElementById("card-prev").addEventListener("click", () => moveCard(-1));
  document.getElementById("card-next").addEventListener("click", () => moveCard(1));
  document.getElementById("card-master").addEventListener("click", toggleMastered);
  document.getElementById("card-direction").addEventListener("change", (event) => setCardDirection(event.target.checked));

  document.getElementById("match-new").addEventListener("click", startRound);
  bindMatchEvents();
}

applyTheme(getPreferredTheme());
bindEvents();
renderRoute();
