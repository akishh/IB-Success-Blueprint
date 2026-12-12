"use strict";

// Shown in the Privacy window once filled in.
const CONTACT_EMAIL = "";

// Paste the Google Form link here.
const FEEDBACK_URL = "";

function toast(message) {
  const host = document.getElementById("toast-host");
  const node = document.createElement("div");
  node.className = "toast";
  node.textContent = message;
  host.appendChild(node);
  window.setTimeout(() => node.remove(), 2400);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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

function setAvatar(node, name, photo) {
  node.style.backgroundImage = "";
  node.textContent = "";
  if (photo) {
    node.style.backgroundImage = `url(${photo})`;
  } else {
    node.textContent = initialsFrom(name);
  }
}

function openDialog(id) {
  document.getElementById(id).showModal();
}

function closeDialogs() {
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
}

function openFeedback() {
  if (!FEEDBACK_URL) {
    toast("The feedback form isn't ready yet.");
    return;
  }
  window.open(FEEDBACK_URL, "_blank", "noopener");
}
