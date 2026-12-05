// PocketPortal home screen widget for the free "Scriptable" iPhone app.
// 1) fill in WORLD and MY_NAME  2) paste into a script in Scriptable
// 3) add a Scriptable widget to your home screen and choose this script
const DB = "https://pocket-portal-3a60d-default-rtdb.asia-southeast1.firebasedatabase.app";
const WORLD = "000";      // the same world code you use in the game
const SITE = "https://sktkd.github.io/pocket-portal/";
const MY_NAME = "";       // your name in the game

/* ---------- tiny pixel painter (same character art as the game) ---------- */
function mk(w, h) {
  const px = new Array(w * h).fill(null);
  const r = (x, y, ww, hh, c) => { x |= 0; y |= 0; for (let j = y; j < y + (hh | 0); j++) for (let i = x; i < x + (ww | 0); i++) if (i >= 0 && j >= 0 && i < w && j < h) px[j * w + i] = c; };
  const oval = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const k = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + .4) * (ry + .4))))); r(cx - k, cy + y, k * 2 + 1, 1, c); } };
  return { c: { w, h, px }, r, oval };
}
function outline(c, col) {
  const { w, h, px } = c, op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[y * w + x], hit = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!px[y * w + x] && (op(x + 1, y) || op(x - 1, y) || op(x, y + 1) || op(x, y - 1))) hit.push(y * w + x);
  hit.forEach(i => px[i] = col); return c;
}
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),t=f<0?[30,20,60]:[255,246,214],k=Math.abs(f);
 return'#'+[16,8,0].map((b,i)=>Math.round(((n>>b)&255)*(1-k)+t[i]*k).toString(16).padStart(2,'0')).join('')};
const SKIN=['#ffe0c2','#f2c095','#c98a5e','#8c5a3c'],HAIR=['#2b1d1d','#6b3f28','#d9a24a','#b8452f','#6d4fa8','#e6e3ee'],
 CLOTH=['#e8604c','#4c7de8','#e8b62c','#9b5de5','#2fae7a','#e86aa6'],STYLES=['short','long','bun','curls'],HATS=['none','straw hat','wizard hat','leaf'];
function person(look){const face='d',f=0;const L=Object.assign({skin:0,hair:1,style:0,cloth:0,hat:0},look);
 const p=mk(34,48),r=p.r,sk=SKIN[L.skin],hc=HAIR[L.hair],c=CLOTH[L.cloth],side=face=='s',up=face=='u';
 const lift=f==1?[2,0]:f==3?[0,2]:[0,0],bob=f%2;
 /* legs + boots */
 [[side?12:11,lift[0]],[side?18:19,lift[1]]].forEach(([x,l])=>{r(x,36,5,8-l,'#4a4a72');r(x,36,2,8-l,'#65659a');r(x-(side?0:1),42-l,side?7:6,4,'#5e3829');r(x-(side?0:1),42-l,side?7:6,1,'#9a6a45')});
 const y=bob;
 if(L.style==1&&!up){r(8,12+y,18,16,shade(hc,-.2))}
 /* tunic, belt, arms */
 r(10,24+y,14,13,c);r(9,32+y,16,6,c);r(10,24+y,4,13,shade(c,.22));r(20,24+y,5,14,shade(c,-.28));r(9,37+y,16,1,shade(c,-.5));
 r(10,32+y,14,2,'#5e3829');if(!up)r(16,32+y,3,2,'#ffd35c');
 if(!up&&!side){r(14,24+y,6,2,'#fff4dc');r(16,26+y,2,2,'#fff4dc')}
 (side?[[15,lift[0]-lift[1]]]:[[6,lift[1]-lift[0]],[24,lift[0]-lift[1]]]).forEach(([x,d],i)=>{r(x,25+y+d/2,4,8,shade(c,i?-.3:.1));r(x,32+y+d/2,4,3,sk)});
 /* head */
 r(10,8+y,14,16,sk);r(8,10+y,18,12,sk);r(21,10+y,5,12,shade(sk,-.12));r(11,23+y,12,1,shade(sk,-.25));
 if(!up){const eyes=side?[20]:[12,19];eyes.forEach(x=>{r(x,15+y,3,4,'#2a1a28');r(x,15+y,1,2,'#fff')});
  (side?[18]:[9,22]).forEach(x=>r(x,19+y,3,1,'#f08f86'));r(side?21:15,21+y,side?2:4,1,'#a85252')}
 /* hair */
 const H=(x,yy,w,h,k)=>r(x,yy+y,w,h,k?shade(hc,k):hc);
 H(9,6,16,6);H(11,4,12,3);H(7,9,3,8);H(24,9,3,8,-.2);H(12,5,7,2,.3);H(10,7,3,2,.2);
 if(up){H(8,9,18,13);H(10,21,14,2,-.2);H(11,10,3,9,.15)}
 else if(side){H(7,9,8,12);H(15,9,9,3)}
 else{H(9,11,6,2);H(13,12,3,1);H(20,11,5,2,-.15)}
 if(L.style==1){H(6,11,4,17);H(24,11,4,17,-.25);if(up)H(8,18,18,12);if(side)H(6,14,7,15)}
 if(L.style==2){p.oval(side?10:17,3+y,5,4,hc);r(side?8:14,1+y,3,2,shade(hc,.3));H(12,6,10,1,-.35)}
 if(L.style==3)[[7,7],[11,3],[17,2],[23,4],[26,9],[6,13],[27,15],[7,18],[25,20]].forEach(([x,yy],i)=>{p.oval(x,yy+y,3,3,i%2?hc:shade(hc,.14));r(x-1,yy-1+y,1,1,shade(hc,.4))});
 if(L.hat==1){H(0,0,0,0);r(4,8+y,26,3,'#e8c46a');r(4,10+y,26,1,'#b8903f');r(10,2+y,14,7,'#f2d47e');r(10,7+y,14,2,c);r(11,3+y,5,2,'#fff0b0')}
 if(L.hat==2){for(let i=0;i<11;i++)r(17-i*.8-1,i+y-1,i*1.6+2,1,i%4?'#4b3b8f':'#6a58b8');r(6,9+y,22,3,'#3a2c72');r(6,9+y,22,1,'#8b78d8');r(15,5+y,3,1,'#ffe27a');r(16,4+y,1,3,'#ffe27a')}
 if(L.hat==3){r(17,1+y,1,6,'#3f6b32');p.oval(21,3+y,4,2,'#6fbf4a');r(18,2+y,5,1,'#c6ea7a')}
 return outline(p.c,'#2a1a28')}

/* ---------- widget ---------- */
const clean = c => (c || "000").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 24) || "000";
const world = clean(WORLD), mine = MY_NAME.trim().toLowerCase();
const family = config.widgetFamily || "medium";
const [W, H] = family === "small" ? [155, 155] : family === "large" ? [338, 354] : [338, 158];
const d = new DrawContext();
d.size = new Size(W, H); d.opaque = true; d.respectScreenScale = true;
const box = (x, y, w, h, c) => { d.setFillColor(new Color(c)); d.fillRect(new Rect(x, y, w, h)); };
const text = (t, x, y, w, h, size, c) => { d.setFont(new Font("Menlo", size)); d.setTextColor(new Color(c || "#141414")); d.drawTextInRect(t, new Rect(x, y, w, h)); };
function sprite(look, x, y, s) {
  const c = person(look);
  for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; ) {
    const col = c.px[j * c.w + i]; let n = 1;
    while (i + n < c.w && c.px[j * c.w + i + n] === col) n++;
    if (col) box(x + i * s, y + j * s, n * s, s, col);
    i += n;
  }
}
function bubble(x, y, w, h, right, fill) {
  box(x + 2, y, w - 4, h, "#141414"); box(x, y + 2, w, h - 4, "#141414");
  box(x + 2, y + 2, w - 4, h - 4, fill);
  const tx = right ? x + w : x - 6, ty = y + h / 2 - 3;
  box(tx, ty, 6, 8, "#141414"); box(right ? tx - 2 : tx + 2, ty + 2, 6, 4, fill);
}
box(0, 0, W, H, "#ffffff");
try {
  const req = new Request(DB + "/worlds/" + world + ".json");
  req.timeoutInterval = 15;
  const s = (await req.loadJSON()) || {};
  if (s.error) throw new Error(s.error);
  const players = Object.values(s.players || {}).filter(p => p && p.name);
  const on = players.filter(p => p.name.toLowerCase() !== mine && Date.now() - p.t < 30000);
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  box(10, 11, 7, 7, on.length ? "#2fae7a" : "#c4c4c4");
  text(on.length ? on.map(p => p.name).join(", ") + " online" : "portal asleep", 22, 8, W - 76, 14, 10);
  text(time, W - 46, 8, 44, 14, 9, "#999999");
  const lookOf = m => m.l || (players.find(p => p.name === m.n && p.look) || {}).look || {};
  const chat = Object.keys(s.chat || {}).sort().map(k => s.chat[k]).filter(m => m && m.m);
  const small = family === "small", scale = small ? 1 : 1.25, sw = 34 * scale, row = small ? 62 : 64;
  const count = family === "large" ? 5 : 2;
  chat.slice(-count).forEach((m, i) => {
    const y = 27 + i * row, me = m.n.toLowerCase() === mine;
    sprite(lookOf(m), me ? W - sw - 5 : 5, y, scale);
    const bx = me ? 10 : sw + 13, bw = W - sw - 23, bh = row - 7;
    bubble(bx, y + 1, bw, bh, me, me ? "#eaf4ff" : "#fff6dd");
    text(m.n, bx + 7, y + 5, bw - 12, 12, 9, "#777777");
    const max = small ? 34 : 76, t = m.m.length > max ? m.m.slice(0, max - 1) + "…" : m.m;
    text(t, bx + 7, y + 18, bw - 12, bh - 20, small ? 10 : 12);
  });
  if (!chat.length) {
    (on.length ? on : players).slice(0, small ? 3 : 6).forEach((p, i) => sprite(p.look || {}, 14 + i * 46, 44, 1.25));
    text("no messages in world " + world + " yet", 12, H - 28, W - 20, 20, 10, "#777777");
  }
} catch (e) {
  text("can't reach the portal", 12, H / 2 - 8, W - 20, 20, 12);
}
const w = new ListWidget();
w.backgroundImage = d.getImage();
w.url = SITE + "portal.html?world=" + world;
w.refreshAfterDate = new Date(Date.now() + 30 * 1000);   // a request only: iOS picks the real time
Script.setWidget(w);
if (!config.runsInWidget) await (family === "small" ? w.presentSmall() : family === "large" ? w.presentLarge() : w.presentMedium());
Script.complete();
