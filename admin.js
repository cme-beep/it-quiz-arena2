// Admin side: student records and quiz manager.
// The password is stored as a SHA-256 hash. This only stops casual users:
// anyone who can edit browser code can get around a login with no server.
const ADMIN_HASH = "d5cc5848f2a438dbda74c0818cf27c97e5abc321311158005db7d86a12b15d7b";
let editIndex = null;

async function sha256(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

$("admin-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!window.crypto?.subtle) {
    $("login-error").textContent = "Open the site with Live Server or GitHub Pages (https).";
    return;
  }
  if (await sha256($("admin-pass").value) !== ADMIN_HASH) {
    $("login-error").textContent = "Wrong password.";
    return;
  }
  $("admin-form").reset();
  $("login-error").textContent = "";
  $("search").value = "";
  setAdminTab("results");
  showScreen("admin");
});

function setAdminTab(name) {
  const manage = name === "manage";
  $("results-panel").hidden = manage;
  $("manage-panel").hidden = !manage;
  $("tab-manage").classList.toggle("active", manage);
  $("tab-results").classList.toggle("active", !manage);
  if (manage) renderManager();
  else renderStudents();
}

// ---------- Student records ----------
function renderStudents() {
  const attempts = getAttempts();
  const groups = new Map();
  for (const a of attempts) {
    const key = JSON.stringify([a.id, a.name]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(a);
  }
  const average = attempts.length
    ? Math.round(attempts.reduce((s, a) => s + percent(a), 0) / attempts.length) + "%" : "-";
  $("stats").replaceChildren(
    ...[["Students", groups.size], ["Attempts", attempts.length], ["Average", average]].map(([label, value]) => {
      const box = el("div", label);
      box.prepend(el("strong", String(value)));
      return box;
    })
  );

  const term = $("search").value.trim().toLowerCase();
  const cards = [...groups.values()]
    .filter((list) => `${list[0].name} ${list[0].id}`.toLowerCase().includes(term))
    .map((list) => {
      const card = el("details", "", "item");
      const best = Math.max(...list.map(percent));
      card.append(el("summary", `${list[0].name} · ID ${list[0].id} · ${list.length} attempt(s) · best ${best}%`));
      for (const a of list.slice().reverse()) {
        const one = el("details", "", "item");
        one.append(el("summary", `${a.topic}: ${a.score}/${a.total} (${new Date(a.date).toLocaleString()})`), ...reviewList(a));
        card.append(one);
      }
      return card;
    });
  $("students").replaceChildren(...(cards.length ? cards : [el("p", "No records found.")]));
}

// Quote each value, and stop spreadsheets from running text as a formula
const csvCell = (value) => {
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return `"${text.replace(/"/g, '""')}"`;
};

$("csv-btn").addEventListener("click", () => {
  const rows = [["Name", "ID", "Topic", "Score", "Total", "Percent", "Date"],
    ...getAttempts().map((a) => [a.name, a.id, a.topic, a.score, a.total, percent(a), new Date(a.date).toLocaleString()])];
  // ﻿ helps Excel read Khmer text correctly
  download("student-results.csv", "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n"), "text/csv");
});

const isText = (v) => typeof v === "string";
const isAttempt = (a) => a && [a.key, a.name, a.id, a.topic, a.date].every(isText) &&
  Number.isInteger(a.score) && Number.isInteger(a.total) && a.total > 0 &&
  a.score >= 0 && a.score <= a.total && Array.isArray(a.review) && a.review.every(Boolean);

$("import-results").addEventListener("change", async (event) => {
  const all = new Map(getAttempts().map((a) => [a.key, a]));
  const before = all.size;
  let bad = 0;
  for (const file of event.target.files) {
    try {
      const list = JSON.parse(await file.text());
      if (!Array.isArray(list) || !list.every(isAttempt)) throw new Error();
      list.forEach((a) => all.set(a.key, a));
    } catch (e) { bad++; }
  }
  save("attempts", [...all.values()].sort((a, b) => a.date.localeCompare(b.date)));
  event.target.value = "";
  renderStudents();
  alert(`Added ${all.size - before} new attempt(s).` + (bad ? ` ${bad} file(s) were not valid.` : ""));
});

$("clear-btn").addEventListener("click", () => {
  if (!confirm("Delete all student records on this browser? This cannot be undone.")) return;
  save("attempts", []);
  renderStudents();
});

// ---------- Quiz manager ----------
function saveDraft(data) {
  save("quizDraft", data);
  renderManager($("topic-select").value);
}

function renderManager(selected) {
  const data = getData();
  const names = Object.keys(data.quiz);
  const topicName = names.includes(selected) ? selected : names[0] || "";
  $("topic-select").replaceChildren(...names.map((n) => new Option(n, n)));
  $("topic-select").value = topicName;
  $("time-limit").value = data.settings.timeLimit;
  $("question-form").hidden = !topicName;
  $("draft-note").textContent = load("quizDraft", null)
    ? "📝 You have changes saved in this browser only. Publish them so students on other devices can see them."
    : "You are viewing the quiz from questions.js.";
  $("question-list").replaceChildren(
    ...(data.quiz[topicName] || []).map((item, i) => {
      const box = el("div", "", "item");
      const row = el("div", "", "row");
      row.append(makeButton("Edit", () => editQuestion(i), "small"), makeButton("Delete", () => {
        if (!confirm("Delete this question?")) return;
        data.quiz[topicName].splice(i, 1);
        resetForm();
        saveDraft(data);
      }, "small"));
      box.append(el("strong", `${i + 1}. ${item.q}`), el("p", `Answer: ${item.options[item.answer]}`), row);
      return box;
    })
  );
}

function resetForm() {
  editIndex = null;
  $("question-form").reset();
  $("form-title").textContent = "Add a question";
}

function editQuestion(i) {
  const item = getData().quiz[$("topic-select").value][i];
  editIndex = i;
  $("form-title").textContent = `Edit question ${i + 1}`;
  $("f-q").value = item.q;
  document.querySelectorAll(".f-opt").forEach((input, n) => (input.value = item.options[n] ?? ""));
  $("f-answer").value = item.answer;
  $("f-why").value = item.why;
  $("question-form").scrollIntoView({ behavior: "smooth" });
}

$("question-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const item = {
    q: $("f-q").value.trim(),
    options: [...document.querySelectorAll(".f-opt")].map((i) => i.value.trim()),
    answer: Number($("f-answer").value),
    why: $("f-why").value.trim(),
  };
  if (!item.q || !item.why || item.options.some((o) => !o)) return alert("Please fill in every box.");
  const data = getData();
  const list = data.quiz[$("topic-select").value];
  if (editIndex === null) list.push(item);
  else list[editIndex] = item;
  resetForm();
  saveDraft(data);
});

function askTopicName(data, old = "") {
  const name = prompt("Topic name:", old)?.trim();
  if (!name || name === old) return null;
  if (name === "__proto__" || Object.hasOwn(data.quiz, name)) {
    alert("Please use a different name.");
    return null;
  }
  return name;
}

$("new-topic").addEventListener("click", () => {
  const data = getData();
  const name = askTopicName(data);
  if (!name) return;
  data.quiz[name] = [];
  resetForm();
  save("quizDraft", data);
  renderManager(name);
});

$("rename-topic").addEventListener("click", () => {
  const data = getData();
  const old = $("topic-select").value;
  if (!old) return;
  const name = askTopicName(data, old);
  if (!name) return;
  data.quiz[name] = data.quiz[old];
  delete data.quiz[old];
  save("quizDraft", data);
  renderManager(name);
});

$("delete-topic").addEventListener("click", () => {
  const data = getData();
  const name = $("topic-select").value;
  if (!name || !confirm(`Delete the topic "${name}" and all its questions?`)) return;
  delete data.quiz[name];
  resetForm();
  saveDraft(data);
});

$("topic-select").addEventListener("change", () => {
  resetForm();
  renderManager($("topic-select").value);
});

$("time-limit").addEventListener("change", () => {
  const data = getData();
  data.settings.timeLimit = Math.min(600, Math.max(0, Math.floor(Number($("time-limit").value) || 0)));
  saveDraft(data);
});

$("publish-btn").addEventListener("click", () => {
  const data = getData();
  download("questions.js",
    `// "answer" is the position of the correct option, counting from 0.\nconst SETTINGS = ${JSON.stringify(data.settings)};\n\nconst QUIZ = ${JSON.stringify(data.quiz, null, 2)};\n`,
    "text/javascript");
});

$("discard-btn").addEventListener("click", () => {
  if (!confirm("Discard changes saved in this browser and use questions.js?")) return;
  try { localStorage.removeItem("quizDraft"); } catch (e) {}
  resetForm();
  renderManager();
});

$("tab-results").addEventListener("click", () => setAdminTab("results"));
$("tab-manage").addEventListener("click", () => setAdminTab("manage"));
$("search").addEventListener("input", renderStudents);
$("cancel-edit").addEventListener("click", resetForm);
