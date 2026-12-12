"use strict";

const KEYS = {
  signedIn: "ib-blueprint-signed-in",
  name: "ib-blueprint-name",
  year: "ib-blueprint-myp-year",
  photo: "ib-blueprint-photo",
  progress: "ib-blueprint-progress",
  users: "ib-blueprint-users",
  email: "ib-blueprint-email",
};

const FAMILIES = ["All terms", "Understand", "Apply", "Analyse", "Evaluate", "Create"];

const COMMAND_TERMS = [
  { id: "state", term: "State", family: "Understand", difficulty: "Foundations", definition: "Give a concise answer with little or no supporting argument.", action: "Write a short, direct answer — no explanation needed." },
  { id: "identify", term: "Identify", family: "Understand", difficulty: "Foundations", definition: "Provide an answer from a number of possibilities; point out and name.", action: "Name the specific thing being asked for. Do not describe it." },
  { id: "define", term: "Define", family: "Understand", difficulty: "Foundations", definition: "Give the precise meaning of a word, phrase, concept or physical quantity.", action: "Give the exact meaning in one formal sentence." },
  { id: "label", term: "Label", family: "Understand", difficulty: "Foundations", definition: "Add labels to a diagram.", action: "Write the correct names on the lines or arrows. Keep labels short." },
  { id: "list", term: "List", family: "Understand", difficulty: "Foundations", definition: "Give a sequence of brief answers.", action: "Give short items, usually as bullets. No explanations." },
  { id: "outline", term: "Outline", family: "Understand", difficulty: "Foundations", definition: "Give a brief account or summary.", action: "Give the main points only — the skeleton, not the details." },
  { id: "describe", term: "Describe", family: "Understand", difficulty: "Foundations", definition: "Give a detailed account.", action: "Paint the picture: what it looks like or involves. Details matter; reasons come later." },
  { id: "summarise", term: "Summarise", family: "Understand", difficulty: "Foundations", definition: "Abstract a general theme or reduce a larger work to the main points.", action: "Condense the material to its key points in your own words." },
  { id: "comment", term: "Comment", family: "Understand", difficulty: "Intermediate", definition: "Give a judgment based on a given statement or result of a calculation.", action: "Say what the result means or whether it is reasonable, and briefly why." },
  { id: "apply", term: "Apply", family: "Apply", difficulty: "Foundations", definition: "Use an idea, equation, principle, theory or law in relation to a given problem.", action: "Take the rule you know and use it on the new situation. Show the working." },
  { id: "calculate", term: "Calculate", family: "Apply", difficulty: "Foundations", definition: "Obtain a numerical answer showing the relevant stages in working.", action: "Do the maths. Show formula, substitution, and units." },
  { id: "solve", term: "Solve", family: "Apply", difficulty: "Foundations", definition: "Obtain the answer(s) using algebraic, numerical or graphical methods.", action: "Work towards the answer step by step. Working matters." },
  { id: "estimate", term: "Estimate", family: "Apply", difficulty: "Foundations", definition: "Obtain an approximate value.", action: "Find a sensible approximate value and show how you rounded." },
  { id: "sketch", term: "Sketch", family: "Apply", difficulty: "Foundations", definition: "Represent by means of a diagram or graph. A sketch should give a general idea.", action: "Draw the general shape with key points labelled — exact scale is not required." },
  { id: "draw", term: "Draw", family: "Apply", difficulty: "Foundations", definition: "Represent by means of a labelled, accurate diagram or graph, using a pencil.", action: "Make it accurate: ruler, correct scale, labels." },
  { id: "demonstrate", term: "Demonstrate", family: "Apply", difficulty: "Intermediate", definition: "Make clear by reasoning or evidence, illustrating with examples or practical application.", action: "Prove it with evidence or a worked example." },
  { id: "use", term: "Use", family: "Apply", difficulty: "Foundations", definition: "Apply knowledge or rules to put theory into practice.", action: "Operate with the given concept or tool to reach the answer." },
  { id: "interpret", term: "Interpret", family: "Apply", difficulty: "Intermediate", definition: "Use knowledge and understanding to recognize trends and draw conclusions from given information.", action: "Read the data and say what it means." },
  { id: "annotate", term: "Annotate", family: "Apply", difficulty: "Intermediate", definition: "Add brief notes to a diagram or graph.", action: "Add short explanatory notes — labels plus one-line comments." },
  { id: "analyse", term: "Analyse", family: "Analyse", difficulty: "Intermediate", definition: "Break down in order to bring out the essential elements or structure.", action: "Take it apart: identify the parts, how they connect, and why they matter." },
  { id: "compare", term: "Compare", family: "Analyse", difficulty: "Foundations", definition: "Give an account of the similarities between two or more items, referring to both throughout.", action: "Focus on similarities and mention both items in every point." },
  { id: "contrast", term: "Contrast", family: "Analyse", difficulty: "Foundations", definition: "Give an account of the differences between two or more items, referring to both throughout.", action: "Focus on differences and refer to both items in every point." },
  { id: "distinguish", term: "Distinguish", family: "Analyse", difficulty: "Foundations", definition: "Make clear the differences between two or more concepts or items.", action: "Show what makes each item different. Pair the differences clearly." },
  { id: "explain", term: "Explain", family: "Analyse", difficulty: "Foundations", definition: "Give a detailed account including reasons or causes.", action: "Answer how and why. Give the mechanism from cause to result." },
  { id: "classify", term: "Classify", family: "Analyse", difficulty: "Foundations", definition: "Arrange or order by attributing a shared quality.", action: "Sort items into groups and say what defines each group." },
  { id: "examine", term: "Examine", family: "Analyse", difficulty: "Intermediate", definition: "Consider an argument or concept in a way that uncovers assumptions and interrelationships.", action: "Look underneath the surface: what is assumed, what is connected." },
  { id: "explore", term: "Explore", family: "Analyse", difficulty: "Intermediate", definition: "Consider an idea or concept in a variety of focused ways.", action: "Turn the idea around and look at it from several angles." },
  { id: "differentiate", term: "Differentiate", family: "Analyse", difficulty: "Intermediate", definition: "Obtain the derivative of a function.", action: "In maths, apply differentiation rules step by step." },
  { id: "determine", term: "Determine", family: "Analyse", difficulty: "Intermediate", definition: "Obtain the only possible answer.", action: "Find the answer forced by the information. Show reasoning." },
  { id: "derive", term: "Derive", family: "Analyse", difficulty: "Advanced", definition: "Manipulate a mathematical relationship to give a new equation or relationship.", action: "Start from known equations and work algebraically to the target formula." },
  { id: "categorise", term: "Categorise", family: "Analyse", difficulty: "Intermediate", definition: "Place in a defined class or group.", action: "Put the item in the correct category and justify why it belongs." },
  { id: "trace", term: "Trace", family: "Analyse", difficulty: "Intermediate", definition: "Follow the development or history of a topic from its origin.", action: "Track how something developed or changed over time, in order." },
  { id: "evaluate", term: "Evaluate", family: "Evaluate", difficulty: "Advanced", definition: "Make an appraisal by weighing up the strengths and limitations.", action: "Weigh both sides, then give a supported final judgment." },
  { id: "assess", term: "Assess", family: "Evaluate", difficulty: "Advanced", definition: "Evaluate or estimate the nature or quality of something.", action: "Judge quality against criteria, with evidence on both sides." },
  { id: "justify", term: "Justify", family: "Evaluate", difficulty: "Intermediate", definition: "Give valid reasons or evidence to support an answer or conclusion.", action: "Defend your answer with reasons or evidence." },
  { id: "discuss", term: "Discuss", family: "Evaluate", difficulty: "Intermediate", definition: "Offer a considered and balanced review that includes a range of arguments, with a conclusion.", action: "Give arguments for and against, then your conclusion." },
  { id: "to-what-extent", term: "To what extent", family: "Evaluate", difficulty: "Advanced", definition: "Consider the merits of an argument or concept, with a clear degree of agreement.", action: "Commit to a position (largely, partly, minimally) and defend it." },
  { id: "critique", term: "Critique", family: "Evaluate", difficulty: "Advanced", definition: "Offer a reasoned opinion on the value or validity of something.", action: "Give a reasoned opinion on strengths and weaknesses, backed by criteria." },
  { id: "opinion", term: "Give an opinion", family: "Evaluate", difficulty: "Foundations", definition: "Offer a personal view supported by reasons.", action: "Say what you think, then immediately back it with a reason." },
  { id: "predict", term: "Predict", family: "Evaluate", difficulty: "Intermediate", definition: "Give an expected result.", action: "Say what you expect to happen next, based on the pattern or evidence." },
  { id: "suggest", term: "Suggest", family: "Evaluate", difficulty: "Intermediate", definition: "Propose a solution, hypothesis or other possible answer.", action: "Put forward a reasonable idea that fits the evidence." },
  { id: "recommend", term: "Recommend", family: "Evaluate", difficulty: "Intermediate", definition: "Offer an option or course of action deemed most suitable.", action: "Name the best course of action and say why it beats the alternatives." },
  { id: "reflect", term: "Reflect", family: "Evaluate", difficulty: "Intermediate", definition: "Think about and consider your own learning or performance.", action: "Write about what worked, what did not, and what you will change." },
  { id: "comment-on", term: "Comment on", family: "Evaluate", difficulty: "Intermediate", definition: "Express a considered judgment on a given item.", action: "State your judgment and briefly support it." },
  { id: "create", term: "Create", family: "Create", difficulty: "Intermediate", definition: "Produce a new item, idea or product.", action: "Make something new that meets the requirements." },
  { id: "design", term: "Design", family: "Create", difficulty: "Intermediate", definition: "Produce a plan, simulation or model.", action: "Plan it before you build it: sketches, specs, annotated diagrams." },
  { id: "develop", term: "Develop", family: "Create", difficulty: "Intermediate", definition: "Improve incrementally, build on or expand on an idea or product.", action: "Take the idea further — refine, extend, and improve it in stages." },
  { id: "formulate", term: "Formulate", family: "Create", difficulty: "Advanced", definition: "Express precisely and systematically the relevant concept(s) or argument(s).", action: "Express the idea in precise, systematic language." },
  { id: "generate", term: "Generate", family: "Create", difficulty: "Foundations", definition: "Produce or create ideas or items.", action: "Produce options first; you can filter later." },
  { id: "propose", term: "Propose", family: "Create", difficulty: "Intermediate", definition: "Put forward a point of view, idea, argument or suggestion for consideration.", action: "Present your idea with enough detail that someone could act on it." },
  { id: "compose", term: "Compose", family: "Create", difficulty: "Intermediate", definition: "Create or make an original piece of work.", action: "Make an original artistic work to the brief." },
  { id: "construct", term: "Construct", family: "Create", difficulty: "Intermediate", definition: "Display information in a diagrammatic or logical form.", action: "Build the diagram, table, or model in the correct logical form." },
  { id: "plan", term: "Plan", family: "Create", difficulty: "Foundations", definition: "Produce a logical and sequential way of doing something.", action: "Lay out steps in a sensible order, with what you need for each." },
  { id: "produce", term: "Produce", family: "Create", difficulty: "Intermediate", definition: "Generate or create something, often to a specified standard.", action: "Deliver the finished product to the required standard." },
  { id: "synthesise", term: "Synthesise", family: "Create", difficulty: "Advanced", definition: "Combine different ideas in order to create new understanding.", action: "Merge ideas from multiple sources into something new and coherent." },
  { id: "modify", term: "Modify", family: "Create", difficulty: "Foundations", definition: "Change or adjust something to improve it or make it suitable.", action: "Make a specific change and explain what you changed and why." },
  { id: "deduce", term: "Deduce", family: "Analyse", difficulty: "Advanced", definition: "Reach a conclusion from the information given.", action: "Work logically from the given information to a conclusion that must follow." },
  { id: "show", term: "Show", family: "Analyse", difficulty: "Intermediate", definition: "Give the steps in a calculation or derivation.", action: "Display all the steps so the reader can follow the logic." },
  { id: "account", term: "Account for", family: "Analyse", difficulty: "Intermediate", definition: "Explain the reasons or causes for something.", action: "Focus on why it happened — give the causes." },
  { id: "present", term: "Present", family: "Create", difficulty: "Foundations", definition: "Offer for display, observation, examination or discussion.", action: "Put your work out clearly in the required format." },
  { id: "review", term: "Review", family: "Evaluate", difficulty: "Intermediate", definition: "Consider and reassess something, formally or informally.", action: "Go back over the work critically, then note improvements." },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const QUIZ_LENGTH = 16;

const els = {
  views: {
    welcome: document.getElementById("view-welcome"),
    login: document.getElementById("view-login"),
    register: document.getElementById("view-register"),
    app: document.getElementById("view-app"),
  },
  panels: {
    dashboard: document.getElementById("panel-dashboard"),
    terms: document.getElementById("panel-terms"),
    quiz: document.getElementById("panel-quiz"),
    progress: document.getElementById("panel-progress"),
  },
};

const state = {
  screen: "welcome",
  panel: "dashboard",
  termFilter: "All terms",
  termQuery: "",
  quiz: null,
};

function toast(message) {
  const host = document.getElementById("toast-host");
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  host.appendChild(node);
  window.setTimeout(() => node.remove(), 2400);
}

function emptyProgress() {
  return {
    mastered: [],
    quizCorrect: 0,
    quizTotal: 0,
    week: [0, 0, 0, 0, 0, 0, 0],
    weekStart: weekStartKey(new Date()),
    streak: 0,
    lastActive: "",
    practiceMinutes: 0,
  };
}

function loadProgress() {
  try {
    const raw = localStorage.getItem(KEYS.progress);
    if (!raw) return emptyProgress();
    const data = { ...emptyProgress(), ...JSON.parse(raw) };
    if (data.weekStart !== weekStartKey(new Date())) {
      data.week = [0, 0, 0, 0, 0, 0, 0];
      data.weekStart = weekStartKey(new Date());
    }
    return data;
  } catch {
    return emptyProgress();
  }
}

function saveProgress(progress) {
  localStorage.setItem(KEYS.progress, JSON.stringify(progress));
}

function weekStartKey(date) {
  const d = new Date(date);
  const day = d.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + mondayOffset);
  return d.toISOString().slice(0, 10);
}

function weekdayIndex(date) {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function markMastered(termName) {
  const progress = loadProgress();
  if (termName && !progress.mastered.includes(termName)) {
    progress.mastered.push(termName);
    saveProgress(progress);
  }
}

function recordActivity(extraMinutes) {
  const progress = loadProgress();
  const today = todayKey();
  progress.week[weekdayIndex(new Date())] += 1;
  progress.practiceMinutes += extraMinutes;
  if (progress.lastActive !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.toISOString().slice(0, 10);
    progress.streak = progress.lastActive === yKey ? progress.streak + 1 : 1;
    progress.lastActive = today;
  }
  saveProgress(progress);
}

function loadUsers() {
  try {
    return JSON.parse(localStorage.getItem(KEYS.users) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(KEYS.users, JSON.stringify(users));
}

function getName() {
  return localStorage.getItem(KEYS.name) || "Student";
}

function getYear() {
  return localStorage.getItem(KEYS.year) || "MYP 3";
}

function getPhoto() {
  return localStorage.getItem(KEYS.photo) || "";
}

function initialsFrom(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "S";
}

function showScreen(screen) {
  state.screen = screen;
  Object.entries(els.views).forEach(([key, node]) => {
    node.hidden = key !== screen;
  });
  document.body.classList.remove("nav-open");
  if (screen === "app") refreshAppChrome();
}

function showPanel(panel) {
  state.panel = panel;
  Object.entries(els.panels).forEach(([key, node]) => {
    node.hidden = key !== panel;
  });
  document.querySelectorAll(".sidebar__link").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.panel === panel);
  });
  document.body.classList.remove("nav-open");
  if (panel === "dashboard") renderDashboard();
  if (panel === "terms") renderTerms();
  if (panel === "quiz") startQuiz();
  if (panel === "progress") renderProgress();
}

function weekdayLong() {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());
}

function setAvatar(node, name, photo) {
  node.style.backgroundImage = "";
  node.textContent = "";
  if (photo) {
    node.style.backgroundImage = `url(${photo})`;
  } else {
    node.textContent = initialsFrom(name);
  }
}

function refreshAppChrome() {
  const name = getName();
  const year = getYear();
  const photo = getPhoto();
  document.getElementById("header-date").textContent = weekdayLong();
  document.getElementById("header-name").textContent = name;
  document.getElementById("header-year").textContent = `${year} student`;
  setAvatar(document.getElementById("header-avatar"), name, photo);
  document.getElementById("dash-title").textContent = `Welcome back, ${name.split(" ")[0]}.`;
  document.getElementById("myp-year").value = year;
  document.getElementById("profile-name").value = name === "Student" ? "" : name;
  setAvatar(document.getElementById("profile-avatar"), name, photo);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderDashboard() {
  const progress = loadProgress();
  const mastered = progress.mastered.length;
  const masteryPct = Math.round((mastered / COMMAND_TERMS.length) * 100);
  const accuracy = progress.quizTotal ? Math.round((progress.quizCorrect / progress.quizTotal) * 100) : 0;
  const hours = Math.floor(progress.practiceMinutes / 60);
  const mins = progress.practiceMinutes % 60;
  const timeLabel = hours ? `${hours}h ${mins}m` : `${mins}m`;
  const stats = [
    [String(mastered), "Command terms mastered", `of ${COMMAND_TERMS.length} total`, `${masteryPct}%`],
    [`${accuracy}%`, "Quiz accuracy", progress.quizTotal ? `${progress.quizCorrect} of ${progress.quizTotal} correct` : "No quizzes yet", `${accuracy}%`],
    [String(progress.streak), "Current streak", progress.streak === 1 ? "day in a row" : "days in a row", `${Math.min(100, progress.streak * 12)}%`],
    [timeLabel, "Practice time", "saved in this browser", `${Math.min(100, progress.practiceMinutes)}%`],
  ];
  document.getElementById("stat-grid").innerHTML = stats.map(([number, label, detail, width]) => `
    <article class="stat-card">
      <p class="stat-card__label">${label}</p>
      <p class="stat-card__value">${number}</p>
      <p class="stat-card__sub">${detail}</p>
      <div class="progress__bar"><div class="progress__fill" data-width="${width}"></div></div>
    </article>
  `).join("");
  document.querySelectorAll("#stat-grid .progress__fill").forEach((bar) => {
    bar.style.width = bar.dataset.width;
  });
  const next = COMMAND_TERMS.find((term) => !progress.mastered.includes(term.term)) || COMMAND_TERMS[20];
  document.getElementById("continue-level").textContent = next.difficulty;
  document.getElementById("continue-term").textContent = next.term;
  document.getElementById("continue-def").textContent = next.definition;
}

function renderTerms() {
  const query = state.termQuery.toLowerCase();
  const terms = COMMAND_TERMS.filter((term) => {
    const matchesFilter = state.termFilter === "All terms" || term.family === state.termFilter;
    const matchesQuery = `${term.term} ${term.definition} ${term.action} ${term.family}`.toLowerCase().includes(query);
    return matchesFilter && matchesQuery;
  });
  document.getElementById("term-filters").innerHTML = FAMILIES.map((item) => {
    const active = item === state.termFilter ? " is-active" : "";
    return `<button type="button" class="chip${active}" data-filter="${item}">${item}</button>`;
  }).join("");
  document.getElementById("term-count").textContent = `${terms.length} ${terms.length === 1 ? "term" : "terms"} found`;
  document.getElementById("term-grid").innerHTML = terms.map((term) => `
    <article class="term-card">
      <div class="term-card__head">
        <h2 class="term-card__name">${escapeHtml(term.term)}</h2>
        <span class="badge">${escapeHtml(term.family)}</span>
      </div>
      <p class="term-card__def">${escapeHtml(term.definition)}</p>
    </article>
  `).join("");
}

function renderProgress() {
  const progress = loadProgress();
  const remaining = COMMAND_TERMS.length - progress.mastered.length;
  const pct = Math.round((progress.mastered.length / COMMAND_TERMS.length) * 100);
  document.getElementById("mastery-figure").innerHTML = `${progress.mastered.length} <span>of ${COMMAND_TERMS.length}</span>`;
  document.getElementById("mastery-bar").style.width = `${pct}%`;
  document.getElementById("mastery-copy").textContent = remaining
    ? `${remaining} more terms to complete your library.`
    : "You have completed the full library.";
  const familyNames = FAMILIES.filter((name) => name !== "All terms");
  document.getElementById("family-rows").innerHTML = familyNames.map((family) => {
    const group = COMMAND_TERMS.filter((term) => term.family === family);
    const done = group.filter((term) => progress.mastered.includes(term.term)).length;
    const width = group.length ? Math.round((done / group.length) * 100) : 0;
    return `<div class="family-row"><div class="family-row__meta"><strong>${family}</strong><span>${done}/${group.length}</span></div><div class="progress__bar"><div class="progress__fill" style="width:${width}%"></div></div></div>`;
  }).join("");
  const labels = ["M", "T", "W", "T", "F", "S", "S"];
  const max = Math.max(8, ...progress.week);
  document.getElementById("week-bars").innerHTML = progress.week.map((value, index) => {
    const height = Math.max(3, Math.round((value / max) * 72));
    return `<div class="barchart__col"><div class="barchart__bar" style="height:${height}px"></div><span class="barchart__label">${labels[index]}</span></div>`;
  }).join("");
  document.getElementById("streak-copy").textContent = progress.streak
    ? `You are on a ${progress.streak}-day study streak.`
    : "Start a study streak today.";
}

function shuffled(list) {
  return [...list].sort(() => Math.random() - 0.5);
}

function startQuiz() {
  const items = shuffled(COMMAND_TERMS).slice(0, QUIZ_LENGTH).map((term) => {
    const distractors = shuffled(COMMAND_TERMS.filter((other) => other.id !== term.id)).slice(0, 3);
    return {
      term,
      options: shuffled([term, ...distractors]),
    };
  });
  state.quiz = { items, index: 0, selected: "", revealed: false, score: 0, answers: [] };
  document.getElementById("quiz-play").hidden = false;
  document.getElementById("quiz-complete").hidden = true;
  renderQuiz();
}

function renderQuiz() {
  const quiz = state.quiz;
  const item = quiz.items[quiz.index];
  const total = quiz.items.length;
  document.getElementById("quiz-step").textContent = `Question ${quiz.index + 1} of ${total}`;
  document.getElementById("quiz-chip").textContent = `Question ${quiz.index + 1} of ${total}`;
  document.getElementById("quiz-pct").textContent = `${Math.round((quiz.index / total) * 100)}%`;
  document.getElementById("quiz-bar").style.width = `${((quiz.index + 1) / total) * 100}%`;
  document.getElementById("quiz-question").textContent = item.term.definition;
  document.getElementById("quiz-options").innerHTML = item.options.map((option) => {
    const classes = ["btn", "btn--outline", "option-btn"];
    if (quiz.selected === option.term) classes.push("is-selected");
    if (quiz.revealed && option.term === item.term.term) classes.push("is-right");
    if (quiz.revealed && quiz.selected === option.term && option.term !== item.term.term) classes.push("is-wrong");
    return `<button type="button" class="${classes.join(" ")}" data-option="${encodeURIComponent(option.term)}" ${quiz.revealed ? "disabled" : ""}>${escapeHtml(option.term)}</button>`;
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
      : `<p class="feedback-title">Not quite — it was ${escapeHtml(item.term.term)}.</p><p class="feedback-body">${escapeHtml(item.term.action)}</p>`;
    action.disabled = false;
    action.textContent = quiz.index === total - 1 ? "See results →" : "Next question →";
  }
}

function checkOrAdvanceQuiz() {
  const quiz = state.quiz;
  if (!quiz) return;
  const item = quiz.items[quiz.index];
  if (!quiz.revealed) {
    if (!quiz.selected) return;
    const correct = quiz.selected === item.term.term;
    quiz.revealed = true;
    quiz.answers.push({
      definition: item.term.definition,
      selected: quiz.selected,
      answer: item.term.term,
      action: item.term.action,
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
  const quiz = state.quiz;
  const progress = loadProgress();
  progress.quizCorrect += quiz.score;
  progress.quizTotal += quiz.items.length;
  saveProgress(progress);
  recordActivity(8);
  const percent = Math.round((quiz.score / quiz.items.length) * 100);
  const verdict = percent >= 90
    ? "Outstanding — you own these terms."
    : percent >= 75
      ? "Strong work — solid recall."
      : percent >= 50
        ? "Good effort — review and retry."
        : "Keep practising — it will click.";
  document.getElementById("quiz-play").hidden = true;
  document.getElementById("quiz-complete").hidden = false;
  document.getElementById("quiz-score").innerHTML = `${quiz.score} <span>/ ${quiz.items.length}</span>`;
  document.getElementById("quiz-summary").textContent = `${percent}% accuracy — ${verdict} Results stay in this simulated profile.`;
  document.getElementById("quiz-review").innerHTML = quiz.answers.map((entry) => {
    if (entry.correct) {
      return `<li class="result-item result-item--correct"><span class="result-item__icon" aria-hidden="true">✓</span><div><p>${escapeHtml(entry.definition)}</p></div></li>`;
    }
    return `<li class="result-item result-item--wrong"><span class="result-item__icon" aria-hidden="true">!</span><div><p>${escapeHtml(entry.definition)}</p><p class="result-item__ans">You answered <b>${escapeHtml(entry.selected)}</b>. Correct: <b>${escapeHtml(entry.answer)}</b>. ${escapeHtml(entry.action)}</p></div></li>`;
  }).join("");
}

function setFieldError(id, message) {
  const input = document.getElementById(id);
  const error = document.querySelector(`[data-error-for="${id}"]`);
  input.classList.toggle("is-invalid", Boolean(message));
  error.textContent = message || "";
  error.classList.toggle("is-visible", Boolean(message));
  input.setAttribute("aria-invalid", message ? "true" : "false");
}

function passwordProblem(password) {
  if (password.length < 8) return "Password must be at least 8 characters.";
  if (!/[a-zA-Z]/.test(password)) return "Password must contain at least one letter.";
  if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
  return "";
}

function simulateAuth(button, loadingLabel, doneLabel, callback) {
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = loadingLabel;
  window.setTimeout(() => {
    button.textContent = doneLabel;
    window.setTimeout(() => {
      button.disabled = false;
      button.innerHTML = original;
      callback();
    }, 280);
  }, 650);
}

function persistSignedIn(name, email) {
  if (name) localStorage.setItem(KEYS.name, name);
  if (email) localStorage.setItem(KEYS.email, email);
  localStorage.setItem(KEYS.signedIn, "true");
  showScreen("app");
  showPanel("dashboard");
}

function logout() {
  localStorage.removeItem(KEYS.signedIn);
  showScreen("welcome");
}

function openProfile() {
  refreshAppChrome();
  document.getElementById("profile-overlay").hidden = false;
  document.getElementById("close-profile").focus();
}

function closeProfile() {
  document.getElementById("profile-overlay").hidden = true;
  document.getElementById("open-profile").focus();
}

function bindEvents() {
  document.body.addEventListener("click", (event) => {
    const go = event.target.closest("[data-go]");
    if (go) {
      showScreen(go.dataset.go);
      return;
    }
    const panelBtn = event.target.closest("[data-panel]");
    if (panelBtn) {
      showPanel(panelBtn.dataset.panel);
      return;
    }
    const toggle = event.target.closest("[data-toggle-password]");
    if (toggle) {
      const ids = toggle.dataset.togglePassword.split(",");
      const show = ids.some((id) => document.getElementById(id).type === "password");
      ids.forEach((id) => {
        document.getElementById(id).type = show ? "text" : "password";
      });
      toggle.textContent = show ? "Hide" : "Show";
      return;
    }
    const filter = event.target.closest("[data-filter]");
    if (filter) {
      state.termFilter = filter.dataset.filter;
      renderTerms();
      return;
    }
    const option = event.target.closest("[data-option]");
    if (option && state.quiz && !state.quiz.revealed) {
      state.quiz.selected = decodeURIComponent(option.dataset.option);
      renderQuiz();
    }
  });

  document.getElementById("form-login").addEventListener("submit", (event) => {
    event.preventDefault();
    const formError = document.getElementById("login-form-error");
    formError.hidden = true;
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;
    const emailOk = EMAIL_RE.test(email);
    const passOk = password.length >= 8;
    setFieldError("login-email", emailOk ? "" : "That doesn’t look like a valid email address.");
    setFieldError("login-password", passOk ? "" : "Enter your password (at least 8 characters).");
    if (!emailOk || !passOk) return;
    const users = loadUsers();
    const match = users.find((user) => user.email.toLowerCase() === email.toLowerCase());
    if (users.length && match && match.password !== password) {
      formError.hidden = false;
      formError.textContent = "Email or password does not match an account in this browser.";
      return;
    }
    simulateAuth(document.getElementById("login-submit"), "Logging in…", "Welcome", () => {
      const name = match?.name || (getName() === "Student" ? email.split("@")[0] : getName());
      persistSignedIn(name, email);
      toast("Welcome back!");
    });
  });

  document.getElementById("form-register").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;
    const confirm = document.getElementById("register-confirm").value;
    const pwProblem = passwordProblem(password);
    setFieldError("register-name", name ? "" : "Please tell us your name.");
    setFieldError("register-email", EMAIL_RE.test(email) ? "" : "That doesn’t look like a valid email address.");
    setFieldError("register-password", pwProblem);
    setFieldError("register-confirm", password === confirm ? "" : "Passwords do not match.");
    if (!name || !EMAIL_RE.test(email) || pwProblem || password !== confirm) return;
    const users = loadUsers();
    if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
      setFieldError("register-email", "An account with this email already exists in this browser.");
      return;
    }
    users.push({ name, email, password });
    saveUsers(users);
    simulateAuth(document.getElementById("register-submit"), "Creating account…", "Ready", () => {
      persistSignedIn(name, email);
      toast("Account created — welcome!");
    });
  });

  document.getElementById("logout").addEventListener("click", logout);
  document.getElementById("open-profile").addEventListener("click", openProfile);
  document.getElementById("close-profile").addEventListener("click", closeProfile);
  document.getElementById("open-nav").addEventListener("click", () => {
    document.body.classList.add("nav-open");
  });
  document.getElementById("sidebar-overlay").addEventListener("click", () => {
    document.body.classList.remove("nav-open");
  });
  document.getElementById("save-profile").addEventListener("click", () => {
    const name = document.getElementById("profile-name").value.trim();
    if (name) localStorage.setItem(KEYS.name, name);
    localStorage.setItem(KEYS.year, document.getElementById("myp-year").value);
    refreshAppChrome();
    closeProfile();
    toast("Profile saved.");
  });
  document.getElementById("profile-overlay").addEventListener("click", (event) => {
    if (event.target.id === "profile-overlay") closeProfile();
  });
  document.getElementById("photo-input").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (file.size > 300000) {
      toast("Please choose an image under 300 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      localStorage.setItem(KEYS.photo, String(reader.result));
      refreshAppChrome();
    };
    reader.readAsDataURL(file);
  });
  document.getElementById("term-search").addEventListener("input", (event) => {
    state.termQuery = event.target.value;
    renderTerms();
  });
  document.getElementById("quiz-action").addEventListener("click", checkOrAdvanceQuiz);
  document.getElementById("quiz-retry").addEventListener("click", startQuiz);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!document.getElementById("profile-overlay").hidden) closeProfile();
      document.body.classList.remove("nav-open");
    }
  });
}

function boot() {
  bindEvents();
  if (localStorage.getItem(KEYS.signedIn) === "true") {
    showScreen("app");
    showPanel("dashboard");
  } else {
    showScreen("welcome");
  }
}

boot();
