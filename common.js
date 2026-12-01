// Helpers shared by the student and admin pages.
const $ = (id) => document.getElementById(id);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (e) { return fallback; }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch (e) { alert("This browser could not save your data."); return false; }
}

// The quiz in use: the admin's unpublished changes on this browser, or questions.js
function getData() {
  return load("quizDraft", null) ||
    JSON.parse(JSON.stringify({ settings: SETTINGS, quiz: QUIZ }));
}

const getAttempts = () => load("attempts", []);

const percent = (a) => Math.round((a.score / a.total) * 100);

function showScreen(name) {
  ["login", "home", "quiz", "result", "admin"].forEach((s) => {
    $(s + "-screen").hidden = s !== name;
  });
  window.scrollTo(0, 0);
}

// Always uses textContent, so typed text is never run as HTML
function el(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function makeButton(text, onClick, className = "") {
  const button = el("button", text, className);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

// A summary of each question in one attempt
function reviewList(attempt) {
  return attempt.review.map((r, i) => {
    const box = el("div", "", "item");
    box.append(
      el("strong", `${r.correct ? "✅" : "❌"} ${i + 1}. ${r.q}`),
      el("p", `Answer given: ${r.chosen}`),
      el("p", `Correct answer: ${r.answer}`),
      el("p", r.why)
    );
    return box;
  });
}

function download(filename, text, type) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
