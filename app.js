(() => {
  "use strict";

  const USER_NAME = "Vaishnavi";
  const STORAGE_KEY = "diary.entries.v1";

  const pageEl = document.getElementById("page");
  const formEl = document.getElementById("entry-form");
  const inputEl = document.getElementById("entry-input");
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

  // ---------- rendering ----------

  function scrollToBottom() {
    pageEl.scrollTop = pageEl.scrollHeight;
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function renderEmptyState() {
    const div = document.createElement("div");
    div.className = "empty-state";
    div.textContent = `The pages are blank, ${USER_NAME}. Write something, and see what writes back.`;
    pageEl.appendChild(div);
  }

  function renderStoredEntry(entry) {
    const mine = document.createElement("div");
    mine.className = "entry mine";
    mine.innerHTML = `<div class="bubble"></div><div class="timestamp"></div>`;
    mine.querySelector(".bubble").textContent = entry.userText;
    mine.querySelector(".timestamp").textContent = formatTime(entry.ts);
    pageEl.appendChild(mine);

    const diary = document.createElement("div");
    diary.className = "entry diary";
    diary.innerHTML = `<div class="bubble"></div>`;
    diary.querySelector(".bubble").textContent = entry.diaryText;
    pageEl.appendChild(diary);
  }

  function renderAll() {
    pageEl.innerHTML = "";
    if (entries.length === 0) {
      renderEmptyState();
      return;
    }
    entries.forEach(renderStoredEntry);
    scrollToBottom();
  }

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
        scrollToBottom();
      }, speedMs);
    });
  }

  // ---------- interaction ----------

  async function handleSubmit(e) {
    e.preventDefault();
    const text = inputEl.value.trim();
    if (!text) return;

    inputEl.value = "";
    autoSize();

    if (entries.length === 0) pageEl.innerHTML = "";

    const mine = document.createElement("div");
    mine.className = "entry mine";
    mine.innerHTML = `<div class="bubble"></div><div class="timestamp"></div>`;
    mine.querySelector(".bubble").textContent = text;
    mine.querySelector(".timestamp").textContent = formatTime(Date.now());
    pageEl.appendChild(mine);
    scrollToBottom();

    const diary = document.createElement("div");
    diary.className = "entry diary";
    diary.innerHTML = `<div class="bubble"></div>`;
    pageEl.appendChild(diary);
    scrollToBottom();

    const replyText = generateReply(text);
    await typewrite(diary.querySelector(".bubble"), replyText, 22);

    entries.push({ userText: text, diaryText: replyText, ts: Date.now() });
    saveEntries(entries);
  }

  function autoSize() {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 120) + "px";
  }

  formEl.addEventListener("submit", handleSubmit);
  inputEl.addEventListener("input", autoSize);
  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      formEl.requestSubmit();
    }
  });

  menuBtn.addEventListener("click", () => menuEl.classList.toggle("hidden"));
  closeMenuBtn.addEventListener("click", () => menuEl.classList.add("hidden"));
  clearBtn.addEventListener("click", () => {
    menuEl.classList.add("hidden");
    if (!confirm("Burn every page? This cannot be undone.")) return;
    entries = [];
    saveEntries(entries);
    renderAll();
  });

  renderAll();

  // ---------- PWA service worker ----------

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {});
    });
  }
})();
