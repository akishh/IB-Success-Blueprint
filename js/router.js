"use strict";

const PUBLIC_ROUTES = ["welcome", "login", "register"];
const APP_ROUTES = ["dashboard", "terms", "compare", "quiz", "flashcards", "match", "progress"];

const PAGE_TITLES = {
  welcome: "Welcome",
  login: "Log in",
  register: "Create an account",
  dashboard: "Dashboard",
  terms: "Command Terms",
  compare: "Compare Terms",
  quiz: "Practice Quiz",
  flashcards: "Flashcards",
  match: "Match the Term",
  progress: "My Progress",
  notfound: "Page not found",
};

function navigate(route) {
  if (location.hash === `#/${route}`) {
    renderRoute();
  } else {
    location.hash = `#/${route}`;
  }
}

function showScreen(screen) {
  document.querySelectorAll("[data-view]").forEach((view) => {
    view.hidden = view.dataset.view !== screen;
  });
  // The app has its own theme button in the top bar.
  document.getElementById("floating-theme").hidden = screen === "app";
}

function showPanel(route) {
  const panel = PRACTICE_MODES.includes(route) ? "practice" : route;
  document.querySelectorAll("[data-panel]").forEach((node) => {
    node.hidden = node.dataset.panel !== panel;
  });
  document.querySelectorAll(".sidebar__link").forEach((link) => {
    const isActive = link.getAttribute("href") === `#/${panel === "practice" ? "quiz" : panel}`;
    link.classList.toggle("is-active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  refreshAppChrome();
  renderSessionControls();
  if (panel === "dashboard") renderDashboard();
  if (panel === "terms") renderTerms();
  if (panel === "compare") renderCompare();
  if (panel === "practice") showMode(route);
  if (panel === "progress") renderProgress();
}

function setNavOpen(isOpen) {
  document.body.classList.toggle("nav-open", isOpen);
  document.getElementById("open-nav").setAttribute("aria-expanded", String(isOpen));
}

function focusMain() {
  const main = document.querySelector("[data-view]:not([hidden]) .page-main");
  if (main) main.focus({ preventScroll: true });
}

function renderRoute() {
  const session = getSession();
  let route = location.hash.replace(/^#\/?/, "");
  if (!route) route = session ? "dashboard" : "welcome";

  if (APP_ROUTES.includes(route) && !session) {
    location.replace("#/welcome");
    return;
  }
  // Guests may still open the log in and register pages.
  if (PUBLIC_ROUTES.includes(route) && session === "account") {
    location.replace("#/dashboard");
    return;
  }

  closeDialogs();
  setNavOpen(false);
  if (APP_ROUTES.includes(route)) {
    showScreen("app");
    showPanel(route);
  } else {
    if (!PUBLIC_ROUTES.includes(route)) route = "notfound";
    showScreen(route);
    resetAuthForms();
  }
  document.title = `${PAGE_TITLES[route]} · The IB Success Blueprint`;
  window.scrollTo(0, 0);
}
