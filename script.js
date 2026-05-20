/* ============================================================
   AI Prompt Generator — vanilla JavaScript
   ============================================================ */

/* ---------- Element references ---------- */
const promptInput = document.getElementById("promptInput");
const styleSelect = document.getElementById("styleSelect");
const charCount   = document.getElementById("charCount");
const generateBtn = document.getElementById("generateBtn");
const randomBtn   = document.getElementById("randomBtn");
const clearBtn    = document.getElementById("clearBtn");
const copyBtn     = document.getElementById("copyBtn");
const saveBtn     = document.getElementById("saveBtn");
const outputBox   = document.getElementById("outputBox");
const outputText  = document.getElementById("outputText");
const loader      = document.getElementById("loader");
const placeholder = outputBox.querySelector(".placeholder");
const favList     = document.getElementById("favList");
const favEmpty    = document.getElementById("favEmpty");
const favCount    = document.getElementById("favCount");
const toast       = document.getElementById("toast");

const STORAGE_KEY = "apg_favorites";

/* ---------- Style enhancement data ---------- */
/* Each style: a prefix that frames the subject + descriptive tags appended after. */
const STYLES = {
  "Realistic": {
    prefix: "Ultra detailed realistic",
    tags: ["natural lighting", "lifelike textures", "sharp focus", "photorealistic", "high dynamic range", "8k quality"]
  },
  "Anime": {
    prefix: "Vibrant anime style",
    tags: ["clean line art", "cel shading", "expressive eyes", "soft colour gradients", "studio-quality illustration", "highly detailed"]
  },
  "Cinematic": {
    prefix: "Ultra detailed",
    tags: ["cinematic lighting", "dramatic atmosphere", "realistic shadows", "depth of field", "highly detailed", "8k quality"]
  },
  "Fantasy": {
    prefix: "Epic fantasy",
    tags: ["magical atmosphere", "mystical lighting", "ethereal glow", "intricate detail", "highly detailed artwork"]
  },
  "3D Render": {
    prefix: "High quality 3D render of",
    tags: ["octane render", "soft global illumination", "subsurface scattering", "smooth materials", "ultra detailed", "4k textures"]
  },
  "Cyberpunk": {
    prefix: "Cyberpunk",
    tags: ["neon lighting", "futuristic city backdrop", "glowing holograms", "rain-soaked streets", "moody atmosphere", "highly detailed"]
  },
  "Minimalist": {
    prefix: "Minimalist",
    tags: ["clean composition", "simple shapes", "muted colour palette", "negative space", "elegant", "modern design"]
  }
};

/* ---------- Random idea seeds ---------- */
const RANDOM_IDEAS = [
  "a cat sitting on a windowsill",
  "an ancient dragon over a mountain",
  "a lonely astronaut on a red planet",
  "a cozy coffee shop in the rain",
  "a samurai standing in a bamboo forest",
  "a floating island in the sky",
  "a robot tending a flower garden",
  "a lighthouse during a storm",
  "a fox running through autumn leaves",
  "a city street glowing at midnight",
  "a wizard reading an old book",
  "a whale swimming through clouds",
  "a treehouse deep in the jungle",
  "a vintage car on a desert road",
  "a phoenix rising from embers"
];

/* ============================================================
   Prompt generation logic
   ============================================================ */
function buildPrompt(idea, styleName) {
  const clean = idea.trim().replace(/\s+/g, " ");
  const style = STYLES[styleName];
  // Capitalise nothing forcefully — just frame the subject.
  return `${style.prefix} ${clean}, ${style.tags.join(", ")}`;
}

/* ============================================================
   Generate button
   ============================================================ */
function handleGenerate() {
  const idea = promptInput.value.trim();

  if (!idea) {
    showToast("Please enter an idea first");
    promptInput.focus();
    return;
  }

  // show loading state
  outputBox.classList.add("empty");
  outputText.textContent = "";
  placeholder.style.display = "none";
  loader.hidden = false;
  generateBtn.disabled = true;
  copyBtn.disabled = true;
  saveBtn.disabled = true;

  // simulate a short processing delay for the loading animation
  setTimeout(() => {
    const result = buildPrompt(idea, styleSelect.value);
    loader.hidden = true;
    outputBox.classList.remove("empty");
    outputText.textContent = result;
    generateBtn.disabled = false;
    copyBtn.disabled = false;
    saveBtn.disabled = false;
  }, 750);
}

/* ============================================================
   Other actions
   ============================================================ */
function handleRandom() {
  const idea = RANDOM_IDEAS[Math.floor(Math.random() * RANDOM_IDEAS.length)];
  promptInput.value = idea;
  updateCounter();
  promptInput.focus();
  showToast("Random idea added");
}

function handleClear() {
  promptInput.value = "";
  updateCounter();
  outputBox.classList.add("empty");
  outputText.textContent = "";
  placeholder.style.display = "";
  copyBtn.disabled = true;
  saveBtn.disabled = true;
  promptInput.focus();
}

function handleCopy() {
  const text = outputText.textContent.trim();
  if (!text) return;
  copyText(text, "Prompt copied to clipboard");
}

function copyText(text, message) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(message))
      .catch(() => fallbackCopy(text, message));
  } else {
    fallbackCopy(text, message);
  }
}

function fallbackCopy(text, message) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  try { document.execCommand("copy"); showToast(message); }
  catch { showToast("Copy failed — please copy manually"); }
  document.body.removeChild(ta);
}

/* ============================================================
   Character counter
   ============================================================ */
function updateCounter() {
  charCount.textContent = promptInput.value.length;
}

/* ============================================================
   Favorites — localStorage
   ============================================================ */
function getFavorites() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveFavorites(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function handleSave() {
  const text = outputText.textContent.trim();
  if (!text) return;

  const favorites = getFavorites();

  // avoid duplicates
  if (favorites.some(f => f.text === text)) {
    showToast("Already in favorites");
    return;
  }

  favorites.unshift({
    id: Date.now(),
    text: text,
    style: styleSelect.value
  });
  saveFavorites(favorites);
  renderFavorites();
  showToast("Saved to favorites");
}

function deleteFavorite(id) {
  const favorites = getFavorites().filter(f => f.id !== id);
  saveFavorites(favorites);
  renderFavorites();
  showToast("Removed from favorites");
}

function renderFavorites() {
  const favorites = getFavorites();
  favList.innerHTML = "";
  favCount.textContent = favorites.length;

  if (favorites.length === 0) {
    favEmpty.style.display = "";
    return;
  }
  favEmpty.style.display = "none";

  favorites.forEach(fav => {
    const li = document.createElement("li");
    li.className = "fav-item";

    const content = document.createElement("div");
    content.className = "fav-text";

    const styleTag = document.createElement("span");
    styleTag.className = "fav-style";
    styleTag.textContent = fav.style;

    const textNode = document.createElement("div");
    textNode.textContent = fav.text;

    content.appendChild(styleTag);
    content.appendChild(textNode);

    const actions = document.createElement("div");
    actions.className = "fav-actions";

    const copyButton = document.createElement("button");
    copyButton.className = "icon-btn copy";
    copyButton.title = "Copy";
    copyButton.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
    copyButton.addEventListener("click", () => copyText(fav.text, "Prompt copied"));

    const delButton = document.createElement("button");
    delButton.className = "icon-btn del";
    delButton.title = "Delete";
    delButton.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
    delButton.addEventListener("click", () => deleteFavorite(fav.id));

    actions.appendChild(copyButton);
    actions.appendChild(delButton);

    li.appendChild(content);
    li.appendChild(actions);
    favList.appendChild(li);
  });
}

/* ============================================================
   Toast helper
   ============================================================ */
let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

/* ============================================================
   Event listeners
   ============================================================ */
generateBtn.addEventListener("click", handleGenerate);
randomBtn.addEventListener("click", handleRandom);
clearBtn.addEventListener("click", handleClear);
copyBtn.addEventListener("click", handleCopy);
saveBtn.addEventListener("click", handleSave);
promptInput.addEventListener("input", updateCounter);

// Ctrl/Cmd + Enter to generate
promptInput.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    handleGenerate();
  }
});

/* ============================================================
   Init
   ============================================================ */
updateCounter();
renderFavorites();
