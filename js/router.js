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

const SITE_URL = "https://akishh.github.io/IB-Success-Blueprint/";

const PAGE_DESCRIPTIONS = {
  welcome: "Study the 61 IB MYP command terms: definitions, answering steps, example answers, comparisons and practice. A student project, not an official IB product.",
  login: "Log in to The IB Success Blueprint to open your saved command term progress.",
  register: "Create an account to save your command term progress online.",
  dashboard: "Your mastered terms, quiz accuracy, streak and the next command term to study.",
  terms: "Search and filter 61 IB MYP command terms, with answering steps and example answers.",
  compare: "Compare command terms that are easy to mix up, such as Describe and Explain, on the same task.",
  quiz: "A ten question quiz: match each definition to its IB MYP command term.",
  flashcards: "Flip flashcards for IB MYP command terms and mark the ones you have mastered.",
  match: "Match IB MYP command terms to their definitions.",
  progress: "See mastered command terms, quiz accuracy, study streak and practice time.",
  notfound: "This page does not exist on The IB Success Blueprint.",
};

function setMeta(route) {
  const title = `${PAGE_TITLES[route]} · The IB Success Blueprint`;
  const description = PAGE_DESCRIPTIONS[route];
  const hash = route === "notfound" ? "404" : route;
  document.title = title;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = title;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[property="og:url"]').content = route === "welcome" ? SITE_URL : `${SITE_URL}#/${hash}`;
}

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
  if (PUBLIC_ROUTES.includes(route) && session === "account") {
    location.replace("#/dashboard");
    return;
  }

  closeDialogs();
  setNavOpen(false);
  document.querySelectorAll("[data-cta]").forEach((bar) => bar.classList.remove("is-visible"));
  if (APP_ROUTES.includes(route)) {
    showScreen("app");
    showPanel(route);
  } else {
    if (!PUBLIC_ROUTES.includes(route)) route = "notfound";
    showScreen(route);
    resetAuthForms();
  }
  setMeta(route);
  window.scrollTo(0, 0);
}
