// Harbor Twins — tiny WebAudio sound effects, no audio files.
// A soft harbour palette: wooden-block dings for finds, a low buzz for a
// wrong click, a rising chime for a hint, and a small fanfare on a win.
// The context is created lazily on the first user gesture so the game
// never tries to make noise before the player has touched anything.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + start;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sound = {
  get muted() {
    return muted;
  },
  toggle() {
    muted = !muted;
    if (!muted) tone(660, 0, 0.15, "triangle", 0.1);
    return muted;
  },
  // Found one: two bright notes, higher as the streak grows.
  found(foundCount) {
    const base = 620 + foundCount * 45;
    tone(base, 0, 0.22, "triangle", 0.18);
    tone(base * 1.5, 0.09, 0.3, "triangle", 0.16);
  },
  // Wrong click: short low buzz.
  wrong() {
    tone(150, 0, 0.2, "sawtooth", 0.07);
    tone(118, 0.02, 0.22, "sawtooth", 0.06);
  },
  // Hint: gentle rising chime.
  hint() {
    tone(880, 0, 0.25, "sine", 0.12);
    tone(1174, 0.12, 0.35, "sine", 0.12);
  },
  // Win: a little harbour-bell fanfare.
  win() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.45, "triangle", 0.18));
    tone(1318, 0.6, 0.7, "sine", 0.14);
  },
  click() {
    tone(520, 0, 0.08, "triangle", 0.08);
  },
};
