"use strict";
const $ = (id) => document.getElementById(id);
const body = document.body;
const params = new URLSearchParams(location.search);
const FINAL = 15;
const NIGHT = "#160a26";
const COLORS = ["#ff5a36", "#ffc914", "#1fc795", "#6f9bff", "#ff86bd"];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// Pentru probe: ?t=2026-12-31T23:59:30 pornește ceasul de la acel moment.
const testAt = Date.parse(params.get("t") || "");
const offset = Number.isNaN(testAt) ? 0 : testAt - Date.now();
const now = () => Date.now() + offset;

let demoEnd = 0;      // momentul zero al unei numărători pornite de mână
let lastKey = "";
let phase = "";

/* ---------- Ceasul ---------- */
// Miezul nopții este cel local, al dispozitivului. Pe 1 ianuarie rămâne urarea.
function state() {
  const t = now(), d = new Date(t), y = d.getFullYear();
  const isNewYearDay = d.getMonth() === 0 && d.getDate() === 1;
  const left = new Date(y + 1, 0, 1).getTime() - t;
  const year = isNewYearDay ? y : y + 1;
  if (demoEnd && left > FINAL * 1000) {
    const l = demoEnd - t;
    return { phase: l > 0 ? "final" : "party", left: l, year };
  }
  if (demoEnd) demoEnd = 0; // miezul nopții adevărat are prioritate
  if (isNewYearDay) return { phase: "party", left: 0, year };
  return { phase: left <= FINAL * 1000 ? "final" : "wait", left, year };
}

const digits = (el, n) => { el.innerHTML = [...String(n).padStart(2, "0")].map((c) => `<i>${c}</i>`).join(""); };

function tick() {
  const s = state();
  const secs = Math.ceil(s.left / 1000);
  const key = s.phase + (s.phase === "party" ? s.year : secs) + !!demoEnd;
  if (key !== lastKey) { lastKey = key; render(s, secs); }
  requestAnimationFrame(tick);
}

function render(s, secs) {
  const changed = s.phase !== phase;
  const previous = phase;
  phase = body.dataset.phase = s.phase;
  body.classList.toggle("demo", !!demoEnd);
  let field = NIGHT;

  if (phase === "wait") {
    const d = Math.floor(secs / 86400), h = Math.floor(secs / 3600) % 24, m = Math.floor(secs / 60) % 60, sec = secs % 60;
    $("nextYear").textContent = s.year;
    $("units").classList.toggle("nodays", d === 0);
    digits($("d"), d); digits($("h"), h); digits($("m"), m); digits($("s"), sec);
    $("dl").textContent = d === 1 ? "zi" : "zile";
    $("hl").textContent = h === 1 ? "oră" : "ore";
    $("ml").textContent = m === 1 ? "minut" : "minute";
    $("sl").textContent = sec === 1 ? "secundă" : "secunde";
  } else if (phase === "final") {
    field = COLORS[secs % COLORS.length];
    const big = $("big");
    big.textContent = secs;
    big.classList.remove("hit"); void big.offsetWidth; big.classList.add("hit");
    [...$("ticks").children].forEach((e, i) => e.classList.toggle("off", i >= secs));
    beep(secs <= 5 ? 880 : 587, 0.12);
  } else {
    $("wish").textContent = "La mulți ani!";
    $("year").textContent = s.year;
    if (changed) { startSky(); if (previous === "final") fanfare(); }
  }
  if (changed && phase !== "party") stopSky();
  body.style.setProperty("--field", field);
  document.querySelector("meta[name=theme-color]").content = field;
}

for (let i = 0; i < FINAL; i++) $("ticks").append(document.createElement("i"));

/* ---------- Sunet ---------- */
let audio = null, soundOn = false;
function setSound(on) {
  soundOn = on;
  if (on) {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
  }
  $("sound").textContent = on ? "Sunet pornit" : "Sunet oprit";
  $("sound").setAttribute("aria-pressed", on);
}
function beep(freq, len, delay = 0, vol = 0.25) {
  if (!soundOn || !audio) return;
  const t = audio.currentTime + delay, o = audio.createOscillator(), g = audio.createGain();
  o.type = "triangle"; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len);
  o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len);
}
function fanfare() {
  [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.5, i * 0.13));
  [523, 659, 784, 1047].forEach((f) => beep(f, 2.2, 0.6, 0.12));
}

/* ---------- Artificii ---------- */
const sky = $("sky"), ctx = sky.getContext("2d");
let sparks = [], rockets = [], skyRaf = 0, nextRocket = 0, lastFrame = 0;
const rnd = (a, b) => a + Math.random() * (b - a);

function sizeSky() {
  const r = Math.min(devicePixelRatio || 1, 2);
  sky.width = innerWidth * r; sky.height = innerHeight * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  if (phase === "party" && calm.matches) stillSky();
}
function burst(x, y) {
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const power = Math.min(innerWidth, innerHeight) * rnd(0.35, 0.6);
  for (let i = 0; i < 90; i++) {
    const a = rnd(0, Math.PI * 2), v = power * Math.sqrt(Math.random());
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rnd(1.1, 2), color });
  }
}
function drawSky(t) {
  const dt = Math.min((t - lastFrame) / 1000, 0.05); lastFrame = t;
  const w = innerWidth, h = innerHeight;
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(22,10,38,.2)"; ctx.fillRect(0, 0, w, h);
  if (t > nextRocket) {
    rockets.push({ x: rnd(0.1, 0.9) * w, y: h, top: rnd(0.12, 0.5) * h });
    nextRocket = t + rnd(280, 800);
  }
  ctx.fillStyle = "#fff1d2";
  rockets = rockets.filter((r) => {
    r.y -= h * 1.1 * dt; ctx.fillRect(r.x - 1.5, r.y, 3, 10);
    if (r.y > r.top) return true;
    burst(r.x, r.y); return false;
  });
  const drag = Math.pow(0.25, dt), size = Math.max(2.5, Math.min(w, h) / 220);
  sparks = sparks.filter((p) => (p.age += dt) < p.life);
  for (const p of sparks) {
    p.vx *= drag; p.vy = p.vy * drag + h * 0.12 * dt;
    p.x += p.vx * dt; p.y += p.vy * dt;
    ctx.globalAlpha = 1 - p.age / p.life; ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, size, size);
  }
  skyRaf = requestAnimationFrame(drawSky);
}
// Fără animație, dacă utilizatorul a cerut mișcare redusă.
function stillSky() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (let i = 0; i < 160; i++) {
    ctx.fillStyle = COLORS[i % COLORS.length];
    ctx.fillRect(rnd(0, innerWidth), rnd(0, innerHeight), 5, 5);
  }
}
function startSky() {
  stopSky(); ctx.clearRect(0, 0, innerWidth, innerHeight);
  if (calm.matches) return stillSky();
  lastFrame = performance.now(); nextRocket = 0;
  for (let i = 0; i < 3; i++) burst(rnd(0.15, 0.85) * innerWidth, rnd(0.15, 0.5) * innerHeight);
  skyRaf = requestAnimationFrame(drawSky);
}
function stopSky() { cancelAnimationFrame(skyRaf); sparks = []; rockets = []; }
addEventListener("resize", sizeSky);

/* ---------- Trimitere pe TV (Presentation API, unde browserul o are) ---------- */
let tvLink = null;
const tell = (msg) => { if (tvLink && tvLink.state === "connected") tvLink.send(msg); };

if (navigator.presentation && navigator.presentation.receiver) {
  body.classList.add("tv");
  const listen = (c) => { c.onmessage = (e) => { if (e.data === "start") { setSound(true); startDemo(); } if (e.data === "back") demoEnd = 0; }; };
  navigator.presentation.receiver.connectionList.then((list) => {
    list.connections.forEach(listen);
    list.onconnectionavailable = (e) => listen(e.connection);
  });
} else if (window.PresentationRequest) {
  const request = new PresentationRequest([location.href]);
  const show = (yes) => { $("cast").hidden = !yes; };
  request.getAvailability().then((a) => { show(a.value); a.onchange = () => show(a.value); }).catch(() => show(false));
  $("cast").onclick = () => request.start().then((c) => { tvLink = c; }).catch(() => {});
}

/* ---------- Comenzi ---------- */
function startDemo() { demoEnd = now() + FINAL * 1000; }
function start() { if (phase === "final") return; setSound(true); startDemo(); tell("start"); }
function back() { demoEnd = 0; tell("back"); }
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
}
$("start").onclick = start;
$("back").onclick = back;
$("sound").onclick = () => setSound(!soundOn);
$("full").onclick = fullscreen;
$("full").hidden = !document.fullscreenEnabled;
document.addEventListener("fullscreenchange", () => {
  $("full").textContent = document.fullscreenElement ? "Ieși din ecran complet" : "Ecran complet";
});
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key === " " && e.target.tagName !== "BUTTON") { e.preventDefault(); start(); }
  if (e.key === "f" || e.key === "F") fullscreen();
  if (e.key === "Escape") back();
});

let idleTimer;
function wake() {
  body.classList.remove("idle");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => body.classList.add("idle"), 5000);
}
["pointermove", "pointerdown", "keydown"].forEach((n) => addEventListener(n, wake));

// Ecranul nu se stinge cât timp pagina e deschisă.
let lock = null;
async function keepAwake() {
  if (!navigator.wakeLock || lock || document.hidden) return;
  try { lock = await navigator.wakeLock.request("screen"); lock.onrelease = () => { lock = null; }; } catch (_) {}
}
document.addEventListener("visibilitychange", keepAwake);
addEventListener("pointerdown", keepAwake);

sizeSky(); wake(); keepAwake(); tick();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
