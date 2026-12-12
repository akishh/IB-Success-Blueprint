"use strict";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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
  navigate("dashboard");
}

function logout() {
  localStorage.removeItem(KEYS.signedIn);
  resetPractice();
  navigate("welcome");
}

function handleLogin(event) {
  event.preventDefault();
  const form = event.target;
  const formError = document.getElementById("login-form-error");
  formError.hidden = true;
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const emailOk = EMAIL_RE.test(email);
  const passOk = password.length >= 8;
  setFieldError("login-email", emailOk ? "" : "That doesn’t look like a valid email address.");
  setFieldError("login-password", passOk ? "" : "Enter your password (at least 8 characters).");
  if (!emailOk || !passOk) return;
  const match = loadUsers().find((user) => user.email.toLowerCase() === email.toLowerCase());
  if (!match || match.password !== password) {
    formError.hidden = false;
    formError.textContent = "Email or password does not match an account in this browser.";
    return;
  }
  simulateAuth(document.getElementById("login-submit"), "Logging in…", "Welcome", () => {
    form.reset();
    persistSignedIn(match.name, email);
    toast("Welcome back!");
  });
}

function handleRegister(event) {
  event.preventDefault();
  const form = event.target;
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
    form.reset();
    persistSignedIn(name, email);
    toast("Account created — welcome!");
  });
}

function togglePassword(button) {
  const ids = button.dataset.togglePassword.split(",");
  const show = ids.some((id) => document.getElementById(id).type === "password");
  ids.forEach((id) => {
    document.getElementById(id).type = show ? "text" : "password";
  });
  button.textContent = show ? "Hide" : "Show";
}
