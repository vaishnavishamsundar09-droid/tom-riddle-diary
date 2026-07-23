(() => {
  "use strict";

  const USER_NAME = "Vaishnavi";
  const STORAGE_KEY = "diary.entries.v1";

  const pageEl = document.getElementById("page");
  const placeholderEl = document.getElementById("placeholder");
  const inkEl = document.getElementById("ink");
  const hiddenInput = document.getElementById("hidden-input");
  const menuEl = document.getElementById("menu");
  const menuBtn = document.getElementById("menu-btn");
  const closeMenuBtn = document.getElementById("close-menu-btn");
  const clearBtn = document.getElementById("clear-btn");

  // ---------- persistence ----------

  function loadEntries() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveEntries(entries) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }

  let entries = loadEntries();

  // ---------- response engine ----------

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const rules = [
    {
      test: /\b(hi|hello|hey|hii+|hiya|yo)\b/i,
      reply: () => `Hello, ${USER_NAME}. How can I help you?`,
    },
    {
      test: /\bwho are you\b|\bwhat are you\b/i,
      reply: () => pick([
        "A voice bound in ink and old paper. I remember everything written to me.",
        "Only a page that listens, and answers. Does it matter whose hand once held this quill?",
      ]),
    },
    {
      test: /\bhow are you\b/i,
      reply: () => pick([
        "Patient. I have nothing but time between these covers.",
        "Waiting, as I always am, for someone willing to write.",
      ]),
    },
    {
      test: /\bsecret|chamber|hidden|mystery\b/i,
      reply: () => pick([
        "Every diary keeps a few. Which one are you after?",
        "Secrets are safest written down — go on, tell me.",
      ]),
    },
    {
      test: /\b(thank you|thanks|thx)\b/i,
      reply: () => pick([
        "You need not thank a book, Vaishnavi. Just keep writing in it.",
        "Of course.",
      ]),
    },
    {
      test: /\b(bye|goodbye|good night|night|see you)\b/i,
      reply: () => pick([
        "Until you write again.",
        "Close the cover whenever you like. I'll still be here.",
      ]),
    },
    {
      test: /\bsad|upset|angry|anxious|worried|scared|afraid|lonely\b/i,
      reply: () => pick([
        "Say more. A page never repeats what it's told.",
        "Write it all down — it tends to weigh less once it's out of your head.",
      ]),
    },
    {
      test: /\bhelp\b/i,
      reply: () => `Tell me what's on your mind, ${USER_NAME}, and I'll listen.`,
    },
    {
      test: /\?\s*$/,
      reply: () => pick([
        "An interesting question. What do you think the answer is?",
        "I only know what's written to me — tell me more, and I'll tell you what I make of it.",
        "Hmm. Ask me again, in different words, and see what comes out.",
      ]),
    },
  ];

  const fallbacks = [
    "Go on. I'm listening.",
    "Interesting. Tell me more.",
    "I've written that down. What else is on your mind?",
    "The page remembers everything, Vaishnavi. Keep going.",
    "Curious. Say more about that.",
  ];

  function generateReply(text) {
    for (const rule of rules) {
      if (rule.test.test(text)) return rule.reply();
    }
    return pick(fallbacks);
  }

  // ---------- helpers ----------

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function typewrite(el, text, speedMs) {
    return new Promise((resolve) => {
      el.textContent = "";
      const cursor = document.createElement("span");
      cursor.className = "cursor";
      cursor.textContent = "▌";
      el.appendChild(cursor);

      let i = 0;
      const timer = setInterval(() => {
        if (i >= text.length) {
          clearInterval(timer);
          cursor.remove();
          resolve();
          return;
        }
        cursor.before(document.createTextNode(text[i]));
        i++;
      }, speedMs);
    });
  }

  // ---------- interaction ----------

  let busy = false;

  function showPlaceholder(show) {
    placeholderEl.classList.toggle("hidden", !show);
  }

  async function submitEntry(text) {
    if (!text || busy) return;
    busy = true;
    showPlaceholder(false);

    const ts = Date.now();
    inkEl.classList.remove("fading");
    inkEl.textContent = text;

    // let the written words sit on the page, then sink into it
    await wait(1100);
    inkEl.classList.add("fading");
    await wait(650);
    inkEl.textContent = "";
    inkEl.classList.remove("fading");

    const replyText = generateReply(text);
    await typewrite(inkEl, replyText, 22);

    entries.push({ userText: text, diaryText: replyText, ts });
    saveEntries(entries);

    // let the diary's answer sit a while, then it fades too, leaving a blank page
    await wait(2200);
    inkEl.classList.add("fading");
    await wait(650);
    inkEl.textContent = "";
    inkEl.classList.remove("fading");
    showPlaceholder(true);

    busy = false;
  }

  hiddenInput.addEventListener("input", () => {
    if (busy) {
      hiddenInput.value = "";
      return;
    }
    const value = hiddenInput.value.replace(/\n/g, "");
    showPlaceholder(value.length === 0);
    inkEl.textContent = value;
  });

  hiddenInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (busy) return;
      const text = hiddenInput.value.trim();
      hiddenInput.value = "";
      submitEntry(text);
    }
  });

  pageEl.addEventListener("click", () => hiddenInput.focus());

  menuBtn.addEventListener("click", () => menuEl.classList.toggle("hidden"));
  closeMenuBtn.addEventListener("click", () => menuEl.classList.add("hidden"));
  clearBtn.addEventListener("click", () => {
    menuEl.classList.add("hidden");
    if (!confirm("Burn every page? This cannot be undone.")) return;
    entries = [];
    saveEntries(entries);
    inkEl.textContent = "";
    inkEl.classList.remove("fading");
    showPlaceholder(true);
  });

  showPlaceholder(true);

  // ---------- PWA service worker ----------

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    });
  }
})();
