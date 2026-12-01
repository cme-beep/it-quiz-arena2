// Dark mode. The choice is remembered in this browser.
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme-btn").textContent = theme === "dark" ? "☀️ Light mode" : "🌙 Dark mode";
}

// First visit: follow the device setting
const deviceDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
setTheme(load("theme", deviceDark ? "dark" : "light"));

$("theme-btn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(next);
  save("theme", next);
});
