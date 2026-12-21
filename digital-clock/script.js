// Function to Change the Date
function UpdateDate() {
  const date = new Date();
  document.getElementById("Month").textContent = date.toLocaleDateString(
    "en-us",
    { month: "long" },
  );
  document.getElementById("Date").textContent = date.getDate() + ",";
  document.getElementById("Year").textContent = date.getFullYear();
  document.getElementById("WeekDay").textContent = date.toLocaleDateString(
    "en-us",
    { weekday: "long" },
  );
}
UpdateDate();
function scheduleDateUpdates() {
  const delay = 60000 - (Date.now() % 60000);
  setTimeout(() => {
    UpdateDate();
    setInterval(UpdateDate, 60000);
  }, delay);
}
scheduleDateUpdates();
let Hour12;
let Hour24;
function padTime(value) {
  return String(value).padStart(2, "0");
}
function renderClock(hours, minutes, seconds) {
  document.getElementById("Hour").textContent = padTime(hours);
  document.getElementById("Minutes").textContent = padTime(minutes);
  document.getElementById("Seconds").textContent = padTime(seconds);
}
// Function to Update AM and PM
function UpdateMeridiem() {
  const date = new Date();
  const meridiem = document.getElementById("Am_Pm");
  if (meridiem) {
    meridiem.textContent = date.getHours() >= 12 ? "PM" : "AM";
  }
}
// Function For 24 Hour Clock
function UpdateClock24() {
  const date = new Date();
  document.getElementById("AM_PM").style.display = "none";
  renderClock(date.getHours(), date.getMinutes(), date.getSeconds());
}
// Function For 12 Hour Clock
function UpdateClock12() {
  const date = new Date();
  const hours = date.getHours() % 12 || 12;
  document.getElementById("AM_PM").style.display = "block";
  renderClock(hours, date.getMinutes(), date.getSeconds());
  UpdateMeridiem();
}
const FORMAT_KEY = "digital-clock:format";
function getSavedFormat() {
  try {
    return sessionStorage.getItem(FORMAT_KEY) === "24" ? "24" : "12";
  } catch (error) {
    return "12";
  }
}
function startClock(format) {
  clearInterval(Hour12);
  clearInterval(Hour24);
  Hour12 = null;
  Hour24 = null;
  const is12Hour = format === "12";
  format12.classList.toggle("active", is12Hour);
  format24.classList.toggle("active", !is12Hour);
  format12.setAttribute("aria-pressed", String(is12Hour));
  format24.setAttribute("aria-pressed", String(!is12Hour));
  try {
    sessionStorage.setItem(FORMAT_KEY, format);
  } catch (error) {
    // The clock still works when session storage is unavailable.
  }
  if (format === "12") {
    UpdateClock12();
    Hour12 = setInterval(UpdateClock12, 1000);
  } else {
    UpdateClock24();
    Hour24 = setInterval(UpdateClock24, 1000);
  }
}
const format12 = document.getElementById("Format_12");
const format24 = document.getElementById("Format_24");
format12.addEventListener("click", () => startClock("12"));
format24.addEventListener("click", () => startClock("24"));
function handleFormatKeydown(event, format) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    startClock(format);
  }
}
format12.addEventListener("keydown", (event) =>
  handleFormatKeydown(event, "12"),
);
format24.addEventListener("keydown", (event) =>
  handleFormatKeydown(event, "24"),
);
startClock(getSavedFormat());
// Changing the Theme
const THEME_KEY = "digital-clock:theme";
const lightBtn = document.querySelector(".light");
const darkBtn = document.querySelector(".dark");
function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    // Storage can be unavailable (for example in private mode).
  }
}
lightBtn.addEventListener("click", () => applyTheme("light"));
darkBtn.addEventListener("click", () => applyTheme("dark"));
try {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
} catch (error) {
  // Keep the default theme when storage is unavailable.
}
