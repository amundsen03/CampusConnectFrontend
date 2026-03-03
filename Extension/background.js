// ─── CampusConnect v17 Service Worker — Session Support ───
const DEFAULT_SERVER = "https://campusconnectbackend-8h3x.onrender.com";

chrome.runtime.onInstalled.addListener(async () => {
  const defaults = { serverUrl: DEFAULT_SERVER, temperature: 0.0, maxNewTokens: 400, uiMode: "both" };
  const existing = await chrome.storage.local.get(Object.keys(defaults));
  await chrome.storage.local.set({ ...defaults, ...existing });
});

async function getSettings() {
  return chrome.storage.local.get({ serverUrl: DEFAULT_SERVER, temperature: 0.0, maxNewTokens: 400, uiMode: "both" });
}

async function postJson(url, body) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!r.ok) { const txt = await r.text().catch(() => ""); throw new Error(`Server ${r.status}: ${txt}`); }
  return r.json();
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      if (msg?.type === "GET_SETTINGS") { sendResponse(await chrome.storage.local.get(null)); return; }
      if (msg?.type === "SET_SETTINGS") { await chrome.storage.local.set(msg.payload || {}); sendResponse({ ok: true }); return; }
      if (msg?.type === "HEALTH") {
        const s = await getSettings();
        const base = (msg.baseUrl || s.serverUrl || "").trim();
        const r = await fetch(`${base}/health`);
        sendResponse({ ok: r.ok, data: await r.json().catch(() => ({})) });
        return;
      }
      if (msg?.type === "CHAT") {
        const s = await getSettings();
        const base = (msg.baseUrl || s.serverUrl || "").trim();
        const data = await postJson(`${base}/chat`, {
          message: (msg.message || "").trim(),
          session_id: msg.sessionId || null,
          temperature: typeof msg.temperature === "number" ? msg.temperature : s.temperature,
          max_new_tokens: typeof msg.maxNewTokens === "number" ? msg.maxNewTokens : s.maxNewTokens,
          show_sources: false
        });
        sendResponse({ ok: true, data });
        return;
      }
      sendResponse({ ok: false, error: "Unknown type" });
    } catch (e) {
      sendResponse({ ok: false, error: String(e?.message || e) });
    }
  })();
  return true;
});