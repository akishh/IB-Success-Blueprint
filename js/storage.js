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

// Local calendar date. toISOString() would give the UTC day, which is wrong before 5 a.m. in Kazakhstan.
function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function weekStartKey(date) {
  const monday = new Date(date);
  monday.setDate(monday.getDate() - weekdayIndex(monday));
  return dateKey(monday);
}

function weekdayIndex(date) {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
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
    // Drop names saved before the term list was replaced.
    data.mastered = data.mastered.filter((name) => COMMAND_TERMS.some((term) => term.term === name));
    if (data.weekStart !== weekStartKey(new Date())) {
      data.week = [0, 0, 0, 0, 0, 0, 0];
      data.weekStart = weekStartKey(new Date());
    }
    // A streak is over once a whole day has been missed.
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (data.lastActive !== dateKey(new Date()) && data.lastActive !== dateKey(yesterday)) {
      data.streak = 0;
    }
    return data;
  } catch {
    return emptyProgress();
  }
}

function saveProgress(progress) {
  localStorage.setItem(KEYS.progress, JSON.stringify(progress));
}

function markMastered(termName) {
  const progress = loadProgress();
  if (termName && !progress.mastered.includes(termName)) {
    progress.mastered.push(termName);
    saveProgress(progress);
  }
}

function unmarkMastered(termName) {
  const progress = loadProgress();
  progress.mastered = progress.mastered.filter((name) => name !== termName);
  saveProgress(progress);
}

function minutesSince(startedAt) {
  const minutes = Math.round((Date.now() - startedAt) / 60000);
  // Capped so a tab left open overnight does not count as study time.
  return Math.min(30, Math.max(1, minutes));
}

function recordActivity(extraMinutes) {
  const progress = loadProgress();
  const today = dateKey(new Date());
  progress.week[weekdayIndex(new Date())] += 1;
  progress.practiceMinutes += extraMinutes;
  if (progress.lastActive !== today) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    progress.streak = progress.lastActive === dateKey(yesterday) ? progress.streak + 1 : 1;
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

function isSignedIn() {
  return localStorage.getItem(KEYS.signedIn) === "true";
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
