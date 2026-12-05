// PocketPortal home screen widget for the free "Scriptable" iPhone app.
// 1) fill in the three lines below  2) paste into a new script in Scriptable
// 3) add a Scriptable widget to your home screen and choose this script
const DB = "";            // same Firebase URL as config.js
const WORLD = "000";
const SITE = "";          // your game's web address, ending with /
const MY_NAME = "";       // your name in the game, so you aren't listed as a friend

const w = new ListWidget();
w.backgroundColor = Color.white();
w.url = SITE + "portal.html?world=" + WORLD;
function line(t, size, color) { const x = w.addText(t); x.font = new Font("Menlo", size); x.textColor = new Color(color || "#141414"); x.lineLimit = 2; w.addSpacer(3); }
try {
  const r = new Request(DB.replace(/\/+$/, "") + "/worlds/" + WORLD + ".json");
  const s = (await r.loadJSON()) || {};
  if (s.error) throw new Error(s.error);
  const on = Object.values(s.players || {}).filter(p => p.name && p.name !== MY_NAME && Date.now() - p.t < 20000);
  line(on.length ? "■ " + on.map(p => p.name).join(", ") + " online" : "□ portal asleep", 11, on.length ? "#1e8a5c" : "#888888");
  const chat = Object.keys(s.chat || {}).sort().map(k => s.chat[k]);
  const n = config.widgetFamily === "large" ? 6 : 2;
  chat.slice(-n).forEach(m => line(m.n + ": " + m.m, 12));
  if (!chat.length) line("no messages yet", 12);
  line("checked " + new Date().toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}), 9, "#999999");
} catch (e) { line("can't reach the portal", 12); }
w.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
Script.setWidget(w);
if (!config.runsInWidget) await w.presentMedium();
Script.complete();
