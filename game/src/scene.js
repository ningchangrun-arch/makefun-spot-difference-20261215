// Harbor Twins — procedural illustrated scenes.
//
// Every picture is drawn from code as one inline SVG (820x900 portrait, so
// two panels fill a desktop window side by side). The left panel is the
// original; the right panel is the same drawing with exactly eight small
// alterations switched on. Each alteration is declared once in LEVELS with
// the centre and radius a click must land in, and the painter below checks
// `alt(id)` while drawing that one element — so the picture and the answer
// key can never drift apart.
//
// Three scenes share one cozy harbour composition at different hours:
// dawn, market morning, and lighthouse night. Palettes, extras (market
// awning and umbrella, night stars and lighthouse beam) and the eight
// differences change per scene.

export const VIEW_W = 820;
export const VIEW_H = 900;

export const LEVELS = [
  {
    name: "Harbor Dawn",
    tagline: "First light over the pier",
    sky: ["#79c4e6", "#cdeef2", "#ffe3b3"],
    sea: ["#37a3b4", "#1d7186"],
    hill: "#5f9d7e",
    hillFar: "#8fbf9d",
    sun: "#ffd94d",
    sunAlt: "#ff9e45",
    sign: ["PIER 7", "PIER 9"],
    diffs: [
      { id: "sun-rays", x: 665, y: 140, r: 82, label: "The sun lost its rays" },
      { id: "extra-bird", x: 505, y: 238, r: 54, label: "An extra bird joined the flock" },
      { id: "lamp", x: 150, y: 238, r: 58, label: "The lighthouse lamp went out" },
      { id: "stripe", x: 150, y: 405, r: 64, label: "A lighthouse stripe changed colour" },
      { id: "window", x: 335, y: 500, r: 56, label: "A cottage window went dark" },
      { id: "sail", x: 448, y: 612, r: 76, label: "The big sail turned coral" },
      { id: "buoy", x: 745, y: 722, r: 58, label: "The buoy changed colour" },
      { id: "sign", x: 585, y: 817, r: 66, label: "The pier number changed" },
    ],
  },
  {
    name: "Market Morning",
    tagline: "Stalls open, gulls hopeful",
    sky: ["#5fb6ee", "#bdeaff", "#eafcff"],
    sea: ["#22a7b8", "#14707f"],
    hill: "#4f9a68",
    hillFar: "#82c48f",
    sun: "#ffe259",
    sunAlt: "#ffe259",
    sign: ["FISH 3", "FISH 8"],
    diffs: [
      { id: "extra-bird", x: 505, y: 238, r: 54, label: "An extra bird joined the flock" },
      { id: "pennant", x: 428, y: 540, r: 54, label: "The boat pennant vanished" },
      { id: "awning", x: 575, y: 522, r: 68, label: "The shop awning changed colour" },
      { id: "flowers", x: 714, y: 515, r: 58, label: "The window flowers disappeared" },
      { id: "umbrella", x: 412, y: 712, r: 72, label: "The pier umbrella changed colour" },
      { id: "cat", x: 265, y: 838, r: 60, label: "The pier cat wandered off" },
      { id: "apples", x: 128, y: 822, r: 64, label: "The apples turned into pears" },
      { id: "sign", x: 585, y: 817, r: 66, label: "The fish price went up" },
    ],
  },
  {
    name: "Lighthouse Night",
    tagline: "Lamps lit, tide coming in",
    sky: ["#101f42", "#27436e", "#49648c"],
    sea: ["#1d4e6e", "#123450"],
    hill: "#274b5e",
    hillFar: "#35586b",
    sun: "#f4ecd2",
    sunAlt: "#f4ecd2",
    sign: ["PIER 7", "PIER 1"],
    diffs: [
      { id: "moon", x: 665, y: 140, r: 82, label: "The moon became a crescent" },
      { id: "extra-star", x: 468, y: 118, r: 54, label: "A bright star appeared" },
      { id: "beam", x: 315, y: 240, r: 74, label: "The lighthouse beam switched off" },
      { id: "window", x: 335, y: 500, r: 56, label: "A cottage window went dark" },
      { id: "lantern", x: 408, y: 640, r: 60, label: "The boat lantern went out" },
      { id: "buoy", x: 745, y: 722, r: 58, label: "The buoy changed colour" },
      { id: "cat", x: 265, y: 838, r: 60, label: "The pier cat wandered off" },
      { id: "sign", x: 585, y: 817, r: 66, label: "The pier number changed" },
    ],
  },
];

// --- tiny SVG string helpers -------------------------------------------------

const f = (n) => Math.round(n * 10) / 10;
const rect = (x, y, w, h, fill, rx = 0, extra = "") =>
  `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${rx}" fill="${fill}" ${extra}/>`;
const circ = (x, y, r, fill, extra = "") =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${extra}/>`;
const poly = (pts, fill, extra = "") =>
  `<polygon points="${pts.map((p) => `${f(p[0])},${f(p[1])}`).join(" ")}" fill="${fill}" ${extra}/>`;
const line = (x1, y1, x2, y2, stroke, w, extra = "") =>
  `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;

function cloud(x, y, s, fill, opacity = 0.95) {
  return `<g fill="${fill}" opacity="${opacity}">
    ${ell(x, y, 62 * s, 26 * s, fill)}${ell(x - 42 * s, y + 8 * s, 40 * s, 20 * s, fill)}
    ${ell(x + 46 * s, y + 8 * s, 44 * s, 21 * s, fill)}${ell(x + 4 * s, y - 16 * s, 40 * s, 24 * s, fill)}</g>`;
}

function bird(x, y, s, stroke) {
  return `<path d="M ${f(x - 20 * s)} ${f(y)} Q ${f(x - 8 * s)} ${f(y - 13 * s)} ${f(x)} ${f(y)}
    Q ${f(x + 8 * s)} ${f(y - 13 * s)} ${f(x + 20 * s)} ${f(y)}"
    fill="none" stroke="${stroke}" stroke-width="${f(4.5 * s)}" stroke-linecap="round"/>`;
}

// Deterministic scatter (stars, wave glints) — same every render, both panels.
function scatter(seed, count, x0, x1, y0, y1) {
  let s = seed;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  return Array.from({ length: count }, () => [x0 + rnd() * (x1 - x0), y0 + rnd() * (y1 - y0), rnd()]);
}

function bunting(x1, y1, x2, y2, sag, colours) {
  const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag;
  let out = `<path d="M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}" fill="none" stroke="#5b4636" stroke-width="3"/>`;
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
    out += poly([[px - 13, py], [px + 13, py], [px, py + 30]], colours[i % colours.length]);
  }
  return out;
}

function house(x, y, w, h, wall, roof, night, litWindows) {
  const roofH = h * 0.42;
  let out = rect(x, y + roofH, w, h - roofH, wall, 4);
  out += poly([[x - 12, y + roofH + 4], [x + w / 2, y], [x + w + 12, y + roofH + 4]], roof);
  out += rect(x + w * 0.68, y + roofH * 0.18, 20, 34, "#8a6a55", 3); // chimney
  const win = (wx, wy, lit) =>
    rect(wx, wy, 34, 42, lit ? "#ffd94d" : night ? "#2c4258" : "#bfe6f2", 4) +
    line(wx + 17, wy, wx + 17, wy + 42, "#00000022", 3) +
    line(wx, wy + 21, wx + 34, wy + 21, "#00000022", 3);
  out += win(x + w * 0.14, y + roofH + 26, litWindows[0]);
  out += win(x + w * 0.62, y + roofH + 26, litWindows[1]);
  out += rect(x + w * 0.4, y + h - 58, 36, 58, "#7a4a35", 5); // door
  out += circ(x + w * 0.4 + 27, y + h - 30, 3.5, "#ffd94d");
  return out;
}

function boat(x, y, s, hull, sailFill, pennant) {
  let out = line(x, y - 150 * s, x, y + 6 * s, "#6b4a33", 7 * s); // mast
  out += poly([[x + 8 * s, y - 142 * s], [x + 8 * s, y - 18 * s], [x + 92 * s, y - 18 * s]], sailFill);
  out += poly([[x - 8 * s, y - 128 * s], [x - 8 * s, y - 18 * s], [x - 66 * s, y - 18 * s]], "#ffffff");
  if (pennant) out += poly([[x, y - 150 * s], [x + 44 * s, y - 138 * s], [x, y - 126 * s]], "#e94f4f");
  out += poly(
    [[x - 92 * s, y], [x + 104 * s, y], [x + 74 * s, y + 40 * s], [x - 58 * s, y + 40 * s]],
    hull
  );
  out += rect(x - 92 * s, y - 8 * s, 196 * s, 12 * s, "#ffffff", 5);
  return out;
}

function cat(x, y, night) {
  const fur = night ? "#3a3f4a" : "#f2a65a";
  const dark = night ? "#2b2f38" : "#d9833b";
  return `<g>
    <path d="M ${x + 30} ${y + 22} Q ${x + 62} ${y + 18} ${x + 56} ${y - 16}" fill="none"
      stroke="${dark}" stroke-width="11" stroke-linecap="round"/>
    ${ell(x, y + 12, 34, 30, fur)}${circ(x - 4, y - 26, 24, fur)}
    ${poly([[x - 24, y - 40], [x - 18, y - 62], [x - 4, y - 46]], fur)}
    ${poly([[x + 4, y - 46], [x + 16, y - 62], [x + 20, y - 38]], fur)}
    ${circ(x - 12, y - 28, 3.4, "#26303a")}${circ(x + 5, y - 28, 3.4, "#26303a")}
    ${ell(x - 20, y + 38, 15, 7, dark)}${ell(x + 16, y + 38, 15, 7, dark)}</g>`;
}

// --- the painter --------------------------------------------------------------

export function renderScene(levelIndex, side) {
  const L = LEVELS[levelIndex];
  const night = levelIndex === 2;
  const market = levelIndex === 1;
  const alt = (id) => side === "R" && L.diffs.some((d) => d.id === id);
  const uid = `${levelIndex}${side}`;
  let s = "";

  s += `<defs>
    <linearGradient id="sky${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${L.sky[0]}"/><stop offset="0.62" stop-color="${L.sky[1]}"/>
      <stop offset="1" stop-color="${L.sky[2]}"/></linearGradient>
    <linearGradient id="sea${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${L.sea[0]}"/><stop offset="1" stop-color="${L.sea[1]}"/></linearGradient>
  </defs>`;
  s += rect(0, 0, VIEW_W, VIEW_H, `url(#sky${uid})`);

  // Stars (night) — one extra bright star is a difference.
  if (night) {
    for (const [x, y, r] of scatter(77, 70, 20, 800, 24, 400)) {
      s += circ(x, y, 1.6 + r * 2.2, "#ffffff", `opacity="${0.45 + r * 0.55}"`);
    }
    if (alt("extra-star")) {
      s += `<path d="M468 92 L476 112 L497 112 L480 125 L486 146 L468 133 L450 146 L456 125 L439 112 L460 112 Z" fill="#fff3b0"/>`;
    }
  }

  // Sun with rays (dawn/market) or moon (night). Dawn difference: rays gone.
  if (night) {
    s += circ(665, 140, 66, "#f4ecd2", 'opacity="0.25"');
    s += circ(665, 140, 52, L.sun);
    s += circ(645, 122, 9, "#ddd2b4") + circ(682, 158, 7, "#ddd2b4") + circ(660, 168, 5, "#ddd2b4");
    if (alt("moon")) s += circ(638, 128, 46, L.sky[0], 'opacity="0.96"');
  } else {
    if (!alt("sun-rays")) {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        s += line(665 + Math.cos(a) * 68, 140 + Math.sin(a) * 68,
                  665 + Math.cos(a) * 88, 140 + Math.sin(a) * 88, "#ffcf4d", 8);
      }
    }
    s += circ(665, 140, 72, "#fff3b0", 'opacity="0.55"');
    s += circ(665, 140, 54, alt("sun-rays") ? L.sunAlt : L.sun);
    s += circ(648, 122, 13, "#ffffff", 'opacity="0.5"');
  }

  // Clouds and the gull flock (one extra gull is a difference).
  const cloudFill = night ? "#2c4266" : "#ffffff";
  s += cloud(255, 118, 1, cloudFill, night ? 0.8 : 0.95);
  s += cloud(470, 72, 0.62, cloudFill, night ? 0.7 : 0.9);
  s += cloud(105, 300, 0.55, cloudFill, night ? 0.55 : 0.75);
  const birdInk = night ? "#cfe0f2" : "#33566b";
  s += bird(405, 205, 1, birdInk) + bird(462, 178, 0.8, birdInk) + bird(368, 248, 0.7, birdInk);
  if (alt("extra-bird")) s += bird(505, 238, 0.95, birdInk);

  // Distant headlands.
  s += `<path d="M0 520 Q160 420 340 492 Q520 420 700 486 Q780 452 820 478 L820 580 L0 580 Z" fill="${L.hillFar}"/>`;
  s += `<path d="M0 560 Q220 478 430 540 Q640 486 820 536 L820 600 L0 600 Z" fill="${L.hill}"/>`;

  // Lighthouse beam (night; switching it off is a difference).
  if (night && !alt("beam")) {
    s += poly([[168, 228], [520, 168], [520, 300], [168, 252]], "#ffe9a8", 'opacity="0.42"');
  }

  // Lighthouse on its rocks.
  s += ell(150, 592, 118, 34, night ? "#3d4a57" : "#7d8b96");
  s += ell(96, 606, 62, 24, night ? "#333f4b" : "#6b7a85");
  const stripeAlt = alt("stripe");
  const tower = [
    [118, 272, 64, 62, "#ffffff"], [114, 334, 72, 66, "#e94f4f"],
    [110, 400, 80, 66, stripeAlt ? "#1b9aaa" : "#ffffff"],
    [106, 466, 88, 66, "#e94f4f"], [102, 532, 96, 52, "#ffffff"],
  ];
  // Dawn stripe difference: the middle white band turns teal. Draw the red
  // bands over a white tower so the band order reads clearly.
  for (const [x, y, w, h, fill] of tower) s += rect(x, y, w, h, fill, 3);
  if (stripeAlt) s += rect(110, 400, 80, 66, "#1b9aaa", 3);
  s += rect(140, 478, 22, 34, night ? "#ffd94d" : "#bfe6f2", 9); // tower window
  s += rect(104, 258, 92, 16, "#33566b", 4); // gallery
  const lampLit = !alt("lamp");
  if (lampLit && night) s += circ(150, 238, 44, "#ffeeb0", 'opacity="0.5"');
  s += rect(122, 208, 56, 52, lampLit ? "#ffd94d" : "#54626e", 6);
  s += line(141, 208, 141, 260, "#33566b", 5) + line(159, 208, 159, 260, "#33566b", 5);
  s += poly([[112, 210], [150, 168], [188, 210]], "#c93b3b");
  s += circ(150, 164, 7, "#33566b");

  // Cottages along the shore. House A left window and house C flower box
  // carry differences; the shop awning appears on market morning.
  const wallA = night ? "#8d7d74" : "#fff4e0";
  const wallB = night ? "#7d8aa0" : "#ffe9ec";
  const wallC = night ? "#93a58b" : "#e6f4df";
  s += house(292, 372, 186, 196, wallA, "#c95d4a", night, [!alt("window"), night]);
  s += house(496, 392, 168, 176, wallB, "#4a7a9e", night, [night, night]);
  s += house(672, 420, 138, 148, wallC, "#7a5aa0", night, [night, night]);

  if (market) {
    // Striped shop awning over house B's front (colour is a difference).
    const a1 = alt("awning") ? "#3a86d9" : "#e94f4f";
    for (let i = 0; i < 6; i++) {
      s += poly([[512 + i * 23, 500], [535 + i * 23, 500], [541 + i * 23, 540], [506 + i * 23, 540]],
        i % 2 ? "#ffffff" : a1);
    }
    s += rect(528, 540, 104, 28, "#8a5a3b", 4);
  }
  if (!alt("flowers")) {
    // Flower box under house C's left window (missing = difference).
    s += rect(688, 518, 52, 14, "#8a5a3b", 4);
    for (let i = 0; i < 5; i++) {
      s += circ(696 + i * 11, 512, 7, ["#ef6aa5", "#ffd94d", "#ef6aa5", "#ff8c5a", "#ef6aa5"][i]);
      s += circ(696 + i * 11, 520, 6, "#4f9a68");
    }
  }

  // Bunting from the lighthouse to the cottages.
  const bunt = night ? ["#ffd94d", "#ef6aa5", "#6fc3ef"] : ["#e94f4f", "#ffd94d", "#1b9aaa", "#ef6aa5"];
  s += bunting(196, 300, 330, 392, 44, bunt);
  if (market) s += bunting(478, 400, 640, 420, 40, bunt);

  // Sea, sun/moon glitter path and wave glints.
  s += rect(0, 566, VIEW_W, 214, `url(#sea${uid})`);
  s += ell(150, 600, 130, 16, "#ffffff", 'opacity="0.14"');
  for (const [x, y, r] of scatter(31, 46, 24, 796, 592, 756)) {
    s += line(x, y, x + 22 + r * 30, y, "#ffffff", 3.4, `opacity="${0.16 + r * 0.3}"`);
  }
  if (!night) {
    for (let i = 0; i < 7; i++) {
      s += ell(665 + (i % 2 ? 16 : -16), 596 + i * 24, 44 - i * 3, 6, "#ffe9a8", 'opacity="0.5"');
    }
  }

  // Boats. Big sail colour (dawn), pennant (market) and stern lantern
  // (night) are differences.
  const sailFill = alt("sail") ? "#ff8c69" : "#fff8ec";
  s += boat(408, 688, 1, "#c95d4a", sailFill, !alt("pennant"));
  if (alt("sail")) {
    s += line(430, 610, 486, 610, "#ffffff", 9) + line(430, 642, 496, 642, "#ffffff", 9);
  }
  if (night && !alt("lantern")) {
    s += circ(408, 640, 30, "#ffeeb0", 'opacity="0.55"');
    s += circ(408, 640, 11, "#ffd94d") + rect(400, 624, 16, 7, "#33566b", 3);
  }
  s += boat(662, 724, 0.72, "#4a7a9e", "#ffffff", true);
  s += ell(408, 742, 118, 13, "#ffffff", 'opacity="0.22"');
  s += ell(662, 762, 84, 10, "#ffffff", 'opacity="0.2"');

  // Buoy bobbing by the pier end (colour is a difference).
  const buoyMain = alt("buoy") ? "#2fae5f" : "#e94f4f";
  s += poly([[722, 748], [768, 748], [756, 700], [734, 700]], buoyMain);
  s += rect(728, 720, 34, 13, "#ffffff", 3);
  s += circ(745, 694, 9, night ? "#ffd94d" : buoyMain);
  s += ell(745, 756, 40, 8, "#ffffff", 'opacity="0.3"');

  // Wooden pier across the foreground.
  s += rect(0, 772, VIEW_W, 128, night ? "#5d4632" : "#a97a52");
  for (let i = 0; i < 9; i++) s += line(0, 786 + i * 14, VIEW_W, 786 + i * 14, "#00000026", 3);
  for (let i = 0; i < 7; i++) s += rect(36 + i * 122, 772, 14, 128, "#00000018");
  s += rect(0, 766, VIEW_W, 12, night ? "#6e543c" : "#bf8d60", 4);
  for (const px of [70, 300, 530, 760]) s += rect(px, 742, 18, 44, night ? "#4c3826" : "#8a5f3d", 5);

  // Market umbrella on the pier (colour is a difference).
  if (market) {
    const umb = alt("umbrella") ? "#8a5fc9" : "#ffd94d";
    s += line(412, 716, 412, 884, "#6b4a33", 7);
    s += `<path d="M302 742 Q412 622 522 742 Q467 708 412 742 Q357 708 302 742 Z" fill="${umb}"/>`;
    s += `<path d="M357 726 Q412 650 467 726 Q440 708 412 728 Q384 708 357 726 Z" fill="#ffffff" opacity="0.65"/>`;
    s += circ(412, 652, 8, "#6b4a33");
  } else {
    // Pier lamp post (dawn/night).
    s += line(412, 760, 412, 884, "#33566b", 8);
    if (night) s += circ(412, 742, 40, "#ffeeb0", 'opacity="0.45"');
    s += circ(412, 742, 17, night ? "#ffd94d" : "#fff3d6");
    s += poly([[390, 734], [412, 712], [434, 734]], "#33566b");
  }

  // Crates of apples (turning to pears is a market difference) and barrels.
  s += rect(58, 812, 140, 66, "#8a5a3b", 6);
  s += line(58, 834, 198, 834, "#00000030", 4) + line(58, 856, 198, 856, "#00000030", 4);
  const fruit = alt("apples") ? "#9ed36a" : "#e94f4f";
  for (let i = 0; i < 6; i++) {
    const fx = 82 + (i % 3) * 42, fy = 800 - Math.floor(i / 3) * 6;
    s += circ(fx, fy, 17, fruit) + ell(fx + 8, fy - 16, 8, 5, "#4f9a68");
  }
  s += rect(700, 806, 52, 74, "#9a6a45", 10) + rect(752, 820, 46, 60, "#8a5a3b", 10);
  s += line(700, 830, 752, 830, "#5d4632", 5) + line(752, 842, 798, 842, "#5d4632", 5);

  // The pier cat (wandering off is a difference on market/night).
  if (!alt("cat")) s += cat(265, 838, night);

  // Painted pier sign (its number/price is a difference in every scene).
  s += rect(576, 842, 12, 44, "#6b4a33");
  s += rect(512, 786, 146, 62, night ? "#33566b" : "#fff8ec", 10);
  s += rect(512, 786, 146, 62, "none", 10, `stroke="${night ? "#ffd94d" : "#c95d4a"}" stroke-width="5"`);
  s += `<text x="585" y="830" text-anchor="middle" font-family="Trebuchet MS, Verdana, sans-serif"
    font-size="36" font-weight="bold" fill="${night ? "#ffd94d" : "#33566b"}">${alt("sign") ? L.sign[1] : L.sign[0]}</text>`;

  // Foreground flowers along the pier edge.
  for (const [x, y, r] of scatter(9, 16, 16, 804, 884, 896)) {
    s += circ(x, y, 5 + r * 3, ["#ef6aa5", "#ffd94d", "#ffffff"][Math.floor(r * 3) % 3]);
  }

  return `<svg viewBox="0 0 ${VIEW_W} ${VIEW_H}" preserveAspectRatio="xMidYMid meet"
    role="img" aria-label="${L.name} ${side === "L" ? "original" : "twin"} picture">${s}</svg>`;
}
