const GREETINGS = [
  {
    code: "en",
    label: "English",
    meta: "English · Latin script",
    text: "Hello World from Vipin",
    note: "A greeting from Vipin, published on GitHub Pages.",
    dir: "ltr",
  },
  {
    code: "hi",
    label: "हिन्दी",
    meta: "Hindi · Devanagari script",
    text: "नमस्ते, दुनिया।",
    note: "Namaste, duniya — greetings from the open web.",
    dir: "ltr",
  },
  {
    code: "ja",
    label: "日本語",
    meta: "Japanese · Hiragana & Kanji",
    text: "こんにちは、世界。",
    note: "Konnichiwa, sekai — a quiet hello to everywhere.",
    dir: "ltr",
  },
  {
    code: "es",
    label: "Español",
    meta: "Spanish · Latin script",
    text: "¡Hola, Mundo!",
    note: "Un primer saludo publicado para todo el mundo.",
    dir: "ltr",
  },
  {
    code: "fr",
    label: "Français",
    meta: "French · Latin script",
    text: "Bonjour, le monde.",
    note: "Un premier message simple, ouvert à tous.",
    dir: "ltr",
  },
  {
    code: "ar",
    label: "العربية",
    meta: "Arabic · Right-to-left script",
    text: "مرحباً، بالعالم.",
    note: "Marhaban bil-ʿālam — welcome to the open web.",
    dir: "rtl",
  },
  {
    code: "sw",
    label: "Kiswahili",
    meta: "Swahili · Latin script",
    text: "Hujambo, Dunia.",
    note: "A warm greeting travelling across every timezone.",
    dir: "ltr",
  },
  {
    code: "ko",
    label: "한국어",
    meta: "Korean · Hangul script",
    text: "안녕하세요, 세계.",
    note: "Annyeonghaseyo, segye — glad you stopped by.",
    dir: "ltr",
  },
];

const STORAGE_THEME = "hw-theme";
const STORAGE_WAVES = "hw-waves";

const htmlEl = document.documentElement;
const stageEl = document.querySelector(".greeting-stage");
const langMetaEl = document.getElementById("greeting-lang");
const headlineEl = document.getElementById("greeting-text");
const noteEl = document.getElementById("greeting-note");
const stripEl = document.getElementById("language-strip");
const nextBtn = document.getElementById("next-greeting-btn");
const copyBtn = document.getElementById("copy-link-btn");
const copyLabel = document.getElementById("copy-link-label");
const themeBtn = document.getElementById("theme-toggle");
const clockEl = document.getElementById("utc-clock");
const waveCountEl = document.getElementById("wave-count");

let currentIndex = 0;
let waveCount = Number.parseInt(localStorage.getItem(STORAGE_WAVES) || "1", 10);
if (!Number.isFinite(waveCount) || waveCount < 1) waveCount = 1;
waveCountEl.textContent = waveCount.toLocaleString();

function applyTheme(theme) {
  htmlEl.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_THEME, theme);
}

const savedTheme = localStorage.getItem(STORAGE_THEME);
if (savedTheme === "dark" || savedTheme === "light") {
  applyTheme(savedTheme);
} else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
  applyTheme("dark");
}

function toggleTheme() {
  const next = htmlEl.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getUTCHours()).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  const ss = String(now.getUTCSeconds()).padStart(2, "0");
  clockEl.textContent = `${hh}:${mm}:${ss} UTC`;
}

function renderLanguageChips() {
  stripEl.innerHTML = "";
  GREETINGS.forEach((entry, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "lang-chip";
    btn.id = `lang-chip-${entry.code}`;
    btn.textContent = entry.label;
    btn.setAttribute("aria-pressed", String(idx === currentIndex));
    btn.addEventListener("click", () => showGreeting(idx));
    stripEl.appendChild(btn);
  });
}

function updateActiveChip() {
  GREETINGS.forEach((entry, idx) => {
    const chip = document.getElementById(`lang-chip-${entry.code}`);
    if (chip) {
      chip.setAttribute("aria-pressed", String(idx === currentIndex));
    }
  });
}

let swapTimer = null;
function showGreeting(index) {
  if (index === currentIndex) return;
  currentIndex = index;
  const entry = GREETINGS[currentIndex];
  waveCount += 1;
  localStorage.setItem(STORAGE_WAVES, String(waveCount));
  waveCountEl.textContent = waveCount.toLocaleString();

  stageEl.classList.add("is-switching");
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => {
    langMetaEl.textContent = entry.meta;
    headlineEl.textContent = entry.text;
    headlineEl.setAttribute("dir", entry.dir);
    headlineEl.setAttribute("lang", entry.code);
    noteEl.textContent = entry.note;
    stageEl.classList.remove("is-switching");
  }, 140);

  updateActiveChip();
}

function nextGreeting() {
  showGreeting((currentIndex + 1) % GREETINGS.length);
}

let copyTimer = null;
async function copyPageLink() {
  const url = window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    copyLabel.textContent = "Copied link";
  } catch {
    copyLabel.textContent = "Ready once live";
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyLabel.textContent = "Copy page link";
  }, 1800);
}

themeBtn.addEventListener("click", toggleTheme);
nextBtn.addEventListener("click", nextGreeting);
copyBtn.addEventListener("click", copyPageLink);

document.addEventListener("keydown", (event) => {
  if (event.target instanceof HTMLElement && ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(event.target.tagName)) {
    return;
  }
  if (event.code === "Space" || event.key === "ArrowRight") {
    event.preventDefault();
    nextGreeting();
  } else if (event.key.toLowerCase() === "t") {
    toggleTheme();
  }
});

renderLanguageChips();
updateClock();
setInterval(updateClock, 1000);
