// WORLD: land and sky for the home scene, by climate, terrain and setting,
// and the light of each stage of life. Used by life.js.
//
// A region theme has a home climate and terrain (below). When a country's own
// climate differs, the climate's colours replace the region's sky, land and trees;
// when its terrain differs, the far silhouette changes. Homes, people and rooms
// always stay the region's.
const NATIVE = {
  wa: ['tropical', 'plains'], ne: ['temperate', 'mountains'], sea: ['tropical', 'islands'], na: ['temperate', 'plains'],
  ee: ['continental', 'hills'], ru: ['continental', 'plains'], cn: ['continental', 'hills'],
  sa: ['monsoon', 'plains'], la: ['tropical', 'coast'], mena: ['arid', 'plains'],
};
const CLIMATES = {
  tropical: { sky: [P.sky, P.lightsky, P.cream], sun: P.yellow, cloud: P.white, far: P.moss, farDark: P.darkgreen, far2: P.green,
              ground: P.clay, groundDark: P.laterite, patch: P.green, patch2: P.lime, fol: P.green, folDark: P.darkgreen, tree: 'palm' },
  monsoon: { sky: [P.lightsky, P.mist, P.cream], sun: P.yellow, cloud: P.white, far: P.jade, farDark: P.moss, far2: P.palejade,
             ground: P.sand, groundDark: P.clay, patch: P.lime, patch2: P.green, fol: P.green, folDark: P.darkgreen, tree: 'round' },
  arid: { sky: [P.sky, P.lightsky, P.cream], sun: P.white, cloud: P.cream, far: P.sand, farDark: P.clay, far2: P.wheat,
          ground: P.wheat, groundDark: P.sand, patch: P.olive, patch2: P.gold, fol: P.olive, folDark: P.moss, tree: 'palm' },
  temperate: { sky: [P.blue, P.sky, P.lightsky], sun: P.yellow, cloud: P.white, far: P.moss, farDark: P.darkgreen, far2: P.green,
               ground: P.green, groundDark: P.moss, patch: P.wheat, patch2: P.lime, fol: P.moss, folDark: P.darkgreen, tree: 'round' },
  continental: { sky: [P.lightsky, P.cream, P.wheat], sun: P.white, cloud: P.white, far: P.olive, farDark: P.moss, far2: P.slate,
                 ground: P.olive, groundDark: P.moss, patch: P.wheat, patch2: P.gold, fol: P.moss, folDark: P.darkgreen, tree: 'poplar' },
};
const TERRAINS = ['plains', 'hills', 'coast', 'mountains', 'islands'];

// The theme actually drawn: the region, with another climate's colours when asked for.
function lookOf(region, climate) {
  const th = THEMES[region] || THEMES.wa, nat = NATIVE[th.key] || NATIVE[th.base];
  return climate && CLIMATES[climate] && climate !== nat[0] ? U(th, CLIMATES[climate]) : th;
}

// Far silhouette on the horizon. The region's own terrain keeps its signature backdrop.
function farLand(th, terrain, hz) {
  const nat = NATIVE[th.key] || NATIVE[th.base];
  if (!terrain || terrain === nat[1]) return backdrop(th, hz);
  if (terrain === 'mountains') {
    [[24, 58, 120], [112, 78, 150], [204, 50, 104], [286, 70, 136]].forEach(([cx, h, w]) => {
      for (let i = 0; i < h; i++) { const wi = Math.max(1, Math.round(w * i / h)), snow = i < h * 0.28 + (wi % 5 < 2 ? 2 : 0); R(cx - wi / 2, hz - h + i, wi, 1, snow ? P.white : th.far); if (!snow) R(cx, hz - h + i, wi / 2, 1, th.farDark); }
    });
  } else if (terrain === 'hills') {
    [[30, 84, 28, 0], [150, 112, 40, 1], [262, 86, 24, 0], [330, 70, 34, 1]].forEach(([cx, rx, ry, a]) => ell(cx, hz, rx, ry, a ? th.far2 : th.far));
    [[88, 66, 14], [224, 78, 17]].forEach(([cx, rx, ry]) => ell(cx, hz, rx, ry, th.farDark));
  } else if (terrain === 'coast' || terrain === 'islands') {
    R(0, hz - 16, W, 16, th.sea[0]); R(0, hz - 16, W, 1, th.sea[2]);
    for (let i = 0; i < 16; i++) R(hash(i + 3) * W, hz - 13 + (i % 5) * 3, 5 + (i % 4) * 2, 1, th.sea[2]);
    if (terrain === 'islands') [[36, 26, 15], [118, 16, 9], [214, 34, 19], [292, 20, 11]].forEach(([cx, rx, ry], n) => { ell(cx, hz - 15, rx, ry, n % 2 ? th.far : th.farDark); R(cx - rx, hz - 15, rx * 2, 3, th.sea[0]); });
    else { ell(300, hz - 14, 60, 18, th.far); ell(330, hz - 14, 40, 26, th.farDark); R(240, hz - 14, 80, 3, th.sea[0]); R(196, hz - 4, 124, 4, th.line); }
  } else {
    R(0, hz - 4, W, 4, th.far);
    for (let i = 0; i < 22; i++) { const x = hash(i + 40) * W, r = 4 + hash(i + 9) * 6; ell(x, hz - 4, r + 3, r, i % 3 ? th.farDark : th.far); }
  }
}

// Sky, far land, ground and the middle distance of a city or of the countryside.
// op: { terrain, setting ('city' | 'countryside'), light (a LIGHTS name) }
function landscape(th, op, t) {
  const hz = LAY.hz, night = op.light === 'night', k = Math.max(0, ['dawn', 'morning', 'noon', 'afternoon', 'golden', 'dusk'].indexOf(op.light));
  sky(th, hz);
  if (night) { for (let i = 0; i < 40; i++) R(hash(i + 60) * W, hash(i + 61) * (hz - 30), 1, 1, P.white); ell(262, 26, 9, 9, P.white); ell(258, 23, 8, 8, th.sky[0]); }
  else sun(th, 196 + k * 22, [60, 34, 20, 26, 44, 68][k], 10);
  clouds(th, t, [14, 40], 3);
  farLand(th, op.terrain, hz);
  ground(th, hz);
  if (op.setting === 'city') {
    // neighbouring buildings, kept pale so the home stands out, and a paved street in front
    [[178, 30, 62, 0], [206, 40, 86, 1], [244, 26, 54, 0], [268, 34, 74, 1], [300, 24, 60, 0]].forEach(([x, w, h, a], n) => {
      const top = 150 - h;
      R(x, top, w, h, a ? th.far2 : th.far); R(x, top, w, 2, th.farDark); R(x + w - 3, top, 3, h, th.farDark);
      for (let j = 8; j < h - 10; j += 13) for (let i = 4; i < w - 8; i += 9) R(x + i, top + j, 4, 6, hash(n * 13 + i + j) > 0.4 ? P.navy : P.yellow);
    });
    R(0, 150, 8, 10, th.farDark); R(240, 132, 1, 20, P.dark); R(232, 134, 17, 1, P.dark); line(0, 128, 240, 134, P.dark); line(240, 134, W, 126, P.dark);
    R(0, 150, W, 50, P.grey); R(0, 150, W, 1, P.slate); R(0, 196, W, 4, P.slate);
    for (let i = 0; i < W; i += 22) R(i + 6, 150, 1, 46, P.lightsky);
    R(0, 172, W, 1, P.lightsky);
  } else {
    // fields, a path to the door and a couple of trees
    for (let j = 0; j < 5; j++) R(186, hz + 6 + j * 6, 134, 2, j % 2 ? th.patch : th.patch2 || th.patch);
    R(180, hz + 4, 2, 32, th.groundDark); R(180, hz + 36, 140, 2, th.groundDark);
    tree(th.tree, 296, hz + 62, th); tree(th.tree, 226, hz + 44, th);
    for (let i = 0; i < 34; i++) R(96 + i * 1.2, 166 + i, 22 + i * 0.5, 1, th.line);
  }
}

// --- light: one treatment per stage of life, laid over the finished picture -----------------
const LIGHTS = {
  dawn: { tint: [255, 214, 200], k: 0.45 }, morning: { tint: [255, 240, 214], k: 0.3 }, noon: null,
  afternoon: { tint: [255, 228, 176], k: 0.35 }, golden: { tint: [255, 190, 130], k: 0.55 },
  dusk: { tint: [190, 140, 180], k: 0.7 }, night: { tint: [70, 90, 160], k: 1 },
};
const STAGES = ['childhood', 'adolescence', 'young adulthood', 'midlife', 'later life', 'old age'];
const STAGE_LIGHT = ['dawn', 'morning', 'noon', 'afternoon', 'golden', 'dusk'];
// Recolours the whole canvas: the stage's light, and a grey year on top when asked.
function treat(light, grey) {
  const L = LIGHTS[light];
  if (!g.getImageData || (!L && !grey)) return;
  const im = g.getImageData(0, 0, W, H), d = im.data, cache = new Map();
  for (let i = 0; i < d.length; i += 4) {
    const key = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    let v = cache.get(key);
    if (!v) {
      v = [d[i], d[i + 1], d[i + 2]];
      if (grey) { const y = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]; v = v.map(c => c + (y - c) * 0.8); }
      if (L) v = v.map((c, n) => c * (1 - L.k) + c * L.tint[n] / 255 * L.k);
      v = v.map(Math.round); cache.set(key, v);
    }
    d[i] = v[0]; d[i + 1] = v[1]; d[i + 2] = v[2];
  }
  g.putImageData(im, 0, 0);
}
