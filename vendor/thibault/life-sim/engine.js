// ===========================================================================
// LIFE SIM VISUALS: ENGINE
// Everything is drawn in code on a 320x200 canvas. No image files.
//
// STYLE RULES (every scene file follows these)
//  - Canvas is 320x200 (W x H). One pixel size everywhere: never use g.scale().
//  - Every colour comes from the palette P. Do not write hex colours in scenes.
//  - Draw with R (rect), ell (ellipse), line. Coordinates are whole pixels.
//  - Adults are 48 px tall (person()), children 38. Never draw people by hand.
//  - A scene is draw(th, t): th = region theme, t = seconds since the click, 0..dur.
//    It must be a pure function of (th, t): no stored state, no Math.random
//    (use hash(n) for fixed pseudo-random numbers).
//  - Each scene plays once: set-up, action, then a small "result" beat near the end
//    (crop grown, customer served, hand raised). Step motion with Math.floor(t * n).
//  - The choreography is identical in every region. Regions change the look only:
//    sky, backdrop, ground, trees, building materials, people (th.people, th.fisher),
//    plus one signature detail per region kept in a small table inside the scene file,
//    keyed by th.key (wa, ne, sea, na, ee, ru, cn).
//  - Indoors, wrap outfits in IN(o) so coats and outdoor hats come off.
//
// DRAW ORDER (back to front): sky, sun, clouds, backdrop, ground or sea,
// props (trees, buildings, vehicles), people, things held in hands, effects.
//
// MAIN CALLS
//  sky(th, hz)  sun(th, x, y)  clouds(th, t, [y...], speed)  backdrop(th, hz, scroll, scale)
//  ground(th, hz)  sea(th, hz, t)  tree(th.tree, x, baseY, th)  house(x, baseY, th.house, t)
//  boat(...)  plane(...)  vehicle(x, groundY, vp, t, outfit, op)  wallTex(x, y, w, h, th.house)
//  interior(th, t, op)  windowView(th, rect, trim, op)  roomFeature(kind, x, baseY, t)
//  person(x, baseY, outfit, pose)  bubble(x, y, icon, t)  star  steam  flame  text
//  addScene(key, { cat, title, dur, notes, draw })
//
// ADDING A SCENE FILE
//  - One file per group of scenes (scenes-<group>.js), loaded by index.html before app.js.
//  - Wrap the whole file in (() => { ... })(); so its names cannot clash with other files.
//  - Scene files never edit engine.js or themes.js; a new helper lives in the file that needs it.
//  - Keys look like sport_tennis or hobby_reading. cat is one of CATS.
//  - Check with:  node tools/smoke.js .        (must print 0 errors, 0 bad rects)
//                 tools/shot.sh out.png "scenes-jobs.js,scenes-<group>.js" "key:region:time,..." rows
//    The second draws the listed scenes three per row at 2x; open the PNG and look at it.
// ===========================================================================
const W = 320, H = 200;

const P = {
  black: '#1a1c2c', dark: '#333c57', slate: '#566c86', grey: '#94b0c2', white: '#f4f4f4',
  navy: '#29366f', blue: '#3b5dc9', sky: '#41a6f6', cyan: '#73eff7', lightsky: '#bfe6ff',
  teal: '#257179', turq: '#2fb5b0', darkgreen: '#1e5b46', moss: '#2f8f5b', green: '#38b764', lime: '#a7f070', olive: '#8a9a3c',
  jade: '#7fbf9f', palejade: '#a8d4c0', mist: '#d3e6dd',
  purple: '#5d275d', lilac: '#b3a1d6', palelilac: '#ddd3ee', red: '#b13e53', orange: '#ef7d57', pink: '#e98ac0',
  yellow: '#ffcd75', gold: '#d9a23a', wheat: '#ead27a', cream: '#fff1d6', dusk: '#f7b98a',
  darkwood: '#5c3b22', wood: '#9a6a3a', laterite: '#b5553c', clay: '#cf7a4e', sand: '#e8c8a0',
  skinD: '#7a4841', skinM: '#c28569', skinT: '#e3b089', skinL: '#f2c0a2',
};

let g;
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const hash = n => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const wrap = (x, p) => ((x % p) + p) % p;

function ell(cx, cy, rx, ry, c) {
  for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy * dy) / (ry * ry + 0.01))); if (w > 0) R(cx - w, cy + dy, w * 2, 1, c); }
}
function line(x0, y0, x1, y1, c) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy;
  for (;;) {
    R(x0, y0, 1, 1, c);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) { e += dy; x0 += sx; }
    if (e2 <= dx) { e += dx; y0 += sy; }
  }
}

// --- layer 1: background ----------------------------------------------------
function dither(y, c) {
  for (let x = 0; x < W; x += 2) { R(x, y, 1, 1, c); R(x + 1, y + 1, 1, 1, c); }
  for (let x = 0; x < W; x += 4) R(x, y + 3, 1, 1, c);
}
function sky(th, hz, y0 = 0) {
  const s = hz - y0, h1 = y0 + Math.round(s * 0.38), h2 = y0 + Math.round(s * 0.72);
  R(0, y0, W, h1 - y0, th.sky[0]); R(0, h1, W, h2 - h1, th.sky[1]); R(0, h2, W, hz - h2, th.sky[2]);
  dither(h1, th.sky[0]); dither(h2, th.sky[1]);
}
function sun(th, x, y, r = 10) { ell(x, y, r, r, th.sun); }
function cloud(x, y, c) { R(x + 10, y - 5, 16, 5, c); R(x + 4, y, 36, 6, c); R(x, y + 5, 48, 4, c); R(x + 24, y - 2, 14, 3, c); }
function clouds(th, t, ys, speed) {
  ys.forEach((y, i) => cloud(wrap(hash(i + 20) * 420 - t * speed * (1 + i * 0.4), W + 90) - 60, y, th.cloud));
}

// k scales the backdrop (0.5 for the view through a window)
function backdrop(th, hz, off = 0, k = 1) {
  const S = v => Math.round(v * k), per = S(440);
  const X = px => wrap(S(px) - off, per) - S(50);
  const b = th.backdrop;
  if (b === 'mountains') {
    [[30, 60, 110], [124, 84, 150], [218, 54, 100], [296, 74, 130], [392, 60, 110]].forEach(([px, h0, w0]) => {
      const cx = X(px), h = S(h0), w = S(w0);
      for (let i = 0; i < h; i++) {
        const wi = Math.max(1, Math.round(w * i / h)), snow = i < h * 0.3 + (wi % 5 < 2 ? 2 : 0);
        R(cx - wi / 2, hz - h + i, wi, 1, snow ? P.white : th.far);
        if (!snow) R(cx, hz - h + i, wi / 2, 1, th.farDark);
      }
    });
  } else if (b === 'karst') {
    [[20, 30, 56], [62, 20, 36], [140, 36, 74], [186, 22, 44], [248, 30, 54], [304, 24, 66], [356, 26, 40], [410, 22, 50]].forEach(([px, w0, h0]) => {
      const cx = X(px), w = S(w0), h = S(h0);
      for (let i = 0; i < h; i++) {
        const curve = [0.38, 0.27, 0.19, 0.13, 0.09, 0.06, 0.03, 0.02][Math.floor(i / Math.max(1, S(2)))] || 0;
        const inset = Math.round(w * curve);
        R(cx + inset, hz - h + i, w - inset * 2, 1, i < S(10) ? th.far2 : th.far);
      }
      R(cx + Math.round(w * 0.62), hz - h + S(14), Math.max(1, S(3)), h - S(14), th.farDark);
      R(cx + Math.round(w * 0.2), hz - h + S(20), Math.max(1, S(2)), h - S(20), th.farDark);
    });
  } else if (b === 'skyline') {
    [[0, 22, 40], [26, 16, 62], [46, 24, 34], [74, 14, 80], [92, 26, 50], [124, 18, 30], [146, 20, 68], [170, 28, 42], [204, 14, 88],
     [222, 24, 54], [250, 18, 36], [272, 22, 72], [298, 26, 46], [330, 16, 58], [350, 24, 38], [378, 18, 64], [400, 30, 44]].forEach(([px, w0, h0], n) => {
      const x = X(px), w = S(w0), h = S(h0);
      R(x, hz - h, w, h, n % 2 ? th.far : th.farDark);
      if (n % 4 === 3) R(x + w / 2, hz - h - S(8), 1, S(8), th.farDark);
      for (let wy = 3; wy < h - 3; wy += Math.max(3, S(6))) for (let wx = 2; wx < w - 2; wx += Math.max(3, S(4)))
        if (hash(n * 31 + wx * 7 + wy) > 0.55) R(x + wx, hz - h + wy, Math.max(1, S(2)), Math.max(1, S(2)), P.yellow);
    });
  } else if (b === 'hills') {
    [[40, 80, 26, 0], [170, 110, 38, 1], [300, 80, 22, 0], [410, 90, 32, 1]].forEach(([px, rx, ry, alt]) => ell(X(px), hz, S(rx), S(ry), alt ? th.far2 : th.far));
    [[90, 70, 14], [250, 80, 16]].forEach(([px, rx, ry]) => ell(X(px), hz, S(rx), S(ry), th.farDark));
    const cx = X(214), cy = hz - S(34);
    R(cx, cy - S(18), S(8), S(18), P.white);
    for (let i = 0; i < S(10); i++) R(cx + S(4) - i / 2, cy - S(28) + i, i, 1, P.laterite);
    R(cx + S(8), cy - S(10), S(14), S(10), P.white); R(cx + S(8), cy - S(13), S(14), S(3), P.laterite);
  } else if (b === 'forest') {
    R(0, hz - S(6), W, S(6), th.farDark);
    for (let i = 0; i < 44; i++) {
      const x = X(i * 10), h = S(20 + hash(i) * 22), hw = S(7);
      for (let r = 0; r < h; r++) { const w = Math.max(1, Math.round(hw * r / h)); R(x - w, hz - S(4) - h + r, w * 2, 1, r < h * 0.28 ? P.white : i % 2 ? th.far : th.farDark); }
    }
  } else if (b === 'mist') {
    const peak = (px, h0, w0, c) => { const cx = X(px), h = S(h0), w = S(w0); for (let i = 0; i < h; i++) { const wi = Math.max(1, Math.round(w * Math.pow(i / h, 0.55))); R(cx - wi / 2, hz - h + i, wi, 1, c); } };
    [[20, 70, 40], [90, 92, 46], [176, 64, 40], [250, 100, 50], [330, 76, 42], [400, 88, 44]].forEach(p => peak(...p, th.far2));
    R(0, hz - S(26), W, S(5), th.sky[1]);
    [[54, 46, 44], [140, 58, 50], [214, 40, 44], [292, 54, 52], [370, 44, 40]].forEach(p => peak(...p, th.far));
    R(0, hz - S(8), W, S(3), th.sky[2]);
  } else {
    R(0, hz - S(6), W, S(6), th.far);
    [14, 46, 62, 118, 150, 204, 222, 262, 300, 352, 384, 420].forEach(px => {
      const x = X(px), h = S(20);
      R(x, hz - S(6) - h, Math.max(1, S(2)), h, th.farDark);
      R(x - S(7), hz - S(6) - h, S(16), Math.max(1, S(2)), th.farDark); R(x - S(5), hz - S(8) - h, S(12), Math.max(1, S(2)), th.farDark);
      R(x - S(9), hz - S(4) - h, S(4), Math.max(1, S(2)), th.farDark); R(x + S(7), hz - S(4) - h, S(4), Math.max(1, S(2)), th.farDark);
    });
  }
}
function ground(th, hz) {
  R(0, hz, W, H - hz, th.ground);
  for (let i = 0; i < 80; i++) {
    const x = hash(i) * W, y = hz + 4 + hash(i + 7) * (H - hz - 6);
    R(x, y, 3, 1, th.groundDark); if (i % 3 === 0) R(x + 1, y - 1, 1, 1, th.groundDark);
  }
}
function sea(th, hz, t) {
  R(0, hz, W, H - hz, th.sea[0]);
  R(0, hz + 50, W, H - hz - 50, th.sea[1]); dither(hz + 47, th.sea[1]);
  const step = Math.floor(t * 4);
  for (let i = 0; i < 50; i++) {
    const y = hz + 4 + hash(i) * (H - hz - 8);
    R(wrap(hash(i + 50) * W + step * (i % 2 ? 1 : -1), W), y, 6 + (i % 6), 1, th.sea[2]);
  }
  if (th.ice) for (let i = 0; i < 7; i++) {
    const x = wrap(hash(i + 80) * 400 - t * 3, 400) - 40, y = hz + 8 + hash(i + 90) * (H - hz - 20), w = 18 + hash(i + 3) * 26;
    R(x, y, w, 4, P.white); R(x + 3, y - 1, w - 8, 1, P.white); R(x + 2, y + 4, w - 4, 1, P.lightsky);
  }
}

// --- layer 2: props ---------------------------------------------------------
function tree(type, x, by, th) {
  const f = th.fol, d = th.folDark;
  if (type === 'palm') {
    for (let i = 0; i < 56; i++) R(x + Math.round(Math.sin(i / 20) * 5), by - 1 - i, 4, 1, i % 5 === 0 ? P.darkwood : P.wood);
    const tx = x + 3, ty = by - 58;
    [[-1, -0.25], [1, -0.25], [-1, 0.2], [1, 0.2], [-0.6, -0.7], [0.6, -0.7]].forEach(([dx, dy], n) => {
      for (let i = 0; i < 24; i++) R(tx + dx * i, ty + dy * i + i * i * 0.03, 3, 2, (i + n) % 3 ? f : d);
    });
    R(tx - 2, ty + 1, 3, 3, P.darkwood); R(tx + 2, ty + 2, 3, 3, P.darkwood);
  } else if (type === 'pine') {
    R(x - 2, by - 8, 4, 8, P.darkwood);
    for (let k = 0; k < 4; k++) {
      const top = by - 66 + k * 13, hw = 8 + k * 5;
      for (let i = 0; i < 17; i++) { const w = 2 + Math.round(hw * i / 16); R(x - w, top + i, w * 2, 1, i > 13 ? d : f); if (i > 13) R(x - w + 2, top + i, 3, 1, f); }
    }
  } else if (type === 'birch') {
    R(x - 2, by - 60, 4, 60, P.white); R(x + 1, by - 60, 1, 60, P.grey);
    for (let j = 0; j < 7; j++) R(x - 2 + (j % 2) * 2, by - 6 - j * 8, 2, 1, P.black);
    line(x, by - 40, x - 12, by - 54, P.grey); line(x, by - 46, x + 12, by - 60, P.grey);
    ell(x - 11, by - 58, 11, 7, d); ell(x + 10, by - 64, 12, 8, d); ell(x, by - 72, 10, 8, d);
    ell(x - 11, by - 60, 9, 5, f); ell(x + 10, by - 66, 10, 6, f); ell(x, by - 74, 8, 6, f);
  } else if (type === 'poplar') {
    R(x - 1, by - 10, 3, 10, P.darkwood);
    ell(x, by - 40, 9, 32, f);
    for (let dy = -28; dy <= 30; dy++) { const w = Math.round(9 * Math.sqrt(1 - (dy * dy) / 1024)); if (w > 2) R(x + 1, by - 40 + dy, w - 1, 1, d); }
  } else if (type === 'willow') {
    R(x - 3, by - 36, 6, 36, P.darkwood); R(x + 1, by - 36, 2, 36, P.wood);
    ell(x, by - 46, 26, 12, f);
    for (let i = 0; i < 13; i++) R(x - 25 + i * 4, by - 46, 2, 14 + hash(i + x) * 22, i % 2 ? f : d);
  } else {
    R(x - 2, by - 24, 5, 24, P.darkwood); R(x + 1, by - 24, 2, 24, P.wood);
    ell(x, by - 42, 23, 19, f); ell(x + 7, by - 37, 14, 12, d); ell(x - 8, by - 49, 7, 4, th.sky[1] === P.dusk ? P.lime : f);
    R(x - 14, by - 40, 4, 2, d); R(x - 4, by - 30, 5, 2, d);
  }
}

function house(x, by, hp, t) {
  const ww = 124, wh = 54;
  let base = by;
  if (hp.stilts) {
    base = by - 20;
    [6, 42, 80, 114].forEach(p => R(x + p, base, 4, 20, P.darkwood));
    R(x + 50, base, 2, 20, P.sand); R(x + 68, base, 2, 20, P.sand);
    for (let k = 0; k < 5; k++) R(x + 50, base + 2 + k * 4, 20, 1, P.sand);
  }
  const top = base - wh;
  if (hp.chimney) {
    R(x + 88, top - 38, 11, 30, hp.chimney); R(x + 86, top - 40, 15, 3, P.dark);
    const f = Math.floor(t * 3) % 8;
    for (let k = 0; k < 3; k++) ell(x + 94 + k * 4, top - 48 - k * 9 - f, 4 + k, 3 + k, P.grey);
  }
  R(x, top, ww, wh, hp.wall);
  if (hp.tex === 'plank-v') for (let i = 5; i < ww; i += 6) R(x + i, top, 1, wh, hp.wallAlt);
  if (hp.tex === 'plank-h') for (let j = 4; j < wh; j += 5) R(x, top + j, ww, 1, hp.wallAlt);
  if (hp.tex === 'log') for (let j = 0; j < wh; j += 7) { R(x, top + j + 5, ww, 2, hp.wallAlt); R(x - 3, top + j, 4, 5, hp.wall); R(x + ww - 1, top + j, 4, 5, hp.wall); R(x - 3, top + j + 1, 2, 3, hp.wallAlt); R(x + ww + 1, top + j + 1, 2, 3, hp.wallAlt); }
  if (hp.tex === 'brick') for (let j = 0; j < wh; j += 5) { R(x, top + j + 4, ww, 1, hp.wallAlt); for (let i = (j % 10 ? 4 : 9); i < ww; i += 10) R(x + i, top + j, 1, 4, hp.wallAlt); }
  if (hp.band) R(x, base - 12, ww, 12, hp.band);
  if (hp.stilts) R(x - 4, base - 2, ww + 8, 3, P.darkwood);
  const rc = hp.roofCol, ra = hp.roofAlt, mid = x + ww / 2;
  if (hp.roof === 'tin') {
    R(x - 8, top - 11, ww + 16, 12, rc);
    for (let i = 0; i < ww + 16; i += 4) R(x - 8 + i, top - 11, 1, 12, ra);
    R(x - 8, top + 1, ww + 16, 2, P.dark);
  } else if (hp.roof === 'gable') {
    for (let i = 0; i < 36; i++) { const w = 12 + Math.round(i * (ww + 8) / 35); R(mid - w / 2, top - 36 + i, w, 1, i % 5 === 4 ? ra : rc); }
    R(x - 11, top, ww + 22, 3, ra);
  } else if (hp.roof === 'thatch') {
    for (let i = 0; i < 44; i++) { const w = 8 + Math.round(i * (ww + 22) / 43); R(mid - w / 2, top - 42 + i, w, 1, i % 3 === 2 ? ra : rc); }
    for (let i = 0; i < ww + 30; i += 4) R(x - 15 + i, top + 2, 2, 3, rc);
  } else if (hp.roof === 'curved') {
    for (let i = 0; i < 26; i++) { const w = 56 + Math.round(Math.pow(i / 25, 1.7) * (ww - 26)); R(mid - w / 2, top - 24 + i, w, 1, rc); }
    for (let i = -70; i <= 70; i += 6) R(mid + i, top - 22 + Math.round(Math.abs(i) / 9), 1, 24 - Math.round(Math.abs(i) / 9), ra);
    R(mid - 30, top - 27, 60, 4, ra); R(mid - 34, top - 29, 5, 4, ra); R(mid + 29, top - 29, 5, 4, ra);
    R(x - 18, top, ww + 36, 3, rc);
    [[-1, x - 18], [1, x + ww + 14]].forEach(([s, ex]) => { R(ex, top - 3, 4, 3, rc); R(ex + s * 3, top - 6, 4, 3, rc); R(ex + s * 6, top - 8, 3, 2, rc); });
  } else {
    for (let i = 0; i < 28; i++) { const w = ww - 34 + Math.round(i * 50 / 27); R(mid - w / 2, top - 28 + i, w, 1, i % 4 === 3 ? ra : rc); }
    R(x - 9, top, ww + 18, 3, P.white);
  }
  const dx = x + 52;
  if (hp.porch) { R(dx - 16, base - 44, 56, 5, hp.roofCol); R(dx - 14, base - 39, 3, 39, P.white); R(dx + 35, base - 39, 3, 39, P.white); R(dx - 16, base - 3, 56, 3, P.grey); }
  R(dx - 2, base - 36, 24, 36, hp.frame); R(dx, base - 34, 20, 34, hp.door);
  R(dx + 3, base - 30, 14, 10, hp.frame === hp.door ? P.dark : hp.door); R(dx + 3, base - 30, 14, 1, P.black);
  R(dx + 15, base - 17, 2, 3, P.yellow);
  [12, 88].forEach(wx => {
    const X0 = x + wx, Y0 = top + 14;
    R(X0 - 2, Y0 - 2, 26, 24, hp.frame); R(X0, Y0, 22, 20, hp.glass);
    R(X0 + 10, Y0, 2, 20, hp.frame); R(X0, Y0 + 9, 22, 2, hp.frame);
    if (hp.glass === P.navy || hp.glass === P.sky) R(X0 + 2, Y0 + 2, 3, 5, P.lightsky);
    if (hp.shutter) { R(X0 - 9, Y0 - 2, 7, 24, hp.shutter); R(X0 + 24, Y0 - 2, 7, 24, hp.shutter); for (let j = 2; j < 22; j += 4) { R(X0 - 8, Y0 + j, 5, 1, P.dark); R(X0 + 25, Y0 + j, 5, 1, P.dark); } }
    if (hp.carved) { R(X0 - 5, Y0 - 6, 32, 4, hp.frame); R(X0 + 5, Y0 - 10, 12, 4, hp.frame); R(X0 + 9, Y0 - 12, 4, 2, P.white); for (let i = 0; i < 30; i += 4) R(X0 - 4 + i, Y0 - 5, 2, 2, P.white); R(X0 - 5, Y0 + 22, 32, 4, hp.frame); for (let i = 0; i < 30; i += 4) R(X0 - 4 + i, Y0 + 23, 2, 2, P.white); }
    if (hp.flowerbox) { R(X0 - 3, Y0 + 22, 28, 5, P.wood); for (let i = 0; i < 9; i++) { R(X0 - 2 + i * 3, Y0 + 18 + (i % 2), 2, 4, P.green); R(X0 - 2 + i * 3, Y0 + 17 + (i % 2), 2, 2, [P.red, P.pink, P.yellow][i % 3]); } }
  });
  if (hp.lanterns) [dx - 12, dx + 26].forEach(lx => { R(lx + 2, base - 44, 1, 6, P.dark); ell(lx + 3, base - 32, 4, 6, P.red); R(lx, base - 38, 7, 2, P.gold); R(lx, base - 27, 7, 2, P.gold); R(lx + 2, base - 25, 2, 5, P.gold); });
}

// Draws the boat in three steps so the fisher sits behind the gunwale.
function boat(cx, wy, bp, t, th, drawCrew) {
  const L = bp.len, hh = bp.hh, x0 = Math.round(cx - L / 2), top = wy - hh + 4;
  const flap = Math.floor(t * 4) % 2;
  if (bp.reeds) for (let i = 0; i < 14; i++) { const rx = 8 + i * 5 + (i % 3) * 3, rh = 26 + hash(i) * 22; R(rx, wy + 6 - rh, 2, rh, i % 2 ? P.moss : P.olive); R(rx - 1, wy + 2 - rh, 4, 7, P.darkwood); }
  if (bp.mast) { R(x0 + 76, top - 66, 3, 66, P.dark); R(x0 + 74, top - 69, 7, 3, P.yellow); line(x0 + 77, top - 58, x0 + 30, top - 34, P.dark); line(x0 + 77, top - 58, x0 + 150, top - 6, P.slate); }
  if (bp.cabin) {
    const c = x0 + bp.cabin.x;
    R(c, top - 34, 52, 34, P.white); R(c - 3, top - 38, 58, 4, bp.cabin.roof);
    [6, 28].forEach(wx => { R(c + wx, top - 28, 16, 12, P.sky); R(c + wx, top - 28, 16, 2, P.lightsky); });
    R(c, top - 12, 52, 2, P.grey); R(c + 40, top - 46, 6, 8, P.dark);
  }
  if (bp.windshield) { for (let i = 0; i < 14; i++) R(x0 + 92 + i, top - 14 + i, 3, 14 - i, P.sky); R(x0 + 90, top - 15, 4, 15, P.slate); R(x0 + 84, top - 2, 26, 2, P.dark); }
  if (bp.canopy === 'flat') { R(x0 + 44, top - 34, 2, 34, P.darkwood); R(x0 + 104, top - 34, 2, 34, P.darkwood); R(x0 + 38, top - 38, 74, 5, bp.canopyCol); R(x0 + 38, top - 33, 74, 1, P.darkgreen); for (let i = 0; i < 74; i += 6) R(x0 + 38 + i, top - 32, 3, 2, bp.canopyCol); }
  if (bp.canopy === 'arch') for (let i = 0; i < 64; i++) { const h = Math.round(Math.sqrt(1 - Math.pow((i - 32) / 32, 2)) * 30); R(x0 + 30 + i, top - h, 1, h, i % 5 === 0 ? bp.canopyAlt : bp.canopyCol); if (h > 6 && i % 5) R(x0 + 30 + i, top - h + 6 + (i % 2) * 5, 1, 1, bp.canopyAlt); }
  if (bp.canopy === 'arch') { R(x0 + 34, top - 12, 56, 12, P.black); }
  if (bp.lantern) { R(x0 + 100, top - 34, 1, 8, P.dark); ell(x0 + 100, top - 21, 4, 5, P.red); R(x0 + 97, top - 27, 7, 2, P.gold); R(x0 + 97, top - 16, 7, 2, P.gold); }
  if (bp.flag) { R(x0 + 34, top - 46, 2, 46, P.darkwood); R(x0 + 36, top - 46 + flap, 12, 8, bp.flag); R(x0 + 48, top - 44 + flap, 6, 4, P.white); }
  if (bp.motor === 'longtail') { R(x0 + 6, top - 12, 16, 12, P.slate); R(x0 + 8, top - 16, 6, 4, P.dark); line(x0 + 10, top - 6, x0 - 44, wy + 5, P.dark); line(x0 + 10, top - 5, x0 - 44, wy + 6, P.dark); }
  if (bp.motor === 'outboard') { R(x0 - 8, top - 12, 12, 16, P.dark); R(x0 - 8, top - 12, 12, 3, P.slate); R(x0 - 5, top + 4, 4, hh, P.slate); }
  const seat = { x: x0 + bp.seat, y: top };
  drawCrew(seat);
  for (let r = 0; r < hh; r++) {
    const k = r / (hh - 1), insL = Math.round(bp.sternIn * Math.pow(k, bp.pow)), insR = Math.round(bp.bowIn * Math.pow(k, bp.pow));
    const col = bp.bands.find(b => k <= b[0])[1];
    R(x0 + insL, top + r, L - insL - insR, 1, col);
  }
  R(x0, top, L, 1, P.black === bp.bands[0][1] ? P.dark : bp.bands[0][1]);
  if (bp.dots) for (let i = 0; i < 14; i++) { R(x0 + 14 + i * 13, top + 1, 6, 2, P.white); R(x0 + 16 + i * 13, top + 6, 3, 3, P.yellow); }
  if (bp.prow === 'both') { for (let i = 0; i < 9; i++) { R(x0 + L - 5 + i, top - 1 - i, 6, 3, bp.prowCol); R(x0 - 1 - i, top - 1 - i, 6, 3, bp.prowCol); } }
  if (bp.prow === 'right') for (let i = 0; i < 7; i++) R(x0 + L - 8 + i, top - 1 - i, 9, 3, bp.prowCol);
  if (bp.prow === 'tall') for (let i = 0; i < 26; i++) R(x0 + L - 8 + Math.round(i * 0.8), top - 1 - i, 6, 3, bp.prowCol);
  if (bp.ribbons) { const rx = x0 + L + 4, ry = top - 20; R(rx, ry, 2, 12 + flap, P.white); R(rx + 2, ry - 2, 2, 15, P.red); R(rx + 4, ry - 3, 2, 13 + flap, P.yellow); R(rx + 6, ry - 5, 2, 15, P.pink); R(rx - 2, ry + 1, 2, 10, P.green); }
  if (bp.buoys) [118, 130, 142].forEach(bx => { ell(x0 + bx, top - 4, 4, 4, P.orange); R(x0 + bx - 1, top - 9, 2, 2, P.dark); });
  if (bp.oars) { line(x0 + 40, top - 10, x0 + 16, wy + 8, P.sand); line(x0 + 41, top - 10, x0 + 17, wy + 8, P.sand); R(x0 + 12, wy + 6, 7, 4, P.sand); }
  for (let i = 0; i < L; i += 14) R(x0 + i + (flap ? 3 : 0), wy + 3, 8, 1, P.white);
  return seat;
}

function plane(ox, oy, lv) {
  const X = (x, y, w, h, c) => R(ox + x, oy + y, w, h, c);
  X(0, 26, 30, 4, P.slate);
  for (let i = 0; i < 34; i++) X(Math.round(i * 14 / 33), -12 + i, 20 + Math.round(i * 10 / 33), 1, lv.tail);
  const lx = ox + 15, ly = oy + 2, c = lv.logoCol;
  if (lv.logo === 'sun') { ell(lx, ly, 4, 4, c); R(lx - 7, ly, 14, 1, c); R(lx, ly - 7, 1, 14, c); }
  else if (lv.logo === 'cross') { R(lx - 2, ly - 6, 3, 13, c); R(lx - 6, ly - 2, 12, 3, c); }
  else if (lv.logo === 'diamond') { for (let i = -6; i <= 6; i++) R(lx - (6 - Math.abs(i)), ly + i, (6 - Math.abs(i)) * 2 + 1, 1, c); R(lx - 1, ly - 1, 3, 3, lv.tail); }
  else if (lv.logo === 'star') { R(lx - 1, ly - 6, 3, 12, c); R(lx - 6, ly - 2, 13, 3, c); R(lx - 4, ly - 4, 9, 7, c); R(lx - 4, ly + 3, 3, 3, c); R(lx + 2, ly + 3, 3, 3, c); }
  else if (lv.logo === 'bars') { R(lx - 6, ly - 5, 12, 2, c); R(lx - 6, ly - 1, 12, 2, c); R(lx - 6, ly + 3, 12, 2, c); }
  else if (lv.logo === 'ring') { ell(lx, ly, 6, 6, c); ell(lx, ly, 3, 3, lv.tail); }
  else { ell(lx - 4, ly + 3, 2, 2, c); ell(lx + 4, ly + 3, 2, 2, c); ell(lx, ly - 4, 2, 2, c); }
  X(18, 22, 170, 28, P.white); X(6, 22, 12, 20, P.white); X(0, 22, 6, 12, P.white);
  X(188, 24, 8, 24, P.white); X(196, 28, 6, 16, P.white); X(202, 32, 3, 8, P.white);
  X(18, 46, 170, 4, P.grey); X(188, 44, 8, 4, P.grey); X(6, 40, 12, 2, P.grey);
  X(4, 36, 197, 4, lv.stripe); X(6, 41, 190, 1, lv.tail);
  X(188, 26, 11, 7, P.navy); X(190, 27, 4, 2, P.sky);
  X(170, 25, 1, 11, P.grey); X(178, 25, 1, 11, P.grey); X(170, 25, 9, 1, P.grey);
  for (let i = 0; i < 16; i++) { X(34 + i * 8, 27, 4, 6, P.navy); X(34 + i * 8, 27, 4, 1, P.sky); }
  for (let i = 0; i < 20; i++) X(96 - i * 3, 44 + i, 46 - i, 1, i < 2 ? P.grey : P.slate);
  X(94, 54, 28, 12, P.dark); X(118, 56, 5, 8, P.grey); X(94, 54, 28, 2, lv.stripe); X(100, 50, 8, 4, P.slate);
}

function roomFeature(kind, fx, fb, t) {
  const f = Math.floor(t * 6) % 2, f3 = Math.floor(t * 4) % 3;
  const flame = (x, y) => { R(x - 4, y - 4 - f, 8, 5 + f, P.orange); R(x - 2, y - 6 - f3, 4, 5, P.yellow); R(x - 1, y - 2, 2, 2, P.white); };
  if (kind === 'fan') {
    R(fx - 11, fb - 3, 22, 3, P.dark); R(fx - 1, fb - 50, 3, 47, P.slate);
    ell(fx, fb - 60, 17, 17, P.slate); ell(fx, fb - 60, 15, 15, P.lightsky);
    if (f) { R(fx - 13, fb - 62, 26, 4, P.grey); } else { R(fx - 2, fb - 73, 4, 26, P.grey); }
    line(fx - 9, fb - 69, fx + 9, fb - 51, P.grey); line(fx + 9, fb - 69, fx - 9, fb - 51, P.grey);
    ell(fx, fb - 60, 3, 3, P.dark);
  } else if (kind === 'woodstove') {
    R(fx - 5, 0, 10, fb - 50, P.dark); R(fx - 5, 0, 2, fb - 50, P.slate);
    R(fx - 22, fb - 52, 44, 4, P.dark); R(fx - 20, fb - 48, 40, 42, P.black);
    R(fx - 18, fb - 6, 4, 6, P.black); R(fx + 14, fb - 6, 4, 6, P.black);
    R(fx - 13, fb - 40, 26, 22, P.dark); R(fx - 11, fb - 38, 22, 18, P.laterite); flame(fx, fb - 21);
    R(fx - 13, fb - 14, 26, 3, P.dark); R(fx + 8, fb - 60, 10, 8, P.slate); R(fx + 17, fb - 58, 4, 2, P.slate); R(fx + 11, fb - 63, 4, 3, P.slate);
  } else if (kind === 'plant') {
    for (let a = 40; a <= 140; a += 20) for (let i = 0; i < 34; i++) {
      const r = a * Math.PI / 180;
      R(fx + Math.cos(r) * i, fb - 18 - Math.sin(r) * i + i * i * 0.012, 4, 3, i % 4 ? P.green : P.darkgreen);
    }
    R(fx - 12, fb - 20, 24, 4, P.clay); R(fx - 10, fb - 16, 20, 16, P.laterite); R(fx - 10, fb - 16, 3, 16, P.clay);
  } else if (kind === 'tv') {
    R(fx - 28, fb - 18, 56, 18, P.darkwood); R(fx - 28, fb - 18, 56, 2, P.wood); R(fx - 10, fb - 12, 20, 8, P.wood);
    R(fx - 3, fb - 22, 6, 4, P.dark); R(fx - 26, fb - 58, 52, 36, P.black);
    R(fx - 24, fb - 56, 48, 32, P.moss); R(fx - 24, fb - 42, 48, 1, P.white); R(fx, fb - 56, 1, 32, P.white); ell(fx, fb - 41, 5, 5, P.green);
    const bx = fx - 18 + (Math.floor(t * 8) % 36); R(bx, fb - 44 + (Math.floor(t * 8) % 5), 2, 2, P.white);
    R(fx - 14, fb - 36, 2, 4, P.red); R(fx + 10, fb - 48, 2, 4, P.sky);
  } else if (kind === 'tilestove') {
    R(fx - 24, fb - 104, 48, 104, P.white);
    for (let j = 0; j < 104; j += 13) R(fx - 24, fb - 104 + j, 48, 1, P.jade);
    for (let i = 0; i <= 48; i += 12) R(fx - 24 + i, fb - 104, 1, 104, P.jade);
    for (let j = 6; j < 78; j += 13) for (let i = 6; i < 48; i += 12) R(fx - 24 + i - 1, fb - 104 + j, 3, 3, P.moss);
    R(fx - 27, fb - 108, 54, 5, P.moss); R(fx - 26, fb - 4, 52, 4, P.moss);
    R(fx - 11, fb - 32, 22, 20, P.dark); R(fx - 9, fb - 30, 18, 16, P.black); flame(fx, fb - 15);
  } else if (kind === 'samovar') {
    R(fx - 30, fb - 30, 60, 4, P.wood); R(fx - 26, fb - 26, 4, 26, P.darkwood); R(fx + 22, fb - 26, 4, 26, P.darkwood);
    R(fx - 32, fb - 32, 64, 3, P.white); for (let i = 0; i < 64; i += 4) R(fx - 32 + i, fb - 29, 2, 3, P.red);
    const sx = fx - 8, sy = fb - 34;
    R(sx - 8, sy - 3, 16, 3, P.gold); R(sx - 4, sy - 6, 8, 3, P.gold);
    ell(sx, sy - 18, 10, 12, P.gold); ell(sx - 3, sy - 20, 3, 6, P.yellow);
    R(sx - 14, sy - 22, 4, 2, P.gold); R(sx + 10, sy - 22, 4, 2, P.gold); R(sx + 9, sy - 12, 7, 2, P.gold); R(sx + 14, sy - 10, 2, 3, P.gold);
    R(sx - 5, sy - 33, 10, 4, P.gold); R(sx - 4, sy - 41, 8, 8, P.white); R(sx - 4, sy - 38, 8, 2, P.blue); R(sx + 4, sy - 39, 3, 2, P.white);
    R(fx + 12, sy - 7, 9, 7, P.white); R(fx + 21, sy - 5, 2, 3, P.white); R(fx + 12, sy - 5, 9, 1, P.blue);
    R(fx + 14 + f, sy - 12 - f3, 1, 3, P.white); R(fx + 18 - f, sy - 14 - f3, 1, 3, P.white);
  } else if (kind === 'teatable') {
    R(fx - 34, 26, 20, 3, P.darkwood); R(fx - 32, 29, 16, 56, P.cream); R(fx - 34, 85, 20, 3, P.darkwood);
    [[-27, 36, 6, 2], [-25, 38, 2, 10], [-28, 52, 8, 2], [-24, 54, 2, 8], [-27, 58, 6, 1], [-27, 68, 7, 2], [-25, 70, 2, 9]].forEach(([a, b, c, e]) => R(fx + a, b, c, e, P.black));
    R(fx - 27, 80, 4, 4, P.red);
    R(fx + 18, 0, 1, 34, P.dark); ell(fx + 18, 48, 11, 13, P.red);
    R(fx + 11, 34, 15, 3, P.gold); R(fx + 11, 60, 15, 3, P.gold); for (let i = -6; i <= 6; i += 4) R(fx + 18 + i, 38, 1, 21, P.laterite);
    R(fx + 17, 63, 3, 8 + f, P.gold);
    R(fx - 28, fb - 18, 56, 4, P.darkwood); R(fx - 24, fb - 14, 4, 14, P.darkwood); R(fx + 20, fb - 14, 4, 14, P.darkwood); R(fx - 24, fb - 8, 48, 2, P.darkwood);
    ell(fx - 6, fb - 25, 8, 6, P.laterite); R(fx - 9, fb - 33, 6, 2, P.laterite); R(fx + 2, fb - 27, 6, 2, P.laterite); R(fx - 17, fb - 28, 3, 6, P.laterite);
    R(fx + 10, fb - 23, 6, 5, P.white); R(fx + 19, fb - 23, 6, 5, P.white);
    R(fx - 5 + f, fb - 38 - f3, 1, 3, P.grey);
  }
}


// --- layer 3: character -------------------------------------------------------
// One body for everyone. Looks come from the outfit `o`, actions from the pose `pz`.
//
// person(x, by, o, pz) -> { ty, hy, hands: { L: {x,y}, R: {x,y} } }
//   x  = centre of the body, by = feet baseline (or seat level when pz.sit)
//   o  = outfit: skin, hair, hairStyle (short|long|bun|afro|fringe|braids|bald), beard,
//        hat (beanie|cap|straw|ushanka|headwrap|hardhat|chef|scrubcap), hatCol, hatAlt,
//        top, topAlt, pattern (stripe|print|jacket|embroid|overalls|apron|hivis|suit|scrubs),
//        sleeve ('short'), coat, bottom, shoes, skirt, skirtCol
//   pz = pose: child, dir (-1 left, 0 front, 1 right), back (seen from behind),
//        sit, legs (false = hidden, 'cross'), kick, step (1|2 = walking frame),
//        teen (44 px), old (46 px), lean (head pushed forward by n px: stoop, tired),
//        armL / armR: down | up | out | bent | diag (raised 45 deg) | fwd (lowered 45 deg)
// Adults are 48 px tall, children 38. ty = top of torso, hy = top of head.
function person(x, by, o, pz = {}) {
  const child = !!pz.child, leg = child ? 8 : pz.teen ? 12 : pz.old ? 13 : 14, tor = child ? 12 : pz.teen ? 14 : pz.old ? 15 : 16, d = pz.back ? 0 : (pz.dir || 0);
  const lean = pz.lean || 0, headOn = () => { if (lean) { g.save(); g.translate(lean, 1); } }, headOff = () => { if (lean) g.restore(); };
  const legCol = o.skirt ? o.skin : o.bottom, kneeCol = o.skirt ? o.skirtCol : o.bottom;
  const ty = pz.sit ? by - tor + (pz.legs === false ? 4 : 0) : by - 3 - leg - tor;
  const hy = ty - 15, alt = o.topAlt || o.top;
  headOn();
  if (o.hairStyle === 'long') R(x - 9, hy + 4, 18, 18, o.hair);
  if (o.hairStyle === 'braids') { R(x - 10, hy + 5, 3, 21, o.hair); R(x + 7, hy + 5, 3, 21, o.hair); R(x - 10, hy + 22, 3, 2, P.red); R(x + 7, hy + 22, 3, 2, P.red); }
  if (o.hat === 'ushanka') { R(x - 10, hy + 3, 4, 12, o.hatCol); R(x + 6, hy + 3, 4, 12, o.hatCol); }
  headOff();
  // legs
  if (pz.sit) {
    if (pz.legs === 'cross') { R(x - 15, by - 4, 30, 8, kneeCol); R(x - 16, by + 1, 9, 4, o.skin); R(x + 7, by + 1, 9, 4, o.skin); }
    else if (pz.legs !== false) { R(x - 8, by - 4, 16, 8, kneeCol); R(x - 8, by + 4, 6, 9, legCol); R(x + 2, by + 4, 6, 9, legCol); R(x - 9, by + 13, 7, 3, o.shoes); R(x + 2, by + 13, 7, 3, o.shoes); }
  } else if (pz.kick) {
    const hipY = by - 3 - leg;
    R(x - 7, hipY, 6, leg, legCol); R(x - 8, by - 3, 7, 3, o.shoes);
    for (let i = 0; i < leg - 3; i++) R(x + 1 + i, hipY + Math.round(i * 0.5), 6, 4, legCol);
    R(x + leg - 1, hipY + Math.round((leg - 3) * 0.5) - 1, 5, 6, o.shoes);
  } else {
    const l1 = pz.step === 1 ? 2 : 0, l2 = pz.step === 2 ? 2 : 0;
    R(x - 7, by - 3 - leg, 6, leg - l1, legCol); R(x + 1, by - 3 - leg, 6, leg - l2, legCol);
    R(x - 8, by - 3 - l1, 7, 3, o.shoes); R(x + 1, by - 3 - l2, 7, 3, o.shoes);
  }
  // torso
  R(x - 8, ty + 1, 16, tor - 1, o.top); R(x - 7, ty, 14, 1, o.top);
  const pat = o.pattern;
  if (pat === 'stripe') for (let j = 3; j < tor; j += 4) R(x - 8, ty + j, 16, 1, alt);
  if (pat === 'print') for (let j = 2; j < tor - 1; j += 4) for (let i = 0; i < 4; i++) R(x - 7 + i * 4 + (j % 8 === 2 ? 0 : 2), ty + j, 2, 2, alt);
  if (pat === 'hivis') { R(x - 8, ty + 6, 16, 2, P.yellow); R(x - 8, ty + 11, 16, 2, P.yellow); R(x - 5, ty, 2, tor, P.yellow); R(x + 3, ty, 2, tor, P.yellow); }
  if (!pz.back) {
    if (pat === 'jacket') { R(x - 2, ty, 4, tor, alt); R(x - 3, ty + 1, 1, tor - 1, P.black); R(x + 2, ty + 1, 1, tor - 1, P.black); }
    if (pat === 'embroid') { R(x - 3, ty, 6, 5, alt); R(x - 8, ty + tor - 3, 16, 2, alt); }
    if (pat === 'overalls') { R(x - 6, ty + 5, 12, tor - 5, o.bottom); R(x - 6, ty, 2, 6, o.bottom); R(x + 4, ty, 2, 6, o.bottom); R(x - 5, ty + 5, 1, 1, P.yellow); R(x + 4, ty + 5, 1, 1, P.yellow); }
    if (pat === 'apron') { R(x - 6, ty + 3, 12, tor - 3, alt); R(x - 4, ty, 1, 3, alt); R(x + 3, ty, 1, 3, alt); R(x - 3, ty + 9, 6, 1, P.grey); }
    if (pat === 'suit') { R(x - 2, ty, 4, tor, P.white); R(x - 1, ty + 2, 2, 9, alt); R(x - 3, ty + 1, 1, 7, P.black); R(x + 2, ty + 1, 1, 7, P.black); }
    if (pat === 'scrubs') { R(x - 3, ty, 6, 2, o.skin); R(x - 2, ty + 2, 4, 1, o.skin); R(x + 2, ty + 8, 4, 4, alt); }
    if (!o.coat && pat !== 'suit') R(x - 2, ty, 4, 2, o.skin);
    if (o.coat) R(x - 5, ty - 1, 10, 2, alt);
  }
  if (o.skirt && !pz.sit) for (let i = 0; i < 10; i++) { const e = Math.floor(i / 3); R(x - 8 - e, ty + tor + i - 1, 16 + e * 2, 1, o.skirtCol); }
  // arms
  const sl = o.sleeve === 'short' ? 5 : 12, hands = {};
  const arm = (side, pose) => {
    const ax = side < 0 ? x - 12 : x + 8, key = side < 0 ? 'L' : 'R';
    const seg = (i, n) => (i < (sl >= 12 ? n : Math.ceil(n * 0.4)) ? o.top : o.skin);
    if (pose === 'up') { R(ax, ty - 9, 4, 13, o.skin); R(ax, ty + 4 - sl, 4, sl, o.top); R(ax, ty - 12, 4, 3, o.skin); hands[key] = { x: ax + 2, y: ty - 12 }; }
    else if (pose === 'out') {
      if (side > 0) { R(x + 8, ty + 2, 13, 4, o.skin); R(x + 8, ty + 2, sl + 1, 4, o.top); R(x + 21, ty + 2, 3, 4, o.skin); hands.R = { x: x + 23, y: ty + 4 }; }
      else { R(x - 21, ty + 2, 13, 4, o.skin); R(x - 9 - sl, ty + 2, sl + 1, 4, o.top); R(x - 24, ty + 2, 3, 4, o.skin); hands.L = { x: x - 24, y: ty + 4 }; }
    } else if (pose === 'diag') {
      for (let i = 0; i < 10; i++) R(ax + side * i, ty + 3 - i, 4, 4, seg(i, 10));
      R(ax + side * 10, ty - 8, 4, 4, o.skin); hands[key] = { x: ax + side * 10 + 2, y: ty - 6 };
    } else if (pose === 'fwd') {
      for (let i = 0; i < 9; i++) R(ax + side * i, ty + 2 + i, 4, 4, seg(i, 9));
      R(ax + side * 9, ty + 11, 4, 4, o.skin); hands[key] = { x: ax + side * 9 + 2, y: ty + 13 };
    } else if (pose === 'bent') {
      R(ax, ty + 1, 4, 10, o.skin); R(ax, ty + 1, 4, Math.min(sl, 10), o.top);
      R(side < 0 ? x - 12 : x + 3, ty + 8, 9, 4, sl > 5 ? o.top : o.skin); R(side < 0 ? x - 4 : x + 1, ty + 8, 3, 4, o.skin);
      hands[key] = { x: side < 0 ? x - 3 : x + 2, y: ty + 10 };
    } else { R(ax, ty + 1, 4, 12, o.skin); R(ax, ty + 1, 4, sl, o.top); R(ax, ty + 13, 4, 3, o.skin); hands[key] = { x: ax + 2, y: ty + 14 }; }
  };
  arm(-1, pz.armL || 'down'); arm(1, pz.armR || 'down');
  // head
  headOn();
  R(x - 7, hy + 1, 14, 12, o.skin); R(x - 6, hy, 12, 14, o.skin);
  R(x - 8, hy + 6, 1, 3, o.skin); R(x + 7, hy + 6, 1, 3, o.skin);
  if (!pz.back) {
    if (pz.eyes === 'closed') { R(x - 4 + d * 2, hy + 8, 3, 1, P.black); R(x + 2 + d * 2, hy + 8, 3, 1, P.black); }
    else {
      R(x - 4 + d * 2, hy + 6, 2, 3, P.black); R(x + 2 + d * 2, hy + 6, 2, 3, P.black);
      R(x - 4 + d * 2, hy + 6, 1, 1, P.white); R(x + 2 + d * 2, hy + 6, 1, 1, P.white);
    }
    R(x - 2 + d * 2, hy + 11, 4, 1, o.skin === P.skinD ? P.black : P.laterite);
    if (o.beard) { R(x - 6, hy + 10, 12, 4, o.hair); R(x - 2 + d * 2, hy + 11, 4, 1, o.skin); }
  }
  // hair
  const hs = o.hairStyle;
  if (hs !== 'bald') {
    if (hs === 'afro') { ell(x, hy + 1, 10, 6, o.hair); R(x - 9, hy + 1, 3, 6, o.hair); R(x + 6, hy + 1, 3, 6, o.hair); }
    else { R(x - 6, hy - 1, 12, 2, o.hair); R(x - 7, hy, 14, 4, o.hair); R(x - 7, hy + 4, 2, 3, o.hair); R(x + 5, hy + 4, 2, 3, o.hair); }
    if (hs === 'fringe' && !pz.back) R(x - 6, hy + 4, 12, 1, o.hair);
    if (hs === 'bun') { R(x - 3, hy - 5, 6, 4, o.hair); R(x - 2, hy - 6, 4, 1, o.hair); }
    if (hs === 'long') { R(x - 8, hy + 3, 2, 12, o.hair); R(x + 6, hy + 3, 2, 12, o.hair); }
    if (pz.back) { R(x - 7, hy + 1, 14, 10, o.hair); R(x - 6, hy + 11, 12, 1, o.hair); if (hs === 'long') R(x - 8, hy + 8, 16, 12, o.hair); }
  }
  // hats
  const hc = o.hatCol, ha = o.hatAlt || o.hatCol;
  if (o.hat === 'beanie') { R(x - 7, hy - 2, 14, 6, hc); R(x - 6, hy - 3, 12, 1, hc); R(x - 7, hy + 3, 14, 2, ha); R(x - 2, hy - 6, 4, 3, ha); }
  if (o.hat === 'cap') { R(x - 7, hy - 2, 14, 5, hc); R(x - 6, hy - 3, 12, 1, hc); if (!pz.back) R(d < 0 ? x - 12 : x - 3, hy + 3, 15, 2, hc); }
  if (o.hat === 'straw') { R(x - 13, hy + 2, 26, 2, P.sand); R(x - 10, hy, 20, 2, P.sand); R(x - 6, hy - 3, 12, 3, P.sand); R(x - 3, hy - 5, 6, 2, P.sand); R(x - 13, hy + 4, 26, 1, P.wood); }
  if (o.hat === 'ushanka') { R(x - 8, hy - 3, 16, 7, hc); R(x - 7, hy - 4, 14, 1, hc); R(x - 5, hy - 1, 10, 3, P.grey); }
  if (o.hat === 'headwrap') { R(x - 7, hy - 4, 14, 8, hc); R(x - 5, hy - 6, 10, 2, hc); R(x + 2, hy - 8, 6, 4, hc); R(x - 7, hy, 14, 1, ha); R(x - 5, hy - 4, 2, 2, ha); R(x + 1, hy - 3, 2, 2, ha); }
  if (o.hat === 'hardhat') { R(x - 7, hy - 3, 14, 6, hc); R(x - 5, hy - 5, 10, 2, hc); R(x - 9, hy + 2, 18, 2, hc); R(x - 1, hy - 5, 2, 6, ha); }
  if (o.hat === 'chef') { R(x - 7, hy - 1, 14, 4, P.white); R(x - 8, hy - 9, 16, 8, P.white); R(x - 6, hy - 11, 12, 2, P.white); R(x - 3, hy - 8, 1, 6, P.grey); R(x + 2, hy - 8, 1, 6, P.grey); }
  if (o.hat === 'scrubcap') { R(x - 7, hy - 2, 14, 5, hc); R(x - 6, hy - 3, 12, 1, hc); }
  headOff();
  return { ty, hy, hands };
}

// ---------------------------------------------------------------------------
// SCENE TOOLKIT: small helpers shared by every scene file
// ---------------------------------------------------------------------------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * clamp(k);
const U = (base, over) => Object.assign({}, base, over || {});          // outfit or theme with overrides
const IN = o => U(o, { hat: o.hat === 'headwrap' ? 'headwrap' : null, coat: false });   // indoor version of an outfit
const noteMap = tbl => Object.fromEntries(Object.entries(tbl).map(([k, v]) => [k, v.n]));   // { wa: { n: 'note' } } -> scene notes
const walkBob = (t, on) => (on ? Math.floor(t * 6) % 2 : 0);          // subtract from baseY while walking
const walkStep = (t, on) => (on ? 1 + Math.floor(t * 6) % 2 : 0);     // pose.step while walking

const SCENES = {}, CATS = ['Work', 'Study', 'Travel', 'Sport', 'Hobby', 'Family'];
// def: { cat, title, dur (seconds, default 6), still (time used for thumbnails), notes: { wa: '...', ... }, draw(th, t) }
function addScene(key, def) { SCENES[key] = Object.assign({ dur: 6 }, def); }

const GLYPHS = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'], 'Б': ['#####', '#....', '#....', '####.', '#...#', '#...#', '####.'],
  2: ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'], 3: ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  5: ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'], '+': ['.....', '..#..', '..#..', '#####', '..#..', '..#..', '.....'],
  '=': ['.....', '.....', '#####', '.....', '#####', '.....', '.....'],
  '人': ['..#..', '..#..', '..#..', '.#.#.', '.#.#.', '#...#', '#...#'], '大': ['..#..', '..#..', '#####', '..#..', '.#.#.', '#...#', '#...#'],
  '山': ['..#..', '..#..', '#.#.#', '#.#.#', '#.#.#', '#.#.#', '#####'],
};
// Draws up to `upTo` characters of `str` in the 5x7 glyph font, `s` screen pixels per glyph pixel.
function text(str, x, y, c, s = 1, upTo = 99) {
  [...str].forEach((ch, n) => {
    const gl = GLYPHS[ch];
    if (n >= upTo || !gl) return;
    gl.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '#') R(x + n * 6 * s + i * s, y + j * s, s, s, c); });
  });
}

// Speech/thought bubble whose tail points at (x, y). icon: dots | bulb | heart | note | check | coin
function bubble(x, y, icon, t = 0) {
  const bx = x - 12, by = y - 24, cx = x, cy = by + 8;
  R(bx + 2, by, 20, 16, P.white); R(bx, by + 2, 24, 12, P.white); R(x - 2, by + 16, 4, 3, P.white); R(x - 1, by + 19, 2, 2, P.white);
  if (icon === 'dots') [-6, 0, 6].forEach((dx, i) => R(cx + dx - 1, cy - 1 - (Math.floor(t * 4) % 3 === i ? 2 : 0), 3, 3, P.slate));
  if (icon === 'bulb') { ell(cx, cy - 1, 5, 5, P.yellow); R(cx - 2, cy + 4, 4, 2, P.gold); R(cx - 1, cy - 3, 2, 3, P.white); }
  if (icon === 'heart') { R(cx - 5, cy - 4, 4, 5, P.red); R(cx + 1, cy - 4, 4, 5, P.red); R(cx - 4, cy - 5, 2, 1, P.red); R(cx + 2, cy - 5, 2, 1, P.red); R(cx - 4, cy + 1, 8, 2, P.red); R(cx - 2, cy + 3, 4, 2, P.red); R(cx - 1, cy + 5, 2, 1, P.red); }
  if (icon === 'note') { R(cx + 2, cy - 5, 2, 9, P.dark); ell(cx, cy + 4, 3, 2, P.dark); R(cx + 2, cy - 5, 5, 2, P.dark); }
  if (icon === 'check') for (let k = 0; k < 2; k++) { line(cx - 5, cy + k, cx - 2, cy + 3 + k, P.green); line(cx - 2, cy + 3 + k, cx + 5, cy - 4 + k, P.green); }
  if (icon === 'coin') { ell(cx, cy, 5, 5, P.gold); ell(cx, cy, 3, 3, P.yellow); }
}
function star(x, y, c = P.yellow) { R(x - 3, y, 7, 1, c); R(x, y - 3, 1, 7, c); R(x - 1, y - 1, 3, 3, c); }
function steam(x, y, t, n = 3) { for (let k = 0; k < n; k++) { const p = (t * 0.8 + k / n) % 1; R(x + Math.round(Math.sin(p * 6 + k) * 2) + k * 5 - n * 2, y - p * 18, 2, 3, P.white); } }
function flame(x, y, t, s = 1) { const f = Math.floor(t * 8) % 2, f3 = Math.floor(t * 6) % 3; R(x - 4 * s, y - 4 * s - f, 8 * s, 4 * s + f, P.orange); R(x - 2 * s, y - 6 * s - f3, 4 * s, 5 * s, P.yellow); R(x - 1, y - 2, 2, 2, P.white); }

// Wall surface in a region's building material (same textures as house()).
function wallTex(x, y, w, h, hp) {
  R(x, y, w, h, hp.wall);
  const a = hp.wallAlt || P.grey;
  if (hp.tex === 'plank-v') for (let i = 5; i < w; i += 6) R(x + i, y, 1, h, a);
  if (hp.tex === 'plank-h') for (let j = 4; j < h; j += 5) R(x, y + j, w, 1, a);
  if (hp.tex === 'log') for (let j = 0; j < h; j += 7) R(x, y + j + 5, w, 2, a);
  if (hp.tex === 'brick') for (let j = 0; j < h; j += 5) { R(x, y + j + 4, w, 1, a); for (let i = (j % 10 ? 4 : 9); i < w; i += 10) R(x + i, y + j, 1, 4, a); }
}

// A window (or open doorway with op.plain) showing the region outside. r = { x, y, w, h }
function windowView(th, r, trim, op = {}) {
  R(r.x - 4, r.y - 4, r.w + 8, r.h + 8, trim);
  g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip();
  const hz = r.y + r.h - Math.round(r.h * 0.2);
  sky(th, hz, r.y); sun(th, r.x + r.w * 0.72, r.y + r.h * 0.22, 6); backdrop(th, hz, 60, 0.5);
  R(r.x, hz, r.w, r.y + r.h - hz, th.ground); R(r.x, hz, r.w, 1, th.groundDark);
  g.restore();
  if (op.plain) return;
  if (op.lattice) { for (let i = 14; i < r.w; i += 14) R(r.x + i, r.y, 2, r.h, trim); for (let j = 14; j < r.h; j += 14) R(r.x, r.y + j, r.w, 2, trim); }
  else { R(r.x + r.w / 2 - 1, r.y, 3, r.h, trim); R(r.x, r.y + r.h / 2 - 1, r.w, 3, trim); }
  R(r.x - 8, r.y + r.h + 4, r.w + 16, 4, trim);
  if (op.curtain) {
    [r.x - 12, r.x + r.w - 4].forEach(c0 => { R(c0, r.y - 8, 16, r.h + 18, op.curtain); for (let i = 3; i < 16; i += 5) R(c0 + i, r.y - 8, 1, r.h + 18, P.grey); });
    R(r.x - 14, r.y - 11, r.w + 28, 3, P.darkwood);
  }
}

// Room shell: wall, skirting, floor and a window. Defaults come from th.room; pass overrides in op:
// fl (floor line y), wall, wallAlt, pattern (stripe|plank|dots|null), trim, dado (colour of a lower wall band),
// floor, floorAlt, floorStyle (plank|tile|plain), window ({x,y,w,h} or false), curtain (colour or null)
function interior(th, t, op = {}) {
  const rp = th.room, fl = op.fl || 148;
  const wall = op.wall || rp.wall, wallAlt = op.wallAlt || rp.wallAlt, trim = op.trim || rp.trim;
  const floor = op.floor || rp.floor, floorAlt = op.floorAlt || rp.floorAlt;
  const pattern = 'pattern' in op ? op.pattern : rp.pattern;
  R(0, 0, W, fl, wall);
  if (pattern === 'stripe') for (let i = 0; i < W; i += 12) R(i, 0, 5, fl, wallAlt);
  if (pattern === 'plank') for (let i = 0; i < W; i += 14) R(i, 0, 1, fl, wallAlt);
  if (pattern === 'dots') for (let j = 6; j < fl - 8; j += 12) for (let i = (j % 24 ? 6 : 12); i < W; i += 12) { R(i, j, 2, 2, wallAlt); R(i - 1, j + 1, 4, 1, wallAlt); }
  if (op.dado) { R(0, fl - 44, W, 38, op.dado); R(0, fl - 46, W, 2, trim); }
  R(0, fl - 6, W, 6, trim);
  R(0, fl, W, H - fl, floor);
  if (op.floorStyle === 'tile') { for (let j = fl + 12; j < H; j += 13) R(0, j, W, 1, floorAlt); for (let i = 10; i < W; i += 24) R(i, fl, 1, H - fl, floorAlt); }
  else if (op.floorStyle !== 'plain') {
    for (let j = fl + 9; j < H; j += 11) R(0, j, W, 1, floorAlt);
    for (let j = 0, n = 0; j < H - fl; j += 11, n++) for (let i = (n % 2 ? 20 : 50); i < W; i += 60) R(i, fl + j, 1, 10, floorAlt);
  }
  if (op.window !== false) windowView(th, op.window || { x: 22, y: 20, w: 86, h: 72 }, trim, { lattice: rp.lattice, curtain: 'curtain' in op ? op.curtain : rp.curtain });
  return fl;
}

// --- vehicles -----------------------------------------------------------------
function wheel(cx, cy, r, t, spin) {
  ell(cx, cy, r, r, P.black); ell(cx, cy, r - 3, r - 3, P.grey);
  if (spin && Math.floor(t * 12) % 2) R(cx - r + 3, cy, r * 2 - 6, 1, P.dark); else R(cx, cy - r + 3, 1, r * 2 - 6, P.dark);
  R(cx - 1, cy - 1, 2, 2, P.dark);
}
// Side view, facing right. x = rear end, gy = ground line. o = driver outfit.
// vp: { type: box|truck|car|tuktuk|scooter|tractor, body, ... }  op: { spin, lights, empty (nobody inside) }
// Returns { front, hoodY } so a scene can place things at the nose of the vehicle.
function vehicle(x, gy, vp, t, o, op = {}) {
  x = Math.round(x);
  const spin = op.spin, body = vp.body, lamp = op.lights ? P.white : P.yellow;
  const crew = (cx, top, r) => { if (op.empty) return; g.save(); g.beginPath(); g.rect(r[0], r[1], r[2], r[3]); g.clip(); person(cx, top + 27, o, { sit: true, legs: false, dir: 1 }); g.restore(); };
  const beam = (fx, y) => { if (op.lights) for (let i = 0; i < 5; i++) R(fx + i * 5, y - i, 5, 4 + i * 2, P.cream); };
  if (vp.type === 'box') {
    const L = vp.len, top = gy - 56, dw = x + L - 28;
    if (vp.poles) { line(x + 40, top, x + 6, top - 26, P.dark); line(x + 62, top, x + 28, top - 26, P.dark); R(0, top - 27, W, 1, P.dark); R(0, top - 23, W, 1, P.dark); }
    if (vp.rack) { R(x + 8, top - 3, L - 34, 2, P.dark); [[10, 16, 9, P.red], [28, 20, 7, P.blue], [50, 14, 11, P.wood], [66, 12, 8, P.green]].forEach(([a, w, h, c]) => { if (a + w < L - 30) R(x + a, top - 3 - h, w, h, c); }); }
    R(x, top, L - 4, 46, body); R(x + L - 4, top + 6, 4, 40, body); R(x + 1, top - 1, L - 6, 1, body);
    R(x, gy - 30, L, 5, vp.band); if (vp.band2) R(x, gy - 25, L, 3, vp.band2);
    for (let wx = x + 6; wx + 16 <= dw - 14; wx += 20) { R(wx, top + 5, 16, 16, P.lightsky); R(wx, top + 5, 16, 2, P.white); if (!op.empty) { ell(wx + 8, top + 15, 4, 4, o.skin); R(wx + 4, top + 10, 8, 3, o.hair); } }
    R(dw - 12, top + 5, 10, 38, P.dark); R(dw - 10, top + 7, 6, 14, P.lightsky);
    R(dw, top + 4, 22, 20, P.lightsky); crew(dw + 10, top + 6, [dw, top + 4, 22, 20]); R(dw, top + 4, 22, 1, P.dark);
    R(x + L - 3, gy - 22, 3, 5, lamp); beam(x + L, gy - 22); R(x, gy - 22, 2, 5, P.red); R(x + L - 4, gy - 13, 6, 3, P.grey); R(x - 2, gy - 13, 4, 3, P.grey);
    R(x, gy - 11, L, 3, P.dark);
    wheel(x + 22, gy - 8, 8, t, spin); wheel(x + L - 24, gy - 8, 8, t, spin);
    return { front: x + L, hoodY: gy - 34 };
  }
  if (vp.type === 'truck') {
    const L = vp.len, cabX = x + L - 36;
    R(x, gy - 13, L - 4, 4, P.dark);
    if (vp.bed) {
      ell(x + (L - 44) / 2 + 2, gy - 44, (L - 60) / 2, 9, vp.load || P.sand);
      for (let i = 0; i < 30; i++) R(x + 2 + Math.round(i * 0.2), gy - 44 + i, L - 46 - Math.round(i * 0.4), 1, vp.cargo);
      for (let i = 12; i < L - 50; i += 14) R(x + i, gy - 43, 2, 28, vp.cargoAlt || P.dark);
      R(x + 1, gy - 45, L - 44, 2, vp.cargoAlt || P.dark);
    } else {
      R(x, gy - 62, L - 42, 49, vp.cargo);
      for (let i = 8; i < L - 42; i += 10) R(x + i, gy - 62, 1, 49, vp.cargoAlt);
      R(x, gy - 62, L - 42, 2, vp.cargoAlt); R(x, gy - 42, L - 42, 6, vp.band || body);
    }
    R(cabX - 4, gy - 58, 3, 46, P.slate);
    R(cabX, gy - 50, 30, 38, body); R(cabX + 30, gy - 30, 4, 18, body); R(cabX + 2, gy - 52, 26, 2, body);
    R(cabX + 6, gy - 46, 22, 20, P.lightsky); crew(cabX + 16, gy - 44, [cabX + 6, gy - 46, 22, 20]);
    R(cabX + 4, gy - 24, 16, 1, P.dark); R(cabX + 4, gy - 24, 1, 12, P.dark);
    R(cabX + 31, gy - 26, 3, 5, lamp); beam(cabX + 34, gy - 26); R(cabX + 30, gy - 14, 6, 3, P.grey); R(x, gy - 20, 2, 5, P.red);
    wheel(x + 14, gy - 8, 8, t, spin); wheel(x + 32, gy - 8, 8, t, spin); wheel(cabX + 16, gy - 8, 8, t, spin);
    return { front: x + L - 2, hoodY: gy - 32 };
  }
  if (vp.type === 'car') {
    const L = 100;
    for (let i = 0; i < 20; i++) R(x + 30 - Math.round(i * 0.4), gy - 52 + i, 42 + Math.round(i), 1, body);
    R(x + 30, gy - 49, 17, 15, P.lightsky); R(x + 51, gy - 49, 20, 15, P.lightsky); crew(x + 61, gy - 48, [x + 51, gy - 49, 20, 15]);
    R(x, gy - 32, L, 20, body); R(x + L, gy - 28, 3, 14, body); R(x - 2, gy - 28, 2, 12, body);
    R(x, gy - 23, L + 2, 2, vp.band || P.dark);
    if (vp.sign) { R(x + 43, gy - 58, 14, 6, P.white); R(x + 45, gy - 57, 3, 4, P.black); R(x + 51, gy - 57, 3, 4, P.black); }
    R(x + 48, gy - 31, 1, 18, P.dark); R(x + 72, gy - 31, 1, 18, P.dark); R(x + 26, gy - 31, 1, 18, P.dark); R(x + 53, gy - 27, 4, 1, P.dark);
    R(x + L, gy - 26, 3, 4, lamp); beam(x + L + 3, gy - 26); R(x - 2, gy - 26, 2, 4, P.red); R(x + L - 2, gy - 15, 7, 3, P.grey); R(x - 4, gy - 15, 6, 3, P.grey);
    wheel(x + 20, gy - 8, 8, t, spin); wheel(x + 78, gy - 8, 8, t, spin);
    return { front: x + L + 3, hoodY: gy - 32 };
  }
  if (vp.type === 'tuktuk') {
    R(x - 2, gy - 62, 66, 5, vp.roof); R(x - 2, gy - 57, 66, 1, P.dark); for (let i = 0; i < 66; i += 6) R(x - 2 + i, gy - 56, 3, 2, vp.roof);
    R(x, gy - 56, 2, 26, P.dark); R(x + 44, gy - 56, 2, 26, P.dark);
    for (let i = 0; i < 24; i++) R(x + 56 + Math.round(i * 0.3), gy - 55 + i, 5, 1, P.lightsky);
    for (let i = 0; i < 28; i++) R(x + 61 + Math.round(i * 0.3), gy - 57 + i, 2, 1, P.dark);
    R(x + 4, gy - 46, 18, 16, vp.seat || P.red);
    if (!op.empty) person(x + 38, gy - 27, o, { sit: true, legs: false, dir: 1, armR: 'out' });
    R(x + 58, gy - 37, 6, 2, P.dark);
    R(x, gy - 30, 50, 20, body); R(x + 50, gy - 26, 22, 14, body); R(x + 72, gy - 22, 3, 8, body);
    R(x, gy - 30, 50, 3, vp.band || vp.roof); R(x + 2, gy - 19, 46, 1, P.dark);
    R(x + 73, gy - 22, 3, 4, lamp); beam(x + 76, gy - 22); R(x, gy - 22, 2, 4, P.red);
    wheel(x + 12, gy - 7, 7, t, spin); wheel(x + 62, gy - 7, 7, t, spin);
    return { front: x + 76, hoodY: gy - 26 };
  }
  if (vp.type === 'scooter') {
    R(x - 12, gy - 48, 22, 22, vp.cargo); R(x - 12, gy - 48, 22, 3, vp.cargoAlt || P.dark); R(x - 8, gy - 40, 14, 8, vp.cargoAlt || P.white);
    R(x + 2, gy - 25, 24, 13, body); R(x + 4, gy - 28, 22, 3, P.black); R(x + 14, gy - 13, 36, 4, body);
    R(x + 47, gy - 37, 3, 28, body); R(x + 49, gy - 32, 5, 20, body); R(x + 53, gy - 30, 3, 4, lamp); beam(x + 56, gy - 30);
    if (!op.empty) person(x + 20, gy - 28, o, { sit: true, legs: false, dir: 1, armR: 'out' });
    R(x + 41, gy - 39, 12, 2, P.dark);
    if (!op.empty) { R(x + 16, gy - 29, 16, 6, o.bottom); R(x + 28, gy - 25, 6, 13, o.bottom); R(x + 28, gy - 14, 9, 3, o.shoes); }
    wheel(x + 8, gy - 7, 7, t, spin); wheel(x + 54, gy - 7, 7, t, spin);
    return { front: x + 62, hoodY: gy - 16 };
  }
  // tractor
  R(x + 8, gy - 62, 30, 3, body); R(x + 10, gy - 59, 2, 26, P.dark); R(x + 34, gy - 59, 2, 26, P.dark);
  R(x + 12, gy - 58, 22, 22, P.lightsky); crew(x + 23, gy - 57, [x + 12, gy - 58, 22, 22]);
  R(x + 6, gy - 36, 60, 18, body); R(x + 40, gy - 42, 26, 6, body); R(x + 56, gy - 58, 3, 16, P.dark);
  R(x + 63, gy - 32, 3, 5, lamp);
  wheel(x + 18, gy - 14, 14, t, spin); wheel(x + 58, gy - 8, 8, t, spin);
  return { front: x + 68, hoodY: gy - 42 };
}

// ---------------------------------------------------------------------------
// PARTS: the pieces of the one home scene (see life.js). A part is a small drawing
// with a bottom-centre anchor, registered once and placed by the composer.
//   addPart(key, { group, title, w, h, variants, regional, draw(x, by, o, t) })
//     (x, by)  bottom-centre of the part, on the ground (or on the surface it stands on)
//     w, h     size of the box the drawing stays inside: x - w/2 .. x + w/2, by - h .. by
//     variants list of variant names; the composer passes one as o.v (default: the first)
//     regional true when the part looks different per region (it reads o.th.key or o.th.base)
//     o        options: th (region theme, always given), v (variant), s (state), plus part-specific ones
//     t        seconds, for small idle motion only (stepped with Math.floor(t * n))
//     draw may return an object of hotspots (for homes and places: wall, roof, door, windows, sill, sign)
//   part(key, x, by, o, t) draws it; a key that is not drawn yet shows a pink box and is counted as missing.
// Groups: home, place, far, pastime, life, work, overlay, screen, mark.
// ---------------------------------------------------------------------------
const PARTS = {}, MISSING = new Set();
function addPart(key, def) { PARTS[key] = Object.assign({ w: 32, h: 32, group: key.split('_')[0], title: key }, def, { key }); }
function part(key, x, by, o = {}, t = 0) {
  const p = PARTS[key];
  if (!p) { MISSING.add(key); R(x - 8, by - 16, 16, 16, P.pink); R(x - 6, by - 14, 12, 12, P.purple); R(x - 1, by - 12, 2, 5, P.pink); R(x - 1, by - 5, 2, 2, P.pink); return null; }
  return p.draw(Math.round(x), Math.round(by), o, t) || null;
}
const partKeys = group => Object.keys(PARTS).filter(k => PARTS[k].group === group);

// Layout of the home scene, outside view. Ground starts at the horizon (hz) and runs to the bottom.
//   home / main building: anchor (homeX, homeBy), box homeW x homeH, so it covers x 8..176, y 42..166
//   people stand on feetY; the yard and street are the area right of the home and in front of it
const LAY = { hz: 100, homeX: 92, homeBy: 166, homeW: 168, homeH: 124, feetY: 190 };
