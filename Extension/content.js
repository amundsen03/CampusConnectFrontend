/* ═══════════════════════════════════════
   CampusConnect v3.1 — Floating Widget
   Sessions, formatting, copy button
   ═══════════════════════════════════════ */
(() => {
  if (window.__CC_WIDGET_V3__) return;
  window.__CC_WIDGET_V3__ = true;

  let deadContext = false;
  let serverReady = false;
  let sessionId = null;

  function markDead() {
    deadContext = true;
    setStatus("dead");
    addMsg("Extension ble oppdatert. Refresh siden (Ctrl+R / Cmd+R) for å bruke chatten igjen.", "ai");
  }

  // ─── Build UI ───
  const fab = document.createElement("button");
  fab.className = "cc-fab";
  fab.title = "CampusConnect";

  const win = document.createElement("div");
  win.className = "cc-window cc-hidden";
  win.innerHTML = `
    <div class="cc-header">
      <div class="cc-brand">
        <div class="cc-brand__name">CampusConnect</div>
        <div class="cc-brand__sub">AI for Smarter Studies</div>
      </div>
      <div class="cc-header__right">
        <span class="cc-status" id="ccStat">Kobler til…</span>
        <button class="cc-close" aria-label="Lukk">&times;</button>
      </div>
    </div>
    <div class="cc-body" id="ccBody">
      <div class="cc-row cc-ai">
        <div class="cc-bubble">Hei! 👋 Jeg er CampusConnect — spør meg om Canvas, eksamen, kantine, bibliotek, studentkort eller hva som helst ved INN University.</div>
      </div>
    </div>
    <div class="cc-footer">
      <div class="cc-chips">
        <button class="cc-chip" data-q="Hvordan logger jeg inn på Canvas?">📚 Canvas</button>
        <button class="cc-chip" data-q="Hvordan fungerer eksamen og WISEflow?">📝 Eksamen</button>
        <button class="cc-chip" data-q="Når åpner kantina på Campus Hamar?">🍽️ Kantine</button>
        <button class="cc-chip" data-q="Når er biblioteket åpent?">📖 Bibliotek</button>
        <button class="cc-chip" data-q="Hvordan får jeg studentkort?">🪪 Studentkort</button>
      </div>
      <div class="cc-composer">
        <textarea class="cc-textarea" rows="1" placeholder="Still et spørsmål…"></textarea>
        <button class="cc-send" title="Send">
          <svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>
        </button>
      </div>
      <div class="cc-hint">Enter = send · Shift+Enter = ny linje</div>
    </div>
  `;

  document.documentElement.appendChild(fab);
  document.documentElement.appendChild(win);

  const closeBtn = win.querySelector(".cc-close");
  const body     = win.querySelector("#ccBody");
  const textarea = win.querySelector(".cc-textarea");
  const sendBtn  = win.querySelector(".cc-send");
  const statEl   = win.querySelector("#ccStat");

  function setStatus(state) {
    if (state === "ok") {
      statEl.textContent = "Tilkoblet"; statEl.className = "cc-status cc-status--ok"; serverReady = true;
    } else if (state === "waking") {
      statEl.textContent = "Starter opp…"; statEl.className = "cc-status cc-status--waking"; serverReady = false;
    } else {
      statEl.textContent = "Offline"; statEl.className = "cc-status"; serverReady = false;
    }
  }

  function formatReply(text) {
    let s = (text || "").trim();
    s = s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
    s = s.replace(/\n/g, '<br>');
    return s;
  }

  function addMsg(text, who) {
    const row = document.createElement("div");
    row.className = `cc-row ${who === "user" ? "cc-user" : "cc-ai"}`;
    const bubble = document.createElement("div");
    bubble.className = "cc-bubble";
    if (who === "ai") {
      bubble.innerHTML = formatReply(text);
      // Copy button for AI messages
      const actions = document.createElement("div");
      actions.className = "cc-actions";
      const copy = document.createElement("button");
      copy.className = "cc-copy"; copy.textContent = "Kopier";
      copy.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText((text||"").trim()); copy.textContent = "✓ Kopiert"; setTimeout(() => copy.textContent = "Kopier", 1500); }
        catch { copy.textContent = "Feilet"; setTimeout(() => copy.textContent = "Kopier", 1500); }
      });
      actions.appendChild(copy); bubble.appendChild(actions);
    } else {
      bubble.textContent = text || "(tomt svar)";
    }
    row.appendChild(bubble);
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
  }

  function addTyping() {
    const row = document.createElement("div");
    row.className = "cc-row cc-ai"; row.id = "ccTyping";
    row.innerHTML = '<div class="cc-bubble cc-typing"><span></span><span></span><span></span></div>';
    body.appendChild(row);
    body.scrollTop = body.scrollHeight;
  }
  function removeTyping() { const el = document.getElementById("ccTyping"); if (el) el.remove(); }

  // ─── Smalltalk ───
  const SMALL = [/^hei+!?$/,/^hallo+!?$/,/^heisann!?$/,/^yo!?$/,/^hey!?$/,/^hello!?$/,/^test!?$/,/^er du der\??$/,/^kan du svare meg\??$/,/^takk!?$/,/^thanks!?$/];
  function isSmall(t) { return SMALL.some(r => r.test((t||"").trim().toLowerCase())); }
  function smallReply(t) {
    const s = (t||"").trim().toLowerCase();
    if (s.includes("takk")||s.includes("thanks")) return "Bare hyggelig! Spør igjen hvis du lurer på noe. 😊";
    if (s.includes("kan du svare")) return "Ja! Spør om Canvas, eksamen, kantine, studentkort — hva du vil.";
    return "Hei! 👋 Spør meg om noe — f.eks. Canvas, kantine, parkering eller eksamen.";
  }

  function bgMsg(data) {
    return new Promise(resolve => {
      try {
        chrome.runtime.sendMessage(data, r => {
          if (chrome.runtime.lastError) resolve({ ok: false, error: chrome.runtime.lastError.message });
          else resolve(r);
        });
      } catch (e) { resolve({ ok: false, error: String(e?.message || e) }); }
    });
  }

  async function ping(retries = 0) {
    if (deadContext) return false;
    try {
      const r = await bgMsg({ type: "HEALTH" });
      if (r?.ok) { setStatus("ok"); return true; }
      if (retries < 2) { setStatus("waking"); await new Promise(res => setTimeout(res, 3000)); return ping(retries + 1); }
      setStatus("off"); return false;
    } catch { setStatus("off"); return false; }
  }

  async function send() {
    const text = textarea.value.trim();
    if (!text) return;
    textarea.value = ""; textarea.style.height = "auto";
    addMsg(text, "user");

    if (deadContext) { addMsg("Refresh siden for å bruke chatten.", "ai"); return; }
    if (isSmall(text)) { addMsg(smallReply(text), "ai"); return; }

    sendBtn.disabled = true;
    if (!serverReady) {
      setStatus("waking");
      addMsg("Serveren starter opp, vennligst vent…", "ai");
      const ok = await ping(0);
      if (!ok) { addMsg("Fikk ikke kontakt. Prøv igjen om 30 sek.", "ai"); sendBtn.disabled = false; textarea.focus(); return; }
      const msgs = body.querySelectorAll(".cc-row.cc-ai");
      const last = msgs[msgs.length - 1];
      if (last && last.textContent.includes("starter opp")) last.remove();
    }

    addTyping();

    try {
      const resp = await bgMsg({ type: "CHAT", message: text, sessionId });
      removeTyping();
      if (!resp?.ok) {
        addMsg(`Beklager, noe gikk galt: ${resp?.error || "ukjent feil"}`, "ai");
        setStatus("off");
      } else {
        if (resp.data?.session_id) sessionId = resp.data.session_id;
        const reply = (resp.data?.reply || "").trim();
        addMsg(reply.length < 6 ? "Jeg fant ikke nok info. Prøv å omformulere." : reply, "ai");
        setStatus("ok");
      }
    } catch (e) {
      removeTyping();
      if (String(e?.message || "").includes("Extension context invalidated")) { markDead(); }
      else { addMsg("Noe gikk galt. Prøv igjen.", "ai"); setStatus("off"); }
    } finally { sendBtn.disabled = false; textarea.focus(); }
  }

  textarea.addEventListener("input", () => { textarea.style.height = "auto"; textarea.style.height = Math.min(textarea.scrollHeight, 72) + "px"; });
  fab.addEventListener("click", async () => { win.classList.toggle("cc-hidden"); if (!win.classList.contains("cc-hidden")) { if (!serverReady) ping(0); textarea.focus(); } });
  closeBtn.addEventListener("click", () => win.classList.add("cc-hidden"));
  sendBtn.addEventListener("click", send);
  textarea.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } });
  win.querySelectorAll(".cc-chip").forEach(chip => { chip.addEventListener("click", () => { textarea.value = chip.dataset.q || ""; textarea.focus(); send(); }); });

  (async () => {
    try { fab.style.backgroundImage = `url(${chrome.runtime.getURL("assets/Owl-logo.png")})`; ping(0); } catch { markDead(); }
  })();
})();