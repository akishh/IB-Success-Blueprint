"use strict";

const PHOTO_LIMIT = 8000000;
const PHOTO_SIZE = 160;

function handlePageClick(event) {
  const themeButton = event.target.closest("[data-theme-toggle]");
  if (themeButton) toggleTheme();

  const dialogButton = event.target.closest("[data-open-dialog]");
  if (dialogButton) openDialog(dialogButton.dataset.openDialog);

  const closeButton = event.target.closest("[data-close-dialog]");
  if (closeButton) closeButton.closest("dialog").close();

  if (event.target.matches("dialog")) event.target.close();

  if (event.target.closest("[data-feedback]")) openFeedback();
  if (event.target.closest("[data-guest]")) continueAsGuest();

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
  if (name) writeValue("name", name);
  writeValue("year", document.getElementById("myp-year").value);
  cloudChanged();
  closeDialogs();
  refreshAppChrome();
  toast("Profile saved.");
}

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const error = document.getElementById("photo-error");
  error.classList.remove("is-visible");
  if (file.size > PHOTO_LIMIT) {
    error.classList.add("is-visible");
    return;
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    const side = Math.min(image.width, image.height);
    const canvas = document.createElement("canvas");
    canvas.width = PHOTO_SIZE;
    canvas.height = PHOTO_SIZE;
    canvas.getContext("2d").drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE);
    URL.revokeObjectURL(url);
    writeValue("photo", canvas.toDataURL("image/jpeg", 0.8));
    cloudChanged();
    refreshAppChrome();
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    error.classList.add("is-visible");
  };
  image.src = url;
}

const NOTICE_KEY = "ib-blueprint-notice-seen";

function bindStorageNotice() {
  const notice = document.getElementById("storage-notice");
  notice.hidden = Boolean(localStorage.getItem(NOTICE_KEY));
  document.getElementById("storage-notice-close").addEventListener("click", () => {
    localStorage.setItem(NOTICE_KEY, "yes");
    notice.hidden = true;
    focusMain();
  });
}

function bindStickyActions() {
  if (!window.IntersectionObserver) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      const bar = document.querySelector(`[data-cta="${entry.target.dataset.ctaAnchor}"]`);
      const passed = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
      bar.classList.toggle("is-visible", passed);
    });
  });
  document.querySelectorAll("[data-cta-anchor]").forEach((anchor) => observer.observe(anchor));
}

function bindEvents() {
  document.addEventListener("click", handlePageClick);
  window.addEventListener("hashchange", () => {
    renderRoute();
    focusMain();
  });

  document.querySelector(".skip-link").addEventListener("click", (event) => {
    event.preventDefault();
    focusMain();
  });

  document.getElementById("form-login").addEventListener("submit", handleLogin);
  document.getElementById("form-register").addEventListener("submit", handleRegister);
  document.getElementById("logout").addEventListener("click", logout);
  document.getElementById("forgot-password").addEventListener("click", resetPassword);
  document.getElementById("delete-account").addEventListener("click", deleteAccount);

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

function showContact() {
  if (!CONTACT_EMAIL) return;
  const line = document.getElementById("privacy-contact");
  line.textContent = `Questions about your data: ${CONTACT_EMAIL}`;
  line.hidden = false;
}

removeOldPrototypeData();
applyTheme(getPreferredTheme());
showContact();
bindEvents();
bindStorageNotice();
bindStickyActions();
initCloud();
renderRoute();
