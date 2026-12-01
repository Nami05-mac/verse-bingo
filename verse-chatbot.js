/*!
 * Verse — a self-contained chatbot widget for your website.
 * Drop this file in your repo and add ONE line before </body> in index.html:
 *     <script src="verse-chatbot.js"></script>
 *
 * Works immediately (built-in brain). For real AI replies, set CONFIG.aiEndpoint
 * to your own backend URL (see the notes at the bottom of this file).
 */
(function () {
  "use strict";
  if (window.__verseLoaded) return;
  window.__verseLoaded = true;

  /* ───────────────────────── 1. SETTINGS — edit freely ───────────────────────── */
  var CONFIG = {
    name: "Verse",
    tagline: "Your guide to this site",
    greeting: "Hi, I’m Verse! Ask me anything about this site, or tell me where you’d like to go.",
    siteName: "Verse Bingo Online",

    // Leave "" to use the built-in brain only.
    // Set to your backend URL to get real AI answers (it must return {"reply": "..."}).
    aiEndpoint: "",

    // Sent to your AI backend so the model knows who it is.
    systemPrompt:
      "You are Verse, a cheerful, kind and concise chatbot mascot for the website “Verse Bingo Online”. " +
      "Help visitors understand and use the site. Keep answers under 80 words. If you don’t know, say so.",

    // Colours
    colors: { peach: "#FDE8E0", berry: "#E8505B", ink: "#3B2A2A", cream: "#FFFBF7", leaf: "#8DB580" },

    // Quick-reply buttons shown at the start.
    chips: ["What is this site?", "How do I play?", "Go to top", "Who are you?"],

    // Your knowledge base. Each entry: keywords + answer (+ optional action).
    // EDIT THESE so they match your real site.
    knowledge: [
      {
        keywords: ["what is", "about", "site", "website", "this"],
        answer: "This is Verse Bingo Online, a bingo game you can play right in your browser."
      },
      {
        keywords: ["play", "how", "rules", "start", "game"],
        answer: "Open the game, get your card, and mark each item as it comes up. Complete a line to call bingo!"
      },
      {
        keywords: ["contact", "email", "support", "help", "report"],
        answer: "Sorry, I don’t have a contact address yet. The site owner can add one in my settings."
      }
    ]
  };

  /* ───────────────────────── 2. THE MASCOT (original artwork) ───────────────────────── */
  function mascot(size) {
    var ink = CONFIG.colors.ink, berry = CONFIG.colors.berry, peach = CONFIG.colors.peach, gold = "#F4B942";
    return (
      '<svg width="' + size + '" height="' + size + '" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<g stroke="' + ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
      // feet
      '<ellipse cx="48" cy="110" rx="7" ry="3.5" fill="' + gold + '"/><ellipse cx="72" cy="110" rx="7" ry="3.5" fill="' + gold + '"/>' +
      // ear tufts
      '<path d="M31 42 L27 17 L49 31 Z" fill="' + berry + '"/><path d="M89 42 L93 17 L71 31 Z" fill="' + berry + '"/>' +
      // body
      '<ellipse cx="60" cy="68" rx="38" ry="40" fill="#fff"/>' +
      // wings
      '<path d="M25 70 Q15 90 31 100 Q36 85 33 70 Z" fill="' + peach + '"/><path d="M95 70 Q105 90 89 100 Q84 85 87 70 Z" fill="' + peach + '"/>' +
      // belly with a bingo stamp
      '<ellipse cx="60" cy="90" rx="21" ry="14" fill="' + peach + '" stroke-width="2"/>' +
      '<circle cx="60" cy="90" r="7.5" fill="' + berry + '" stroke-width="2"/>' +
      // eyes
      '<circle cx="45" cy="52" r="13" fill="#fff"/><circle cx="75" cy="52" r="13" fill="#fff"/>' +
      // beak
      '<path d="M60 57 L53 68 L67 68 Z" fill="' + gold + '"/>' +
      "</g>" +
      '<circle cx="47" cy="53" r="5.5" fill="' + ink + '"/><circle cx="73" cy="53" r="5.5" fill="' + ink + '"/>' +
      '<circle cx="49" cy="51" r="1.8" fill="#fff"/><circle cx="75" cy="51" r="1.8" fill="#fff"/>' +
      '<circle cx="60" cy="90" r="2.2" fill="#fff"/>' +
      '<circle cx="34" cy="69" r="5" fill="' + berry + '" opacity=".3"/><circle cx="86" cy="69" r="5" fill="' + berry + '" opacity=".3"/>' +
      "</svg>"
    );
  }

  /* ───────────────────────── 3. THE WIDGET ───────────────────────── */
  var C = CONFIG.colors;
  var css =
    ":host{all:initial}" +
    "*{box-sizing:border-box}" +
    ".vs{font-family:ui-rounded,'SF Pro Rounded','Nunito','Trebuchet MS',system-ui,sans-serif;color:" + C.ink + ";font-size:15px;line-height:1.45}" +
    ".launch{position:fixed;right:18px;bottom:18px;width:68px;height:68px;border-radius:50%;border:3px solid " + C.ink + ";background:" + C.peach + ";cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 0 " + C.ink + ";z-index:2147483646;transition:transform .15s}" +
    ".launch:hover{transform:translateY(-2px)}.launch:active{transform:translateY(2px);box-shadow:0 1px 0 " + C.ink + "}" +
    ".launch:focus-visible,.send:focus-visible,.chip:focus-visible,.x:focus-visible,input:focus-visible{outline:3px solid " + C.berry + ";outline-offset:2px}" +
    ".panel{position:fixed;right:18px;bottom:98px;width:350px;max-width:calc(100vw - 24px);height:500px;max-height:calc(100vh - 120px);background:" + C.cream + ";border:3px solid " + C.ink + ";border-radius:22px;display:none;flex-direction:column;overflow:hidden;box-shadow:0 6px 0 " + C.ink + ";z-index:2147483647}" +
    ".panel.open{display:flex;animation:pop .22s ease-out}" +
    "@keyframes pop{from{transform:translateY(12px) scale(.97);opacity:0}to{transform:none;opacity:1}}" +
    ".head{display:flex;align-items:center;gap:10px;padding:10px 12px;background:" + C.peach + ";border-bottom:3px solid " + C.ink + "}" +
    ".head .t{flex:1;min-width:0}.head b{display:block;font-size:17px}.head span{font-size:12.5px;opacity:.75}" +
    ".x{border:0;background:transparent;font-size:24px;line-height:1;cursor:pointer;color:" + C.ink + ";padding:4px 8px;border-radius:8px}" +
    ".msgs{flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:9px;scroll-behavior:smooth}" +
    ".m{max-width:84%;padding:9px 12px;border-radius:16px;word-wrap:break-word;white-space:pre-wrap}" +
    ".m.bot{align-self:flex-start;background:#fff;border:2px solid " + C.ink + ";border-bottom-left-radius:4px}" +
    ".m.me{align-self:flex-end;background:" + C.berry + ";color:#fff;border:2px solid " + C.ink + ";border-bottom-right-radius:4px}" +
    ".dots{display:flex;gap:4px;padding:12px}.dots i{width:7px;height:7px;border-radius:50%;background:" + C.ink + ";opacity:.35;animation:b 1s infinite}" +
    ".dots i:nth-child(2){animation-delay:.15s}.dots i:nth-child(3){animation-delay:.3s}" +
    "@keyframes b{50%{opacity:1;transform:translateY(-3px)}}" +
    ".chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 8px}" +
    ".chip{font:inherit;font-size:13px;border:2px solid " + C.ink + ";background:" + C.peach + ";color:" + C.ink + ";border-radius:999px;padding:4px 11px;cursor:pointer}" +
    ".chip:hover{background:#fff}" +
    ".form{display:flex;gap:8px;padding:10px 12px;border-top:3px solid " + C.ink + ";background:" + C.peach + "}" +
    "input{flex:1;min-width:0;font:inherit;border:2px solid " + C.ink + ";border-radius:12px;padding:8px 11px;background:#fff;color:" + C.ink + "}" +
    ".send{font:inherit;font-weight:700;border:2px solid " + C.ink + ";background:" + C.berry + ";color:#fff;border-radius:12px;padding:8px 14px;cursor:pointer}" +
    ".send:disabled{opacity:.5;cursor:default}" +
    "@media (max-width:480px){.panel{right:0;bottom:0;width:100vw;max-width:100vw;height:100vh;max-height:100vh;border-radius:0;border-width:0}.launch{right:12px;bottom:12px}}" +
    "@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}.msgs{scroll-behavior:auto}}";

  var host = document.createElement("div");
  host.id = "verse-chatbot";
  var root = host.attachShadow({ mode: "open" });
  root.innerHTML =
    "<style>" + css + "</style>" +
    '<div class="vs">' +
    '<button class="launch" aria-label="Chat with ' + CONFIG.name + '" aria-expanded="false">' + mascot(52) + "</button>" +
    '<section class="panel" role="dialog" aria-label="Chat with ' + CONFIG.name + '">' +
    '<div class="head">' + mascot(40) + '<div class="t"><b>' + CONFIG.name + "</b><span>" + CONFIG.tagline + "</span></div>" +
    '<button class="x" aria-label="Close chat">×</button></div>' +
    '<div class="msgs" role="log" aria-live="polite"></div>' +
    '<div class="chips"></div>' +
    '<form class="form"><input type="text" placeholder="Type a message…" aria-label="Your message" autocomplete="off" maxlength="500">' +
    '<button class="send" type="submit">Send</button></form>' +
    "</section></div>";

  var $ = function (s) { return root.querySelector(s); };
  var launch = $(".launch"), panel = $(".panel"), msgs = $(".msgs"), chipsBox = $(".chips");
  var form = $(".form"), input = form.querySelector("input"), sendBtn = $(".send");

  /* ───────────── history (kept in the visitor’s browser) ───────────── */
  var KEY = "verse_chat_v1";
  var history = [];
  try { history = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { history = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(history.slice(-40))); } catch (e) {} }

  function addMsg(text, who, store) {
    var d = document.createElement("div");
    d.className = "m " + who;
    d.textContent = text; // textContent = safe, no HTML injection
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
    if (store !== false) { history.push({ role: who === "me" ? "user" : "assistant", content: text }); save(); }
  }

  function typing(on) {
    var old = msgs.querySelector(".typing");
    if (old) old.remove();
    if (!on) return;
    var d = document.createElement("div");
    d.className = "m bot typing";
    d.innerHTML = '<div class="dots"><i></i><i></i><i></i></div>';
    d.style.padding = "0";
    msgs.appendChild(d);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function showChips(list) {
    chipsBox.innerHTML = "";
    list.forEach(function (label) {
      var b = document.createElement("button");
      b.className = "chip"; b.type = "button"; b.textContent = label;
      b.onclick = function () { send(label); };
      chipsBox.appendChild(b);
    });
  }

  /* ───────────────────────── 4. THE BRAIN ───────────────────────── */
  function norm(s) { return " " + s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim() + " "; }

  // Find a section of the page by heading text, element id, or nav-link text.
  function findSection(query) {
    var q = norm(query).trim();
    if (!q) return null;
    var best = null, bestScore = 0;
    var nodes = document.querySelectorAll("h1,h2,h3,h4,[id],nav a,button");
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (host.contains(el)) continue;
      var label = norm((el.textContent || "").slice(0, 80) + " " + (el.id || "").replace(/[-_]/g, " ")).trim();
      if (!label) continue;
      var score = 0;
      if (label === q) score = 3;
      else if (label.indexOf(q) !== -1) score = 2;
      else if (q.indexOf(label) !== -1 && label.length > 3) score = 1;
      if (score > bestScore) { bestScore = score; best = el; }
    }
    return best;
  }

  function goTo(el) {
    var target = el;
    if (el.tagName === "A" && el.getAttribute("href") && el.getAttribute("href").charAt(0) === "#") {
      target = document.querySelector(el.getAttribute("href")) || el;
    }
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function localBrain(text) {
    var t = norm(text);
    var has = function (w) { return t.indexOf(" " + w + " ") !== -1; };

    if (/ (hi|hello|hey|hola|namaste|yo) /.test(t)) return { reply: "Hello! 🦉 How can I help you today?" };
    if (/ (thanks|thank you|thx) /.test(t)) return { reply: "You’re welcome! Anything else?" };
    if (/ (bye|goodbye|see you) /.test(t)) return { reply: "Bye for now! I’ll be here if you need me." };
    if (t.indexOf(" who are you ") !== -1 || t.indexOf(" your name ") !== -1 || t.indexOf(" what are you ") !== -1)
      return { reply: "I’m " + CONFIG.name + ", the little owl who guides you around " + CONFIG.siteName + ". I answer questions and can take you to any part of the page." };

    // Page navigation: "go to top", "take me to rules", "show scores"...
    if (/ (go to the top|go to top|scroll to top|back to top|top of the page) /.test(t)) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return { reply: "Taking you to the top!" };
    }
    if (/ (go to the bottom|scroll to bottom|bottom of the page) /.test(t)) {
      window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
      return { reply: "Down we go!" };
    }
    var nav = text.match(/^\s*(?:please\s+)?(?:go to|take me to|show me|open|scroll to|jump to)\s+(?:the\s+)?(.+?)[.!?]*\s*$/i);
    if (nav) {
      var sec = findSection(nav[1]);
      if (sec) { goTo(sec); return { reply: "Here you go: “" + nav[1].trim() + "”." }; }
    }

    // Knowledge base: pick the entry with the most keyword hits.
    var best = null, bestScore = 0;
    CONFIG.knowledge.forEach(function (k) {
      var score = 0;
      k.keywords.forEach(function (w) { if (t.indexOf(" " + w.toLowerCase() + " ") !== -1 || (w.indexOf(" ") !== -1 && t.indexOf(w.toLowerCase()) !== -1)) score++; });
      if (score > bestScore) { bestScore = score; best = k; }
    });
    if (best && bestScore > 0) {
      if (best.action && best.action.type === "link") window.open(best.action.url, "_blank", "noopener");
      if (best.action && best.action.type === "scroll") { var s = document.querySelector(best.action.selector); if (s) goTo(s); }
      return { reply: best.answer };
    }

    return { reply: "Hmm, I’m not sure about that yet. Try asking about how the site works, or say “go to” and a section name." };
  }

  function aiBrain(text) {
    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, 20000);
    return fetch(CONFIG.aiEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: text,
        system: CONFIG.systemPrompt,
        history: history.slice(-12)
      }),
      signal: ctrl.signal
    })
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (d) { clearTimeout(timer); if (!d || !d.reply) throw new Error("empty"); return { reply: String(d.reply) }; });
  }

  /* ───────────────────────── 5. WIRING ───────────────────────── */
  var busy = false;
  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    chipsBox.innerHTML = "";
    addMsg(text, "me");
    input.value = "";
    typing(true);

    var finish = function (res) {
      typing(false);
      addMsg(res.reply, "bot");
      busy = false; sendBtn.disabled = false; input.focus();
    };
    var local = function () { setTimeout(function () { finish(localBrain(text)); }, 450 + Math.random() * 350); };

    if (CONFIG.aiEndpoint) { aiBrain(text).then(finish, local); } else { local(); }
  }

  function open(show) {
    panel.classList.toggle("open", show);
    launch.setAttribute("aria-expanded", show ? "true" : "false");
    launch.style.display = show && window.innerWidth <= 480 ? "none" : "flex";
    if (show) { input.focus(); msgs.scrollTop = msgs.scrollHeight; }
    else { launch.focus(); }
  }

  launch.onclick = function () { open(true); };
  $(".x").onclick = function () { open(false); };
  form.onsubmit = function (e) { e.preventDefault(); send(input.value); };
  root.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });

  function start() {
    document.body.appendChild(host);
    if (history.length) {
      history.slice(-20).forEach(function (m) { addMsg(m.content, m.role === "user" ? "me" : "bot", false); });
    } else {
      addMsg(CONFIG.greeting, "bot");
      showChips(CONFIG.chips);
    }
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  // Tiny public API: window.Verse.open(), window.Verse.say("text")
  window.Verse = { open: function () { open(true); }, close: function () { open(false); }, say: send };
})();

/* ─────────────────────────────────────────────────────────────────────────────
 * OPTIONAL: REAL AI REPLIES
 * Never put an AI API key in this file — everyone who visits your site could read it.
 * Instead, make a tiny backend (e.g. a Firebase Cloud Function) that:
 *   1. receives { message, system, history } as JSON,
 *   2. calls the AI API with your secret key,
 *   3. returns { "reply": "..." }.
 * Then paste that function’s URL into CONFIG.aiEndpoint above. If the backend is
 * down, Verse automatically falls back to its built-in brain.
 * ───────────────────────────────────────────────────────────────────────────── */
