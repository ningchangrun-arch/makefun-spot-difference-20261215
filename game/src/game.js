// Harbor Twins — game logic.
//
// Two near-identical harbour pictures sit side by side; the twin on the
// right hides eight small changes. Click either picture to mark a change:
// a bright ring appears on both panels, the big counter ticks up, and a
// toast names what changed. Wrong clicks shake the panel, cost points and
// add five seconds. Three hints per scene pulse a ring around a remaining
// change. Clear all three scenes — dawn, market morning, lighthouse
// night — for the full tour.
//
// Keyboard: H hint, R restart, 1-3 jump to a scene, arrow keys move a
// mirrored crosshair, Enter marks at the crosshair.
//
// Screenshot presets (?shot=start|play|near|win) freeze a deterministic
// state — fixed found set, fixed clock — so the entry screenshots are
// honest renders of exactly the states a player sees.

import { LEVELS, VIEW_W, VIEW_H, renderScene } from "./scene.js";
import { sound } from "./audio.js";

const $ = (id) => document.getElementById(id);
const panels = { L: $("panelL"), R: $("panelR") };

const params = new URLSearchParams(location.search);
const shot = params.get("shot");

const state = {
  level: Math.min(2, Math.max(0, (parseInt(params.get("level") || "1", 10) || 1) - 1)),
  found: new Set(),
  hints: 3,
  score: 0,
  seconds: 0,
  penalty: 0,
  playing: false,
  finished: new Set(),
  cursor: null, // {x, y} in scene coordinates, shown once arrows are used
  timerId: null,
  toastId: null,
};

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const level = () => LEVELS[state.level];

// --- layout mapping ----------------------------------------------------------
// The SVG uses preserveAspectRatio="meet", so the picture may letterbox
// inside its panel. Clicks and markers convert through the same mapping.

function imageRect(panel) {
  const r = panel.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW_W, r.height / VIEW_H);
  return {
    scale,
    ox: (r.width - VIEW_W * scale) / 2,
    oy: (r.height - VIEW_H * scale) / 2,
    rect: r,
  };
}

function toScene(panel, clientX, clientY) {
  const { scale, ox, oy, rect } = imageRect(panel);
  return { x: (clientX - rect.left - ox) / scale, y: (clientY - rect.top - oy) / scale };
}

function place(el, panel, x, y) {
  const { scale, ox, oy } = imageRect(panel);
  el.style.left = `${ox + x * scale}px`;
  el.style.top = `${oy + y * scale}px`;
}

// --- rendering ---------------------------------------------------------------

function renderPanels() {
  for (const side of ["L", "R"]) {
    const tag = panels[side].querySelector(".tag");
    panels[side].innerHTML = renderScene(state.level, side);
    panels[side].appendChild(tag);
  }
  renderMarkers();
  renderCursor();
}

function renderMarkers() {
  document.querySelectorAll(".marker").forEach((el) => el.remove());
  for (const id of state.found) {
    const d = level().diffs.find((v) => v.id === id);
    if (!d) continue;
    for (const side of ["L", "R"]) {
      const m = document.createElement("div");
      m.className = "marker";
      panels[side].appendChild(m);
      place(m, panels[side], d.x, d.y);
    }
  }
}

function renderCursor() {
  document.querySelectorAll(".crosshair").forEach((el) => el.remove());
  if (!state.cursor) return;
  for (const side of ["L", "R"]) {
    const c = document.createElement("div");
    c.className = "crosshair on";
    panels[side].appendChild(c);
    place(c, panels[side], state.cursor.x, state.cursor.y);
  }
}

function renderHud(pulse = false) {
  const total = level().diffs.length;
  const found = state.found.size;
  const remain = total - found;
  const counter = $("counter");
  counter.innerHTML =
    `${found} / ${total} FOUND · <span class="remain">${remain} REMAIN</span>`;
  if (pulse) {
    counter.classList.remove("pulse");
    void counter.offsetWidth;
    counter.classList.add("pulse");
  }
  $("time").textContent = fmtTime(state.seconds + state.penalty);
  $("time").className = state.penalty ? "penalty" : "";
  $("score").textContent = state.score;
  $("hintsLeft").textContent = state.hints;
  $("hintBtn").disabled = state.hints <= 0 || !state.playing;
  $("levelName").textContent = `Scene ${state.level + 1} · ${level().name}`;
  $("levelTag").textContent = level().tagline;
  $("dots").innerHTML = LEVELS.map((_, i) =>
    `<button class="dot ${i === state.level ? "active" : ""} ${state.finished.has(i) ? "done" : ""}"
       data-level="${i}" aria-label="Scene ${i + 1}"></button>`).join("");
  document.querySelectorAll(".dot").forEach((dot) =>
    dot.addEventListener("click", () => startLevel(Number(dot.dataset.level))));
}

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(state.toastId);
  state.toastId = setTimeout(() => el.classList.remove("show"), 2200);
}

// --- overlays ----------------------------------------------------------------

function showCard(html) {
  $("card").innerHTML = html;
  $("overlay").hidden = false;
}
function hideCard() {
  $("overlay").hidden = true;
}

function showStart() {
  state.playing = false;
  showCard(`
    <h2>Harbor <span class="twin">Twins</span></h2>
    <p class="big">Two pictures. Eight sneaky changes.</p>
    <p>The twin on the right is not quite the original on the left.
       Click either picture where something changed — a missing cat,
       a repainted sail, a pier sign that lies about its number.</p>
    <p>Wrong clicks cost 25 points and add 5 seconds. You get 3 hints per scene.</p>
    <div class="row"><button class="action" id="playBtn">Play · ${level().name}</button></div>
    <div class="keys">H hint · R restart · 1–3 scenes · arrows + Enter to mark by keyboard</div>`);
  $("playBtn").addEventListener("click", () => {
    sound.click();
    beginPlay();
  });
  renderHud();
}

function starsFor() {
  const t = state.seconds + state.penalty;
  if (t <= 120 && state.hints >= 2) return "★★★";
  if (t <= 240) return "★★☆";
  return "★☆☆";
}

function showWin() {
  state.playing = false;
  stopTimer();
  const bonus = Math.max(0, 600 - (state.seconds + state.penalty) * 2);
  state.score += bonus;
  state.finished.add(state.level);
  const last = state.level === LEVELS.length - 1;
  showCard(`
    <div class="stars">${starsFor()}</div>
    <h2>${last ? "Harbour Complete!" : "Scene Complete!"}</h2>
    <p class="big">All 8 differences found in ${fmtTime(state.seconds + state.penalty)}</p>
    <p>Time bonus +${bonus} · Score ${state.score} · Hints left ${state.hints}</p>
    <div class="row">
      ${last ? "" : `<button class="action" id="nextBtn">Next · ${LEVELS[state.level + 1].name}</button>`}
      <button class="action ${last ? "" : "ghost"}" id="againBtn">Play again</button>
    </div>`);
  if (!last) $("nextBtn").addEventListener("click", () => startLevel(state.level + 1));
  $("againBtn").addEventListener("click", () => startLevel(state.level));
  renderHud();
}

// --- flow --------------------------------------------------------------------

function stopTimer() {
  if (state.timerId) clearInterval(state.timerId);
  state.timerId = null;
}

function beginPlay() {
  hideCard();
  state.playing = true;
  stopTimer();
  state.timerId = setInterval(() => {
    state.seconds += 1;
    renderHud();
  }, 1000);
  renderHud();
}

function startLevel(index) {
  state.level = index;
  state.found = new Set();
  state.hints = 3;
  state.seconds = 0;
  state.penalty = 0;
  state.cursor = null;
  renderPanels();
  showStart();
}

// --- guessing ----------------------------------------------------------------

function guess(panel, x, y) {
  if (!state.playing) return;
  const hit = level().diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r
  );
  if (hit) {
    state.found.add(hit.id);
    state.score += 100;
    sound.found(state.found.size);
    renderMarkers();
    renderHud(true);
    toast(`Found it — ${hit.label.toLowerCase()} · +100`);
    if (state.found.size === level().diffs.length) {
      sound.win();
      setTimeout(showWin, 650);
    }
    return;
  }
  // Already-found spots are forgiven; anywhere else is a wrong click.
  const already = level().diffs.some(
    (d) => state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r
  );
  if (already) return;
  state.score = Math.max(0, state.score - 25);
  state.penalty += 5;
  sound.wrong();
  panel.classList.remove("shake");
  void panel.offsetWidth;
  panel.classList.add("shake");
  const xMark = document.createElement("div");
  xMark.className = "wrong-x";
  panel.appendChild(xMark);
  place(xMark, panel, x, y);
  setTimeout(() => xMark.remove(), 720);
  toast("Not there — −25 points, +5 seconds");
  renderHud();
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const remaining = level().diffs.filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const d = remaining[Math.floor(Math.random() * remaining.length)];
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  sound.hint();
  for (const side of ["L", "R"]) {
    const ring = document.createElement("div");
    ring.className = "hint-ring";
    panels[side].appendChild(ring);
    place(ring, panels[side], d.x, d.y);
    setTimeout(() => ring.remove(), 1700);
  }
  toast("Hint — look inside the amber ring · −50");
  renderHud();
}

// --- input -------------------------------------------------------------------

for (const side of ["L", "R"]) {
  panels[side].addEventListener("click", (ev) => {
    const p = toScene(panels[side], ev.clientX, ev.clientY);
    guess(panels[side], p.x, p.y);
  });
}

$("hintBtn").addEventListener("click", useHint);
$("restartBtn").addEventListener("click", () => {
  sound.click();
  startLevel(state.level);
});
$("soundBtn").addEventListener("click", (ev) => {
  ev.target.textContent = sound.toggle() ? "Sound off" : "Sound on";
});

window.addEventListener("resize", () => {
  renderMarkers();
  renderCursor();
});

window.addEventListener("keydown", (ev) => {
  const key = ev.key.toLowerCase();
  if (key === "h") useHint();
  else if (key === "r") startLevel(state.level);
  else if (["1", "2", "3"].includes(key)) startLevel(Number(key) - 1);
  else if (key.startsWith("arrow")) {
    ev.preventDefault();
    if (!state.cursor) state.cursor = { x: VIEW_W / 2, y: VIEW_H / 2 };
    const step = ev.shiftKey ? 60 : 24;
    if (key === "arrowleft") state.cursor.x -= step;
    if (key === "arrowright") state.cursor.x += step;
    if (key === "arrowup") state.cursor.y -= step;
    if (key === "arrowdown") state.cursor.y += step;
    state.cursor.x = Math.min(VIEW_W, Math.max(0, state.cursor.x));
    state.cursor.y = Math.min(VIEW_H, Math.max(0, state.cursor.y));
    renderCursor();
  } else if (key === "enter" && state.cursor) {
    guess(panels.L, state.cursor.x, state.cursor.y);
  }
});

// --- boot / screenshot presets ----------------------------------------------

function boot() {
  renderPanels();
  if (!shot) {
    showStart();
    return;
  }
  // Deterministic states for screenshots: same rendering path as play,
  // with a fixed found set and a frozen clock.
  const ids = level().diffs.map((d) => d.id);
  const presets = {
    start: { found: [], seconds: 0, score: 0, overlay: "start" },
    play: { found: [ids[2], ids[4], ids[7]], seconds: 83, score: 300 },
    near: { found: [ids[0], ids[1], ids[2], ids[3], ids[6], ids[7]], seconds: 167, score: 550 },
    win: { found: ids, seconds: 185, score: 800, overlay: "win" },
  };
  const preset = presets[shot] || presets.play;
  state.found = new Set(preset.found);
  state.seconds = preset.seconds;
  state.score = preset.score;
  state.hints = shot === "near" || shot === "win" ? 2 : 3;
  state.playing = !preset.overlay;
  renderMarkers();
  if (preset.overlay === "start") showStart();
  else if (preset.overlay === "win") {
    state.playing = true; // showWin flips it off and adds the time bonus
    showWin();
  } else {
    hideCard();
    renderHud();
  }
}

boot();
