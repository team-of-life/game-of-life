// JOB SCENES: ten common jobs, plus studying in a classroom.
// Each scene keeps its per-region signature details in a small table keyed by th.base (a region added later borrows an older region's row).

// ---------------------------------------------------------------------------
// FARMER
// ---------------------------------------------------------------------------
const FARM = {
  wa: { crop: 'maize', fit: {}, n: 'maize rows, hand hoe' },
  ne: { crop: 'potato', fit: { hat: 'cap', hatCol: P.navy }, n: 'potato field under the mountains' },
  sea: { crop: 'rice', fit: { hat: 'straw' }, n: 'flooded rice paddy, straw hat' },
  na: { crop: 'maize', fit: { hat: 'cap', hatCol: P.red, pattern: 'overalls', bottom: P.blue }, barn: true, tractor: true, n: 'corn field, red barn, tractor' },
  ee: { crop: 'sunflower', fit: { hat: 'cap', hatCol: P.slate }, n: 'sunflower field' },
  ru: { crop: 'wheat', fit: { hat: 'cap', hatCol: P.slate, coat: false, top: P.cream, topAlt: P.red, pattern: 'embroid' },
        season: { ground: P.olive, groundDark: P.moss, fol: P.green, folDark: P.moss, sky: [P.lilac, P.palelilac, P.cream] }, n: 'summer wheat field, birches in leaf' },
  cn: { crop: 'tea', fit: { hat: 'straw' }, n: 'tea bushes, straw hat' },
};
function crop(type, x, by, gr, sw = 0) {
  if (gr < 0.08) { R(x - 2, by - 2, 4, 2, P.wood); return; }
  if (type === 'maize') {
    const h = Math.round(36 * gr);
    R(x, by - h, 2, h, P.green);
    R(x - 5, by - Math.round(h * 0.4), 5, 2, P.moss); R(x + 2, by - Math.round(h * 0.6), 6, 2, P.moss); R(x - 4 + sw, by - Math.round(h * 0.85), 4, 2, P.green);
    if (gr > 0.8) { R(x + 2, by - Math.round(h * 0.5) - 6, 3, 7, P.yellow); R(x - 1 + sw, by - h - 3, 4, 3, P.wheat); }
  } else if (type === 'potato') {
    ell(x, by - Math.round(4 * gr), Math.round(9 * gr), Math.max(1, Math.round(5 * gr)), P.green);
    ell(x + 2, by - Math.round(3 * gr), Math.round(5 * gr), Math.max(1, Math.round(3 * gr)), P.darkgreen);
    if (gr > 0.8) { R(x - 4, by - 8, 2, 2, P.white); R(x + 3 + sw, by - 9, 2, 2, P.white); }
  } else if (type === 'rice') {
    const h = Math.round(14 * gr);
    for (let k = -2; k <= 2; k++) R(x + k * 2 + (Math.abs(k) === 2 ? sw : 0), by - h + Math.abs(k) * 2, 1, Math.max(1, h - Math.abs(k) * 2), k % 2 ? P.green : P.lime);
  } else if (type === 'sunflower') {
    const h = Math.round(40 * gr);
    R(x, by - h, 2, h, P.moss); R(x - 5, by - Math.round(h * 0.45), 5, 3, P.green); R(x + 2, by - Math.round(h * 0.65), 5, 3, P.green);
    if (gr > 0.7) { ell(x + 1 + sw, by - h, 6, 6, P.yellow); ell(x + 1 + sw, by - h, 3, 3, P.darkwood); }
  } else if (type === 'wheat') {
    const h = Math.round(26 * gr);
    for (let k = -1; k <= 2; k++) {
      const s = k > 0 ? sw : 0;
      R(x + k * 3 + s, by - h + Math.abs(k), 1, Math.max(1, h - Math.abs(k)), P.gold);
      if (gr > 0.7) R(x + k * 3 - 1 + s, by - h + Math.abs(k) - 4, 2, 6, P.wheat);
    }
  } else {
    ell(x, by - Math.round(6 * gr), Math.round(11 * gr), Math.max(1, Math.round(7 * gr)), P.darkgreen);
    ell(x - 2, by - Math.round(8 * gr), Math.round(7 * gr), Math.max(1, Math.round(3 * gr)), P.moss);
    if (gr > 0.8) { R(x - 5, by - 12, 2, 2, P.lime); R(x + 2 + sw, by - 13, 2, 2, P.lime); R(x + 6, by - 9, 2, 2, P.lime); }
  }
}
function barn(x, by) {
  R(x + 64, by - 52, 14, 52, P.grey); ell(x + 71, by - 52, 7, 4, P.slate); R(x + 67, by - 52, 2, 52, P.white);
  R(x, by - 34, 60, 34, P.red);
  for (let i = 0; i < 18; i++) { const w = Math.min(68, 20 + i * 3); R(x + 30 - w / 2, by - 52 + i, w, 1, P.dark); }
  R(x + 20, by - 22, 20, 22, P.white); R(x + 22, by - 20, 16, 20, P.red);
  line(x + 22, by - 20, x + 37, by - 1, P.white); line(x + 37, by - 20, x + 22, by - 1, P.white);
  R(x + 26, by - 32, 8, 6, P.white);
}
addScene('work_farm', { cat: 'Work', title: 'Farmer', dur: 6, still: 4.4, notes: noteMap(FARM),
  draw(th0, t) {
    const fp = FARM[th0.base], th = fp.season ? U(th0, fp.season) : th0, hz = 96;
    sky(th, hz); sun(th, 276, 26); clouds(th, t, [12, 40], 5); backdrop(th, hz); ground(th, hz);
    tree(th.tree, 22, hz + 20, th);
    if (fp.barn) barn(226, hz + 22);
    const paddy = fp.crop === 'rice', sw = Math.round(Math.sin(t * 2.2));
    R(0, 122, W, 78, paddy ? th.sea[0] : P.darkwood);
    if (paddy) { R(0, 122, W, 3, th.groundDark); for (let i = 0; i < 24; i++) R(wrap(hash(i) * W + Math.floor(t * 3), W), 128 + hash(i + 5) * 68, 6, 1, th.sea[2]); }
    else for (let j = 0; j < 6; j++) R(0, 126 + j * 13, W, 3, P.wood);
    if (fp.tractor) vehicle(wrap(t * 16 + 150, 420) - 80, 152, { type: 'tractor', body: P.green }, t, th.people[0], { spin: 1 });
    for (let i = 0; i < 16; i++) crop(fp.crop, 8 + i * 21, 142, 1, sw);
    for (let i = 0; i < 16; i++) crop(fp.crop, 18 + i * 21, 164, 1, -sw);
    for (let i = 0; i < 8; i++) crop(fp.crop, 140 + i * 22, 192, clamp((t - 0.6 - i * 0.45) / 2.2), sw);
    const done = t > 5.2, strike = Math.floor(t * 2.5) % 2;
    const p = person(96, 192, U(th.people[1], fp.fit), { dir: 1, armR: done ? 'up' : strike ? 'diag' : 'fwd', armL: done ? 'up' : 'down' });
    if (done) { R(120, 150, 2, 42, P.wood); R(116, 148, 10, 3, P.slate); return; }
    const h = p.hands.R;
    if (strike) { line(h.x - 2, h.y + 4, h.x + 8, h.y - 22, P.wood); line(h.x - 1, h.y + 4, h.x + 9, h.y - 22, P.wood); R(h.x + 6, h.y - 25, 9, 3, P.slate); }
    else {
      line(h.x - 6, h.y - 10, h.x + 12, h.y + 10, P.wood); line(h.x - 5, h.y - 10, h.x + 13, h.y + 10, P.wood); R(h.x + 11, h.y + 8, 3, 8, P.slate);
      R(h.x + 17, h.y + 13, 2, 2, P.wood); R(h.x + 21, h.y + 10, 2, 2, P.wood);
    }
  } });

// ---------------------------------------------------------------------------
// MARKET VENDOR
// ---------------------------------------------------------------------------
const SHOP = {
  wa: { awn: [P.orange, P.yellow], goods: [P.orange, P.green, P.red], n: 'fruit stall: mangoes, plantain, tomatoes' },
  ne: { awn: [P.navy, P.white], goods: [P.grey, P.wheat, P.red], n: 'harbour stall: fish, bread, apples' },
  sea: { awn: [P.pink, P.cream], goods: [P.lime, P.yellow, P.red], n: 'street market: limes, bananas, chillies' },
  na: { awn: [P.red, P.white], goods: [P.orange, P.wheat, P.green], n: "farmers' market: pumpkins, corn, apples" },
  ee: { awn: [P.moss, P.cream], goods: [P.red, P.wheat, P.purple], n: 'town market: peppers, bread, plums' },
  ru: { awn: [P.blue, P.white], goods: [P.red, P.gold, P.cream], n: 'winter market: berries, honey, cheese' },
  cn: { awn: [P.red, P.gold], goods: [P.green, P.white, P.orange], steam: true, n: 'street stall: greens, steamed buns, oranges' },
};
addScene('work_shop', { cat: 'Work', title: 'Market vendor', dur: 6, still: 3, notes: noteMap(SHOP),
  draw(th, t) {
    const sp = SHOP[th.base], hz = 96, by = 190, x0 = 52, x1 = 220;
    sky(th, hz); sun(th, 40, 26); clouds(th, t, [12, 40], 5); backdrop(th, hz); ground(th, hz);
    tree(th.tree, 292, hz + 30, th);
    R(x0 + 2, 100, 3, 90, P.darkwood); R(x1 - 5, 100, 3, 90, P.darkwood);
    const give = t > 2.4 && t < 3.6, paid = t >= 3.6, walk = t < 2.2;
    ell(82, by, 12, 2, th.groundDark);
    const v = person(82, by, th.people[0], { dir: 1, armR: give ? 'out' : 'down', armL: t > 4.8 ? 'up' : 'down' });
    R(x0, 172, x1 - x0, 18, P.wood); R(x0, 172, x1 - x0, 2, P.sand);
    for (let i = 14; i < x1 - x0; i += 18) R(x0 + i, 174, 1, 16, P.darkwood);
    sp.goods.forEach((c, n) => {
      const cx = 110 + n * 36;
      R(cx, 160, 32, 12, P.darkwood); R(cx + 1, 161, 30, 1, P.wood);
      for (let i = 0; i < 4; i++) ell(cx + 5 + i * 7, 158, 4, 4, c);
      for (let i = 0; i < 3; i++) ell(cx + 9 + i * 7, 152, 4, 4, c);
      for (let i = 0; i < 4; i++) R(cx + 3 + i * 7, 156, 2, 1, P.cream);
    });
    if (sp.steam) steam(164, 146, t, 4);
    R(x0 - 8, 96, x1 - x0 + 16, 3, P.darkwood);
    for (let i = 0; i < 8; i++) { R(x0 - 8 + i * 23, 99, 23, 14, sp.awn[i % 2]); ell(x0 + 3 + i * 23, 113, 11, 4, sp.awn[i % 2]); }
    const cx = Math.round(lerp(350, 250, t / 2.2));
    ell(cx, by, 12, 2, th.groundDark);
    const c = person(cx, by - walkBob(t, walk), th.people[1], { dir: -1, step: walkStep(t, walk), armL: give ? 'out' : 'down', armR: t > 4.8 ? 'up' : 'down' });
    if (give) { const k = (t - 2.4) / 1.2; ell(lerp(v.hands.R.x, c.hands.L.x, k), v.hands.R.y - Math.sin(k * Math.PI) * 14, 4, 4, sp.goods[0]); }
    if (paid) { const h = c.hands.L; R(h.x - 5, h.y + 1, 10, 10, P.sand); R(h.x - 3, h.y - 1, 6, 2, P.wood); ell(h.x, h.y + 1, 3, 2, sp.goods[0]); }
    if (t > 3.6 && t < 4.6) { const k = t - 3.6; ell(lerp(226, 104, k), 160 - Math.sin(k * Math.PI) * 22, 3, 3, P.gold); }
    if (t > 4.6) bubble(82, v.hy - 4, 'coin', t);
  } });

// ---------------------------------------------------------------------------
// CONSTRUCTION WORKER
// ---------------------------------------------------------------------------
const BUILD = {
  wa: { scaf: P.wood, mat: { wall: P.grey, wallAlt: P.slate, tex: 'brick' }, n: 'cement blocks, timber scaffold' },
  ne: { scaf: P.slate, n: 'red timber cladding, steel scaffold' },
  sea: { scaf: P.sand, bamboo: true, n: 'timber wall, bamboo scaffold' },
  na: { scaf: P.slate, n: 'clapboard siding, steel scaffold' },
  ee: { scaf: P.slate, mat: { wall: P.laterite, wallAlt: P.sand, tex: 'brick' }, n: 'red brick, steel scaffold' },
  ru: { scaf: P.slate, n: 'log walls, steel scaffold' },
  cn: { scaf: P.sand, bamboo: true, n: 'grey brick, bamboo scaffold' },
};
addScene('work_build', { cat: 'Work', title: 'Construction worker', dur: 6, still: 3.4, notes: noteMap(BUILD),
  draw(th, t) {
    const bp = BUILD[th.base], hz = 96, by = 190, mat = U(th.house, bp.mat), alt = mat.wallAlt || P.grey;
    sky(th, hz); sun(th, 276, 26); clouds(th, t, [12, 40], 5); backdrop(th, hz); ground(th, hz);
    // tower crane
    const cx = 60;
    R(cx, 14, 6, hz + 26, P.gold); for (let j = 16; j < hz + 32; j += 8) line(cx, j, cx + 5, j + 7, P.darkwood);
    R(cx - 30, 14, 170, 4, P.gold); for (let i = cx - 28; i < cx + 138; i += 8) R(i, 18, 1, 3, P.darkwood);
    R(cx - 30, 18, 16, 10, P.slate); R(cx - 2, 20, 10, 10, P.gold); R(cx, 22, 6, 5, P.lightsky); R(cx + 2, 6, 2, 8, P.gold);
    const tx = cx + 64 + Math.round(Math.sin(t * 0.8) * 30), ly = 40 + Math.round(clamp(t / 5) * 30);
    R(tx - 3, 18, 6, 3, P.dark); R(tx, 21, 1, ly - 21, P.dark); R(tx - 9, ly, 18, 10, mat.wall); R(tx - 9, ly + 4, 18, 1, alt); R(tx - 10, ly + 10, 20, 2, P.wood);
    // scaffold, then the wall growing in front of it
    const wx = 152, ww = 150, rows = 12, rh = 6, prog = clamp(t / 4.8) * rows, full = Math.floor(prog), frac = prog - full;
    [wx - 6, wx + 70, wx + ww + 2].forEach(px => { R(px, 104, 3, 86, bp.scaf); if (bp.bamboo) for (let j = 110; j < 190; j += 12) R(px - 1, j, 5, 1, P.wood); });
    R(wx - 10, 148, ww + 18, 3, bp.bamboo ? P.sand : P.wood); R(wx - 10, 110, ww + 18, 2, bp.scaf);
    line(wx - 5, 148, wx + 70, 112, bp.scaf); line(wx + 71, 148, wx + ww + 2, 112, bp.scaf);
    g.save(); g.beginPath(); g.rect(wx, by - full * rh, ww, full * rh);
    if (full < rows) g.rect(wx, by - (full + 1) * rh, Math.round(ww * frac), rh);
    g.clip(); wallTex(wx, by - rows * rh, ww, rows * rh, mat); g.restore();
    if (prog > 9.5) { R(wx + 92, 136, 30, 28, mat.frame || P.white); R(wx + 94, 138, 26, 24, P.navy); R(wx + 106, 138, 2, 24, mat.frame || P.white); }
    const done = t > 5, lay = Math.floor(t * 3) % 2;
    if (done) { R(wx + ww - 22, by - 90, 2, 18, P.darkwood); R(wx + ww - 20, by - 90, 12, 7, th.livery.stripe); star(wx + ww - 30, by - 84); }
    // brick pile and the two workers
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - j; i++) { R(78 + i * 10 + j * 5, by - 5 - j * 5, 9, 4, mat.wall); R(78 + i * 10 + j * 5, by - 2 - j * 5, 9, 1, alt); }
    const walk = t < 3, bx = Math.round(lerp(-60, 22, t / 3));
    const w2 = U(th.people[0], { hat: 'hardhat', hatCol: P.white, hatAlt: P.grey, top: P.orange, pattern: 'hivis', coat: false, skirt: false, sleeve: null });
    const q = person(bx, by - walkBob(t, walk), w2, { dir: 1, step: walkStep(t, walk), armR: 'fwd' });
    const hx = q.hands.R.x, hy = q.hands.R.y;
    line(hx, hy, hx + 12, hy + 5, P.dark);
    ell(hx + 24, hy - 3, 10, 4, mat.wall);
    for (let i = 0; i < 10; i++) R(hx + 10 + Math.round(i / 2), hy - 3 + i, 28 - i, 1, P.slate);
    R(hx + 28, hy + 7, 2, 6, P.dark); R(hx + 14, hy + 7, 2, by - hy - 7, P.dark); wheel(hx + 30, by - 5, 5, t, walk);
    const w1 = U(th.people[1], { hat: 'hardhat', hatCol: P.yellow, hatAlt: P.gold, top: P.orange, pattern: 'hivis', coat: false, sleeve: null });
    const p = person(128, by, w1, { dir: 1, armR: done ? 'up' : lay ? 'diag' : 'fwd', armL: done ? 'up' : 'down' });
    if (!done) { const h = p.hands.R; R(h.x + 1, h.y - 2, 9, 4, mat.wall); R(h.x + 1, h.y + 1, 9, 1, alt); }
  } });

// ---------------------------------------------------------------------------
// FACTORY WORKER
// ---------------------------------------------------------------------------
const FACT = {
  wa: { prod: 'cloth', n: 'textile mill, printed cloth' }, ne: { prod: 'can', n: 'fish cannery' }, sea: { prod: 'shirt', n: 'garment factory' },
  na: { prod: 'engine', n: 'car parts plant' }, ee: { prod: 'bottle', n: 'bottling plant' }, ru: { prod: 'ingot', n: 'steel works, hot ingots' },
  cn: { prod: 'phone', n: 'electronics assembly line' },
};
function product(kind, x, y, fin) {
  if (kind === 'cloth') { R(x - 8, y - 9, 16, 9, fin ? P.orange : P.cream); if (fin) { R(x - 8, y - 7, 16, 2, P.yellow); R(x - 8, y - 3, 16, 2, P.green); } ell(x - 8, y - 5, 2, 4, P.sand); }
  else if (kind === 'can') { R(x - 5, y - 11, 10, 11, P.grey); R(x - 5, y - 12, 10, 1, P.white); if (fin) { R(x - 5, y - 8, 10, 5, P.red); R(x - 2, y - 7, 4, 3, P.white); } }
  else if (kind === 'shirt') { const c = fin ? P.pink : P.white; R(x - 5, y - 11, 10, 11, c); R(x - 9, y - 11, 4, 5, c); R(x + 5, y - 11, 4, 5, c); R(x - 2, y - 11, 4, 2, P.grey); if (fin) R(x - 3, y - 6, 6, 3, P.purple); }
  else if (kind === 'engine') { R(x - 8, y - 12, 16, 12, P.grey); R(x - 6, y - 15, 12, 3, P.white); if (fin) { R(x - 6, y - 10, 4, 4, P.red); R(x + 2, y - 10, 4, 4, P.yellow); R(x - 10, y - 6, 2, 4, P.black); R(x + 8, y - 6, 2, 4, P.black); } }
  else if (kind === 'bottle') { const c = fin ? P.moss : P.lightsky; R(x - 3, y - 12, 6, 12, c); R(x - 1, y - 17, 2, 5, c); if (fin) { R(x - 1, y - 18, 2, 2, P.red); R(x - 3, y - 8, 6, 4, P.cream); } }
  else if (kind === 'ingot') { for (let i = 0; i < 6; i++) R(x - 6 - i / 2, y - 6 + i, 12 + i, 1, fin ? P.grey : P.orange); R(x - 5, y - 6, 10, 1, fin ? P.white : P.yellow); }
  else { R(x - 5, y - 13, 10, 13, P.black); R(x - 4, y - 12, 8, 10, fin ? P.cyan : P.slate); if (fin) R(x - 3, y - 11, 3, 3, P.white); }
}
addScene('work_factory', { cat: 'Work', title: 'Factory worker', dur: 6, still: 3.1, notes: noteMap(FACT),
  draw(th, t) {
    const fp = FACT[th.base], f = Math.floor(t * 4) % 2;
    interior(th, t, { pattern: null, wall: P.grey, trim: P.dark, floor: P.dark, floorAlt: P.black, floorStyle: 'tile', curtain: null, window: { x: 150, y: 16, w: 150, h: 44 } });
    for (let i = 0; i < W; i += 16) { R(i, 145, 8, 3, P.yellow); R(i + 8, 145, 8, 3, P.black); }
    // machine
    R(20, 0, 12, 58, P.dark); R(22, 0, 3, 58, P.slate);
    R(0, 58, 88, 134, P.slate); R(0, 58, 88, 4, P.dark); R(84, 58, 4, 134, P.dark);
    R(10, 70, 66, 40, P.dark);
    [P.red, P.yellow, P.green].forEach((c, i) => R(16 + i * 12, 76, 8, 8, (t > 5.4 ? i === 2 : (Math.floor(t * 3) + i) % 3 === 0) ? c : P.black));
    ell(62, 86, 9, 9, P.white); line(62, 86, 62 + Math.round(Math.cos(t * 3) * 6), 86 - Math.abs(Math.round(Math.sin(t * 3) * 6)), P.red);
    R(14, 96, 34, 8, P.black); R(15, 97, Math.round(32 * clamp(t / 5.4)), 6, P.green);
    ell(30, 132, 13, 13, P.grey); ell(30, 132, 5, 5, P.dark); if (f) R(18, 131, 24, 2, P.dark); else R(29, 120, 2, 24, P.dark);
    ell(60, 140, 8, 8, P.grey); ell(60, 140, 3, 3, P.dark); if (f) R(59, 133, 2, 14, P.dark); else R(53, 139, 14, 2, P.dark);
    R(64, 152, 30, 22, P.dark); R(68, 156, 26, 16, P.black);
    // worker stands behind the belt
    const o = U(IN(th.people[1]), { pattern: 'overalls', bottom: P.blue, hat: 'hardhat', hatCol: P.yellow, hatAlt: P.gold });
    const p = person(196, 192, o, { armL: 'bent', armR: f ? 'bent' : 'fwd' });
    R(80, 172, 240, 7, P.black); for (let i = 0; i < 20; i++) R(80 + wrap(i * 12 + Math.floor(t * 30), 240), 174, 5, 2, P.slate);
    R(80, 179, 240, 2, P.grey); [100, 164, 228, 292].forEach(lx => R(lx, 181, 4, 19, P.slate));
    for (let i = 0; i < 5; i++) {
      const px = Math.round(92 + wrap(i * 52 + t * 30, 260));
      if (px < 318) product(fp.prod, px, 172, px > 196);
      if (Math.abs(px - 198) < 7) star(206, 160, P.white);
    }
    if (t > 5.4) bubble(196, p.hy - 2, 'check', t);
  } });

// ---------------------------------------------------------------------------
// DRIVER  (the vehicle table is reused by the mechanic scene)
// ---------------------------------------------------------------------------
const DRIVE = {
  wa: { v: { type: 'box', len: 112, body: P.yellow, band: P.green, band2: P.red, rack: true }, road: 'dirt', label: 'minibus', n: 'painted minibus with roof luggage' },
  ne: { v: { type: 'truck', len: 150, body: P.blue, cargo: P.white, cargoAlt: P.grey }, label: 'container truck', n: 'container truck on a mountain road' },
  sea: { v: { type: 'tuktuk', body: P.blue, roof: P.yellow }, label: 'three-wheel taxi', n: 'three-wheel taxi' },
  na: { v: { type: 'car', body: P.yellow, sign: true }, label: 'yellow taxi', n: 'yellow taxi' },
  ee: { v: { type: 'box', len: 150, body: P.cream, band: P.red, poles: true }, label: 'trolleybus', n: 'trolleybus under its wires' },
  ru: { v: { type: 'truck', len: 140, body: P.orange, cargo: P.slate, cargoAlt: P.dark, bed: true, load: P.white }, road: 'snow', label: 'dump truck', n: 'dump truck on a winter road' },
  cn: { v: { type: 'scooter', body: P.sky, cargo: P.yellow, cargoAlt: P.red }, label: 'delivery scooter', n: 'delivery scooter' },
};
const vlen = vp => ({ car: 103, tuktuk: 76, scooter: 62, tractor: 68 }[vp.type] || vp.len);
addScene('work_drive', { cat: 'Work', title: 'Driver', dur: 6, still: 2, notes: noteMap(DRIVE),
  draw(th, t) {
    const dp = DRIVE[th.base], hz = 104, gy = 186;
    const d = 70 * (t - Math.pow(Math.max(0, t - 4), 2) / 4), moving = t < 5.8;       // eases to a stop at 6 s
    sky(th, hz); sun(th, 276, 26); clouds(th, t, [12, 40], 5); backdrop(th, hz, d * 0.12); ground(th, hz);
    house(Math.round(330 - d * 0.6), 166, th.house, t);
    for (let k = 0; k < 4; k++) tree(th.tree, wrap(k * 120 + 60 - d * 0.6, 480) - 60, 168, th);
    R(0, 168, W, 32, dp.road === 'dirt' ? th.groundDark : dp.road === 'snow' ? P.lightsky : P.dark);
    R(0, 168, W, 1, dp.road ? th.ground : P.slate);
    if (!dp.road) for (let i = 0; i < 6; i++) R(wrap(i * 64 - d, 384) - 32, 194, 28, 2, P.cream);
    else for (let i = 0; i < 14; i++) R(wrap(hash(i) * 400 - d, 400) - 40, 172 + hash(i + 3) * 26, 8, 1, dp.road === 'snow' ? P.white : th.ground);
    const px = Math.round(252 + (350 - d));
    R(px + 16, 126, 2, 50, P.slate); R(px + 9, 120, 16, 12, P.blue); R(px + 12, 123, 10, 6, P.white);
    person(px, 178, th.people[0], { dir: -1, armL: t > 5 ? 'up' : 'down' });
    const L = vlen(dp.v), vx = Math.round(126 - L / 2), bob = moving ? Math.floor(t * 8) % 2 : 0;
    if (moving) for (let k = 0; k < 2; k++) ell(vx - 8 - k * 9 - Math.floor(t * 8) % 3, gy - 8 - k * 4, 3 + k, 3 + k, P.grey);
    vehicle(vx, gy - bob, dp.v, t, th.people[1], { spin: moving });
  } });

// ---------------------------------------------------------------------------
// TEACHER  and  STUDYING IN A CLASSROOM
// ---------------------------------------------------------------------------
const CLASSROOM = {
  wa: { word: 'ABC', uni: { top: P.yellow, topAlt: P.yellow, pattern: null, bottom: P.darkwood }, n: 'school uniforms, Latin alphabet' },
  ne: { word: 'ABC', n: 'no uniforms, Latin alphabet' },
  sea: { word: 'ABC', uni: { top: P.white, topAlt: P.white, pattern: null, bottom: P.navy }, n: 'white shirt uniforms' },
  na: { word: 'ABC', n: 'no uniforms, Latin alphabet' },
  ee: { word: 'ABC', uni: { top: P.white, topAlt: P.navy, pattern: 'stripe', bottom: P.navy }, n: 'white and navy uniforms' },
  ru: { word: 'AБB', uni: { top: P.white, topAlt: P.dark, pattern: 'jacket', bottom: P.dark }, n: 'Cyrillic alphabet on the board' },
  cn: { word: '人大山', uni: { top: P.blue, topAlt: P.white, pattern: 'jacket', bottom: P.blue }, n: 'tracksuit uniforms, characters on the board' },
};
// n = how many characters are written so far (3 letters, then "2+3="); answer shows the "5"
function board(x, y, w, h, cp, n, answer) {
  R(x, y, w, h, P.darkwood); R(x + 4, y + 4, w - 8, h - 8, P.darkgreen); R(x, y + h, w, 3, P.wood); R(x + 20, y + h - 2, 6, 2, P.white);
  text(cp.word, x + 16, y + 12, P.white, 2, clamp(n, 0, 3));
  text('2+3=', x + 16, y + 42, P.white, 2, clamp(n - 3, 0, 4));
  if (answer) text('5', x + 16 + 48, y + 42, P.yellow, 2);
}
function pupils(th, cp) {
  const a = th.people[0], b = th.people[1], k = th.people[2];
  return [k, U(k, { hair: a.hair, hairStyle: a.hairStyle === 'bun' ? 'long' : a.hairStyle }), U(k, { hair: b.hair, hairStyle: 'short' })].map(o => U(IN(o), cp.uni));
}
function desk(x, w) { R(x, 164, w, 6, P.wood); R(x, 164, w, 1, P.sand); R(x + 3, 170, w - 6, 30, P.darkwood); R(x + 3, 170, w - 6, 2, P.black); }
addScene('work_teach', { cat: 'Work', title: 'Teacher', dur: 6, still: 4.2, notes: noteMap(CLASSROOM),
  draw(th, t) {
    const cp = CLASSROOM[th.base], n = Math.floor((t - 0.4) / 0.45) + 1, asked = t > 3.6, answered = t > 4.8;
    interior(th, t, { pattern: null, curtain: null, window: { x: 14, y: 36, w: 58, h: 62 } });
    board(92, 36, 168, 76, cp, n, answered);
    const p = person(286, 170, IN(th.people[0]), { dir: -1, armL: answered ? 'down' : 'diag', armR: answered ? 'up' : 'down' });
    if (!answered) {
      const k = clamp(n, 1, 7), tx = k <= 3 ? 108 + (k - 1) * 12 + 5 : 108 + (k - 4) * 12 + 5, ty = k <= 3 ? 64 : 94;
      line(p.hands.L.x, p.hands.L.y, Math.min(tx + 40, 256), ty, P.sand);
    } else star(182, 70);
    [24, 124, 224].forEach(dx => { R(dx, 168, 72, 4, P.wood); R(dx + 2, 172, 68, 28, P.darkwood); });
    pupils(th, cp).forEach((o, i) => person(60 + i * 100, 198, o, { back: true, child: true, sit: true, legs: false, armR: i === 1 && asked ? 'up' : 'down' }));
    if (asked && !answered) bubble(160, 170, 'bulb', t);
  } });
addScene('study_class', { cat: 'Study', title: 'In the classroom', dur: 6, still: 4, notes: noteMap(CLASSROOM),
  draw(th, t) {
    const cp = CLASSROOM[th.base], kids = pupils(th, cp), blink = Math.floor(t * 2) % 5 === 0 ? 'closed' : null;
    const think = t > 1.4 && t < 3.2, idea = t >= 3.2, up = t > 3.8;
    interior(th, t, { pattern: null, curtain: null, window: { x: 238, y: 30, w: 62, h: 62 } });
    board(40, 28, 168, 76, cp, 7, t > 4.6);
    person(48, 160, kids[1], { child: true, sit: true, legs: false, armL: 'bent', armR: 'bent', dir: idea ? 1 : 0, eyes: blink });
    person(272, 160, kids[2], { child: true, sit: true, legs: false, armL: 'bent', armR: 'bent', dir: idea ? -1 : 0 });
    const s = person(160, 160, kids[0], { child: true, sit: true, legs: false, armL: 'bent', armR: up ? 'up' : 'bent', dir: think ? 1 : 0 });
    desk(8, 82); desk(232, 82); desk(108, 104);
    [[20, 56], [244, 56], [136, 48]].forEach(([bx, bw]) => { R(bx, 165, bw, 4, P.white); R(bx + bw / 2, 165, 1, 4, P.grey); for (let i = 4; i < bw / 2 - 4; i += 4) R(bx + i, 166, 2, 1, P.grey); });
    if (!up && !think) R(s.hands.R.x + 1 + Math.floor(t * 8) % 2, s.hands.R.y - 7, 1, 8, P.yellow);
    if (think) bubble(160, s.hy - 2, 'dots', t);
    if (idea) { bubble(160, s.hy - 2 - (up ? 10 : 0), 'bulb', t); if (Math.floor(t * 6) % 2) star(182, s.hy - 20); }
  } });

// ---------------------------------------------------------------------------
// NURSE
// ---------------------------------------------------------------------------
const CLINIC = {
  wa: { scrub: P.turq, n: 'turquoise scrubs, printed blanket' }, ne: { scrub: P.sky, n: 'blue scrubs, wool blanket' },
  sea: { scrub: P.pink, n: 'pink scrubs, woven blanket' }, na: { scrub: P.blue, n: 'blue scrubs, city view' },
  ee: { scrub: P.jade, n: 'green scrubs, red blanket' }, ru: { scrub: P.lilac, n: 'lilac scrubs, snow outside' },
  cn: { scrub: P.lightsky, n: 'pale blue scrubs, lattice window' },
};
addScene('work_health', { cat: 'Work', title: 'Nurse', dur: 6, still: 3, notes: noteMap(CLINIC),
  draw(th, t) {
    const cp = CLINIC[th.base], rug = th.room.rug, pt = th.people[1], awake = t > 4;
    interior(th, t, { pattern: null, wall: P.white, trim: P.grey, dado: cp.scrub, floor: P.lightsky, floorAlt: P.grey, floorStyle: 'tile', curtain: null, window: { x: 224, y: 22, w: 76, h: 62 } });
    ell(164, 36, 14, 14, P.blue); ell(164, 36, 12, 12, P.white); R(161, 28, 6, 16, P.blue); R(156, 33, 16, 6, P.blue);
    R(92, 50, 40, 28, P.black); R(94, 52, 36, 24, P.darkgreen);
    for (let i = 0; i < 36; i++) { const ph = (i + Math.floor(t * 20)) % 18; R(94 + i, 64 + (ph === 6 ? -7 : ph === 7 ? 6 : ph === 8 ? -2 : 0), 1, 1, P.lime); }
    R(110, 78, 4, 6, P.slate);
    R(12, 84, 2, 104, P.grey); R(6, 84, 14, 2, P.grey); R(8, 88, 10, 14, P.lightsky); R(8, 88, 10, 3, P.white); line(13, 102, 13, 126, P.grey); line(13, 126, 40, 152, P.grey);
    R(20, 130, 4, 58, P.grey); R(154, 146, 4, 42, P.grey);
    R(24, 158, 130, 10, P.white); R(24, 168, 130, 4, P.grey); R(28, 172, 3, 16, P.slate); R(148, 172, 3, 16, P.slate); ell(29, 190, 3, 3, P.dark); ell(149, 190, 3, 3, P.dark);
    R(28, 148, 32, 11, P.white); R(28, 157, 32, 2, P.lightsky);
    ell(46, 146, 8, 7, pt.skin); R(38, 139, 14, 5, pt.hair); R(38, 141, 3, 6, pt.hair);
    if (awake) { R(46, 145, 2, 2, P.black); R(51, 145, 2, 2, P.black); R(47, 150, 5, 1, pt.skin === P.skinD ? P.black : P.laterite); }
    else { R(45, 146, 3, 1, P.black); R(50, 146, 3, 1, P.black); }
    ell(106, 151, 46, 5, rug[0]); R(58, 150, 96, 10, rug[0]); R(58, 150, 7, 10, P.white);
    for (let i = 0; i < 5; i++) R(74 + i * 16, 147, 4, 13, rug[1]);
    const walk = t < 2, check = t >= 2 && t < 4, nx = Math.round(lerp(300, 186, t / 2));
    const fit = U(IN(th.people[0]), { hat: 'scrubcap', hatCol: cp.scrub, top: cp.scrub, topAlt: P.white, pattern: 'scrubs', sleeve: 'short', skirt: false, bottom: cp.scrub, shoes: P.white });
    const n = person(nx, 190 - walkBob(t, walk), fit, { dir: -1, step: walkStep(t, walk), armL: check ? 'fwd' : 'down', armR: t > 4.4 ? 'up' : 'bent' });
    if (t <= 4.4) { const h = n.hands.R; R(h.x - 1, h.y - 7, 10, 12, P.wood); R(h.x, h.y - 5, 8, 9, P.white); R(h.x + 1, h.y - 3, 6, 1, P.grey); R(h.x + 1, h.y, 6, 1, P.grey); R(h.x + 2, h.y - 8, 4, 2, P.slate); }
    if (check && Math.floor(t * 4) % 2) star(n.hands.L.x - 6, n.hands.L.y - 2, P.white);
    if (awake) bubble(46, 134, 'heart', t);
  } });

// ---------------------------------------------------------------------------
// OFFICE WORKER
// ---------------------------------------------------------------------------
const OFFICE = {
  wa: { fit: {}, n: 'print shirt, open collar' }, ne: { fit: {}, n: 'knit sweater' }, sea: { fit: {}, n: 'short-sleeved white shirt' },
  na: { fit: { hat: null, top: P.navy, topAlt: P.red, pattern: 'suit' }, n: 'suit and tie' },
  ee: { fit: { top: P.slate, topAlt: P.blue, pattern: 'suit' }, n: 'grey suit' },
  ru: { fit: { top: P.dark, topAlt: P.red, pattern: 'suit' }, n: 'dark suit, snow outside' },
  cn: { fit: { top: P.white, topAlt: P.red, pattern: 'suit' }, n: 'white shirt and tie' },
};
addScene('work_office', { cat: 'Work', title: 'Office worker', dur: 6, still: 3.4, notes: noteMap(OFFICE),
  draw(th, t) {
    const op = OFFICE[th.base], acc = th.livery.stripe, typing = t < 4.8, f = Math.floor(t * 8) % 4;
    interior(th, t, { pattern: null, wall: P.cream, trim: P.grey, floor: P.slate, floorAlt: P.dark, floorStyle: 'tile', curtain: null, window: { x: 20, y: 18, w: 104, h: 74 } });
    R(0, 112, W, 4, acc);
    ell(160, 36, 13, 13, P.dark); ell(160, 36, 11, 11, P.white);
    line(160, 36, 160 + Math.sin(t * 2.2) * 8, 36 - Math.cos(t * 2.2) * 8, P.black); line(160, 36, 160 + Math.sin(t * 0.3 + 1) * 5, 36 - Math.cos(t * 0.3 + 1) * 5, P.black);
    R(200, 20, 56, 40, P.white); R(200, 20, 56, 4, acc); for (let i = 0; i < 4; i++) R(206, 30 + i * 7, 30 + (i * 13) % 14, 2, P.grey);
    R(286, 170, 20, 20, P.laterite); R(284, 168, 24, 4, P.clay); ell(296, 152, 12, 16, P.green); ell(290, 146, 6, 9, P.moss); ell(302, 158, 5, 8, P.darkgreen);
    R(124, 122, 32, 46, P.dark); R(126, 124, 28, 42, P.slate);
    const p = person(140, 158, U(IN(th.people[1]), op.fit), { sit: true, legs: false, dir: 1, armL: 'bent', armR: typing ? 'bent' : 'up' });
    R(60, 160, 220, 6, P.wood); R(60, 160, 220, 1, P.sand); R(66, 166, 208, 34, P.darkwood); R(66, 166, 208, 2, P.black);
    R(214, 174, 52, 12, P.wood); R(236, 179, 8, 2, P.sand);
    R(124, 157, 32, 4, P.grey); R(125, 158, 30, 1, P.white); if (typing) R(127 + f * 7, 158, 3, 1, P.dark);
    R(186, 116, 62, 40, P.black); R(189, 119, 56, 34, P.navy); R(213, 156, 8, 3, P.dark); R(203, 158, 28, 2, P.dark);
    for (let i = 0; i < 5; i++) { const hgt = Math.round(clamp((t - 0.5 - i * 0.7) / 1.2) * (8 + i * 4)); R(194 + i * 10, 150 - hgt, 7, hgt, i === 4 ? P.green : P.sky); }
    if (!typing) { line(196, 140, 236, 124, P.yellow); R(234, 123, 4, 1, P.yellow); R(237, 123, 1, 4, P.yellow); }
    R(98, 151, 9, 9, P.white); R(107, 153, 3, 5, P.white); R(99, 152, 7, 2, P.darkwood); steam(103, 148, t, 2);
    const done = Math.floor(clamp(t / 4.8) * 6);
    R(66, 158, 26, 2, P.dark); R(252, 158, 26, 2, P.dark);
    for (let i = 0; i < 6 - done; i++) R(68, 156 - i * 2, 22, 2, i % 2 ? P.white : P.grey);
    for (let i = 0; i < done; i++) R(254, 156 - i * 2, 22, 2, i % 2 ? P.white : P.grey);
    if (!typing) bubble(140, p.hy - 2, 'check', t);
  } });

// ---------------------------------------------------------------------------
// COOK
// ---------------------------------------------------------------------------
const COOK = {
  wa: { pan: 'pot', food: P.orange, hat: 'headwrap', n: 'stew pot, headwrap and apron' },
  ne: { pan: 'pan', food: P.grey, n: 'pan-fried fish' },
  sea: { pan: 'wok', food: P.lime, hat: null, n: 'wok over a high flame' },
  na: { pan: 'grill', food: P.darkwood, n: 'burgers on the flat-top grill' },
  ee: { pan: 'pot', food: P.red, n: 'beet soup pot' },
  ru: { pan: 'pan', food: P.wheat, n: 'pancakes flipped in the pan' },
  cn: { pan: 'steamer', food: P.white, n: 'bamboo steamers' },
};
addScene('work_cook', { cat: 'Work', title: 'Cook', dur: 6, still: 2.7, notes: noteMap(COOK),
  draw(th, t) {
    const kp = COOK[th.base], f = Math.floor(t * 6) % 2, px = 198, served = t > 4.8;
    interior(th, t, { pattern: null, floorStyle: 'tile', curtain: null, window: { x: 18, y: 24, w: 62, h: 56 } });
    R(96, 92, 224, 56, P.white); for (let i = 0; i < 224; i += 12) R(96 + i, 92, 1, 56, P.lightsky); for (let j = 0; j < 56; j += 12) R(96, 92 + j, 224, 1, P.lightsky);
    R(108, 50, 196, 3, P.wood); R(116, 53, 2, 6, P.darkwood); R(294, 53, 2, 6, P.darkwood);
    [P.red, P.cream, P.olive, P.gold, P.laterite, P.white].forEach((c, i) => { R(116 + i * 31, 36, 11, 14, c); R(115 + i * 31, 34, 13, 3, P.darkwood); });
    R(108, 70, 196, 1, P.dark);
    R(122, 71, 1, 14, P.slate); ell(122, 88, 4, 4, P.slate);
    R(142, 71, 1, 6, P.slate); ell(142, 84, 8, 8, P.black); R(141, 71, 3, 4, P.black);
    for (let i = 0; i < 5; i++) { R(250 + (i % 2) * 3, 72 + i * 4, 3, 4, P.red); } R(251, 71, 1, 3, P.green);
    for (let i = 0; i < 4; i++) ell(274 + (i % 2) * 3, 75 + i * 5, 3, 3, P.cream);
    R(292, 71, 1, 8, P.slate); R(289, 79, 7, 12, P.grey);
    const hat = 'hat' in kp ? kp.hat : 'chef';
    const fit = U(IN(th.people[0]), { hat, pattern: 'apron', topAlt: P.white, skirt: false });
    const high = kp.pan === 'pot' || kp.pan === 'steamer' || kp.pan === 'wok';
    const p = person(152, 190, fit, { dir: 1, armR: high ? 'diag' : 'out', armL: served ? 'up' : 'down' });
    R(90, 172, 230, 28, P.grey); R(90, 170, 230, 3, P.dark); R(92, 176, 96, 22, P.white); R(138, 176, 1, 22, P.grey); R(134, 184, 2, 5, P.slate); R(141, 184, 2, 5, P.slate);
    R(232, 176, 60, 24, P.slate); R(238, 180, 48, 14, P.black); R(240, 182, 44, 2, P.laterite); R(236, 177, 52, 1, P.grey);
    R(px - 14, 169, 28, 2, P.black);
    const h = p.hands.R;
    if (kp.pan === 'pot') {
      R(px - 10, 167, 3, 2, P.sky); R(px + 7, 167, 3, 2, P.sky);
      R(px - 15, 153, 30, 16, P.slate); R(px - 17, 151, 34, 3, P.dark); R(px - 20, 157, 3, 3, P.dark); R(px + 17, 157, 3, 3, P.dark);
      R(px - 14, 154, 28, 2, kp.food); R(px - 8 + f * 9, 153, 2, 2, P.white); R(px + 4 - f * 6, 152, 2, 2, P.white);
      line(h.x, h.y, px - 4 + f * 5, 158, P.wood); steam(px, 146, t, 4);
    } else if (kp.pan === 'pan' || kp.pan === 'grill') {
      const grill = kp.pan === 'grill', ph = (t % 1.5) / 1.5, up = ph < 0.5 ? Math.sin(ph * 2 * Math.PI) * 22 : 0;
      if (grill) { R(px - 24, 164, 50, 6, P.dark); R(px - 24, 163, 50, 1, P.grey); ell(px - 12, 162, 5, 2, kp.food); ell(px + 14, 162, 5, 2, kp.food); }
      else { R(px - 16, 165, 32, 5, P.black); R(px - 30, 166, 14, 2, P.black); R(px - 8, 168, 3, 2, P.sky); R(px + 5, 168, 3, 2, P.sky); }
      ell(px + 1, 162 - Math.round(up), up > 4 && Math.floor(t * 10) % 2 ? 4 : 8, up > 4 && Math.floor(t * 10) % 2 ? 4 : 2, kp.food);
      line(h.x, h.y, px - 12, 163, P.slate); R(px - 14, 162, 6, 2, P.slate); steam(px + 2, 154, t, 2);
    } else if (kp.pan === 'wok') {
      flame(px - 9, 172, t, 2); flame(px + 9, 172, t + 0.3, 2);
      for (let i = 0; i < 9; i++) R(px - 18 + i * 2, 159 + i, 36 - i * 4, 1, P.black);
      R(px - 30, 159, 12, 2, P.black);
      for (let k = 0; k < 7; k++) { const ph = (t * 1.6 + k * 0.17) % 1; R(px - 12 + k * 4, 157 - Math.round(Math.sin(ph * Math.PI) * 18), 3, 2, k % 3 === 0 ? P.orange : k % 3 === 1 ? kp.food : P.green); }
      line(h.x, h.y, px - 6, 156, P.slate);
    } else {
      R(px - 10, 167, 3, 2, P.sky); R(px + 7, 167, 3, 2, P.sky);
      for (let k = 0; k < 3; k++) { R(px - 14, 159 - k * 10, 28, 9, P.sand); R(px - 14, 162 - k * 10, 28, 1, P.wood); R(px - 14, 166 - k * 10, 28, 1, P.wood); }
      const open = t > 3.6;
      if (open) { [-8, 0, 8].forEach(dx => ell(px + dx, 138, 4, 3, kp.food)); ell(h.x + 6, h.y - 4, 14, 4, P.sand); R(h.x + 4, h.y - 9, 4, 2, P.wood); }
      else { ell(px, 137, 14, 4, P.sand); R(px - 2, 131, 4, 3, P.wood); }
      steam(px, 130, t, 5);
    }
    if (served) { ell(118, 168, 13, 3, P.white); ell(118, 166, 8, 2, kp.food); steam(118, 160, t, 2); if (f) star(134, 152); }
  } });

// ---------------------------------------------------------------------------
// MECHANIC  (repairs the region's vehicle from the driver scene)
// ---------------------------------------------------------------------------
const MECH = Object.fromEntries(Object.entries(DRIVE).map(([k, v]) => [k, { n: 'garage, repairing the ' + v.label }]));
addScene('work_mech', { cat: 'Work', title: 'Mechanic', dur: 6, still: 2.5, notes: noteMap(MECH),
  draw(th, t) {
    const vp = U(DRIVE[th.base].v, { poles: false }), L = vlen(vp), fixed = t > 4.6, f = Math.floor(t * 5) % 2;
    wallTex(0, 0, W, 150, { wall: P.grey, wallAlt: P.slate, tex: 'brick' });
    R(0, 150, W, 50, P.slate); R(0, 150, W, 2, P.dark);
    for (let i = 0; i < 12; i++) R(hash(i) * W, 158 + hash(i + 4) * 38, 10, 1, P.dark);
    windowView(th, { x: 8, y: 30, w: 96, h: 120 }, P.dark, { plain: true });
    for (let j = 0; j < 4; j++) R(4, 22 + j * 5, 104, 5, j % 2 ? P.slate : P.dark);
    R(196, 24, 112, 56, P.wood); R(198, 26, 108, 52, P.sand);
    R(206, 34, 3, 24, P.slate); R(204, 32, 7, 6, P.slate); R(206, 33, 3, 3, P.sand);
    R(223, 40, 3, 22, P.darkwood); R(217, 34, 15, 7, P.dark);
    R(240, 36, 26, 8, P.grey); for (let i = 0; i < 26; i += 3) R(240 + i, 44, 2, 2, P.grey); R(264, 33, 8, 14, P.darkwood);
    R(282, 34, 3, 10, P.red); R(283, 44, 1, 16, P.slate); R(294, 34, 3, 10, P.yellow); R(295, 44, 1, 16, P.slate);
    R(118, 60, 64, 3, P.wood); R(124, 46, 8, 14, P.red); R(136, 44, 8, 16, P.blue); R(150, 50, 10, 10, P.yellow); R(166, 44, 7, 16, P.green);
    R(150, 0, 2, 12, P.dark); for (let i = 0; i < 6; i++) R(144 - i, 12 + i, 14 + i * 2, 1, P.dark); R(144, 18, 14, 3, P.yellow);
    for (let k = 0; k < 3; k++) { ell(298, 186 - k * 9, 15, 5, P.black); ell(298, 185 - k * 9, 7, 2, P.slate); }
    ell(150, 193, 26, 3, P.dark);
    const vx = 200 - L;
    if (fixed) for (let k = 0; k < 3; k++) ell(vx - 8 - k * 9, 176 - k * 5 - Math.floor(t * 6) % 3, 3 + k, 3 + k, P.white);
    const v = vehicle(vx, 188, vp, t, th.people[1], { lights: fixed, empty: true });
    const hooded = vp.type === 'box' || vp.type === 'truck' || vp.type === 'car';
    if (hooded && !fixed) { R(v.front - 24, v.hoodY, 22, 6, P.black); for (let i = 0; i < 22; i++) R(v.front - 26 + i, v.hoodY - i, 4, 3, vp.body); R(v.front - 12, v.hoodY - 2, 1, 4, P.slate); }
    const fit = U(IN(th.people[1]), { pattern: 'overalls', top: P.grey, bottom: P.navy, hat: 'cap', hatCol: P.navy });
    const mx = Math.min(v.front + 26, 262);
    const p = person(mx, 190, fit, { dir: -1, armL: fixed ? 'down' : f ? 'fwd' : 'diag', armR: fixed ? 'up' : 'down' });
    const h = p.hands.L;
    R(h.x - 9, h.y - 1, 10, 2, P.white); R(h.x - 12, h.y - 3, 4, 6, P.white); R(h.x - 12, h.y - 1, 2, 2, P.slate);
    if (!fixed && f) star(h.x - 14, h.y + 2, P.yellow);
    if (fixed) bubble(mx, p.hy - 2, 'check', t);
  } });
