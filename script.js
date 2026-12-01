// Student side: login, quiz and personal summary.
let student, topic, timeLimit, questions, current, score, review, timeLeft, timerId;

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const myAttempts = () => getAttempts().filter((a) => a.id === student.id && a.name === student.name);

function showHome() {
  clearInterval(timerId);
  const data = getData();
  timeLimit = data.settings.timeLimit;
  showScreen("home");
  $("welcome").textContent = `Hi ${student.name} 👋`;
  $("time-note").textContent = timeLimit
    ? `Pick a topic. You have ${timeLimit} seconds per question.`
    : "Pick a topic. No timer, so take your time.";

  $("topics").replaceChildren(
    ...Object.keys(data.quiz)
      .filter((name) => data.quiz[name].length)
      .map((name) => makeButton(`${name} (${data.quiz[name].length} questions)`, () => startQuiz(name)))
  );

  const mine = myAttempts();
  if (!mine.length) {
    $("my-summary").replaceChildren(el("p", "No quizzes finished yet."));
    return;
  }
  const average = Math.round(mine.reduce((sum, a) => sum + percent(a), 0) / mine.length);
  $("my-summary").replaceChildren(
    el("p", `Quizzes finished: ${mine.length} · Average: ${average}%`),
    ...mine.slice().reverse().map((a) => {
      const box = el("details", "", "item");
      box.append(el("summary", `${a.topic}: ${a.score}/${a.total} (${new Date(a.date).toLocaleString()})`), ...reviewList(a));
      return box;
    })
  );
}

function startQuiz(name) {
  const data = getData();
  if (!data.quiz[name]?.length) return showHome();
  topic = name;
  questions = shuffle(data.quiz[name]);
  current = 0;
  score = 0;
  review = [];
  showScreen("quiz");
  showQuestion();
}

function showQuestion() {
  const item = questions[current];
  $("progress").textContent = `${topic}: ${current + 1} / ${questions.length}`;
  $("bar-fill").style.width = `${(current / questions.length) * 100}%`;
  $("question").textContent = item.q;
  $("feedback").textContent = "";
  $("next-btn").hidden = true;
  $("next-btn").textContent = current === questions.length - 1 ? "See summary" : "Next";
  $("options").replaceChildren(
    ...item.options.map((text, i) => makeButton(text, () => checkAnswer(i)))
  );

  clearInterval(timerId);
  timeLeft = timeLimit;
  $("timer").textContent = timeLimit ? `⏳ ${timeLeft}s` : "🌿 No timer";
  if (timeLimit) {
    timerId = setInterval(() => {
      timeLeft--;
      $("timer").textContent = `⏳ ${timeLeft}s`;
      if (timeLeft <= 0) checkAnswer(-1); // -1 means time ran out
    }, 1000);
  }
}

function checkAnswer(choice) {
  clearInterval(timerId);
  const item = questions[current];
  const buttons = $("options").children;
  for (const button of buttons) button.disabled = true;
  buttons[item.answer].classList.add("correct");

  const correct = choice === item.answer;
  let result = "✅ You got it!";
  if (correct) score++;
  else if (choice === -1) result = "⏰ Time's up. No stress!";
  else {
    buttons[choice].classList.add("wrong");
    result = "💗 Not quite. You're still learning!";
  }

  review.push({
    q: item.q, correct, why: item.why,
    chosen: choice === -1 ? "No answer" : item.options[choice],
    answer: item.options[item.answer],
  });
  $("feedback").textContent = `${result} ${item.why}`;
  $("next-btn").hidden = false;
}

function showResult() {
  const attempt = {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: student.name, id: student.id, topic, score,
    total: questions.length, date: new Date().toISOString(), review,
  };
  save("attempts", [...getAttempts(), attempt]);
  showScreen("result");
  $("score").textContent = `${score} / ${attempt.total} (${percent(attempt)}%)`;
  $("message").textContent = percent(attempt) >= 80 ? "Awesome job! 🎉"
    : percent(attempt) >= 50 ? "Good progress. Keep going! 🌱"
    : "Every try helps you learn. Take a break and try again ☕";
  $("review").replaceChildren(...reviewList(attempt));
}

function setLoginTab(role) {
  const admin = role === "admin";
  $("student-form").hidden = admin;
  $("admin-form").hidden = !admin;
  $("tab-admin").classList.toggle("active", admin);
  $("tab-student").classList.toggle("active", !admin);
  $("login-error").textContent = "";
}

function logout() {
  clearInterval(timerId);
  student = null;
  $("student-form").reset();
  $("admin-form").reset();
  setLoginTab("student");
  showScreen("login");
}

$("tab-student").addEventListener("click", () => setLoginTab("student"));
$("tab-admin").addEventListener("click", () => setLoginTab("admin"));
$("student-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("student-name").value.trim().replace(/\s+/g, " ");
  const id = $("student-id").value.trim();
  if (!name || !id) {
    $("login-error").textContent = "Please enter your name and ID number.";
    return;
  }
  student = { name, id };
  showHome();
});
$("next-btn").addEventListener("click", () => {
  current++;
  if (current < questions.length) showQuestion();
  else showResult();
});
$("quit-btn").addEventListener("click", showHome);
$("retry-btn").addEventListener("click", () => startQuiz(topic));
$("home-btn").addEventListener("click", showHome);
$("download-btn").addEventListener("click", () => {
  const mine = myAttempts();
  if (!mine.length) return alert("Finish a quiz first.");
  download(`results-${student.id.replace(/[^\w-]/g, "_")}.json`, JSON.stringify(mine, null, 2), "application/json");
});
document.querySelectorAll(".logout").forEach((b) => b.addEventListener("click", logout));
