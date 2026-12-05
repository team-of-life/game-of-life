// CORE SCENES: the first five (fishing, flying, football, knitting, home).
const CORE = {
  work: { label: 'Work', title: 'Fishing', draw(th, t) {
    const hz = 92;
    sky(th, hz); sun(th, 268, 30); clouds(th, t, [14, 44], 5); backdrop(th, hz);
    sea(th, hz, t);
    for (let k = 0; k < 6; k++) if ((Math.floor(t * 3) + k) % 2) R(258 + k * 2, hz + 3 + k * 4, 20 - k * 4, 1, th.sun);
    const wy = 160 + Math.round(Math.sin(t * 2)), cx = 150;
    let rod;
    boat(cx, wy, th.boat, t, th, seat => {
      const p = person(seat.x, seat.y, th.fisher, { sit: true, legs: false, dir: 1, armR: 'out' });
      rod = { x: seat.x + 22, y: p.ty + 4 };
    });
    const tipX = rod.x + 62, tipY = rod.y - 44, bobY = 172 + (Math.floor(t * 2) % 2);
    line(rod.x, rod.y, tipX, tipY, P.darkwood); line(rod.x, rod.y - 1, tipX, tipY - 1, P.wood);
    R(rod.x + 4, rod.y - 6, 4, 4, P.slate);
    line(tipX, tipY, tipX, bobY, P.white); R(tipX - 2, bobY, 5, 3, P.red); R(tipX - 2, bobY, 5, 1, P.white);
    R(tipX - 6, bobY + 4, 4, 1, th.sea[2]); R(tipX + 3, bobY + 5, 5, 1, th.sea[2]);
    const p = t % 5;
    if (p < 1) {
      const fx = 22 + p * 30, fy = 186 - Math.sin(p * Math.PI) * 26;
      ell(fx, fy, 7, 3, P.grey); R(fx - 11, fy - 3, 4, 7, P.slate); R(fx + 3, fy - 1, 2, 2, P.black); R(fx - 3, fy - 3, 5, 1, P.slate);
    } else if (p < 1.4) { R(48, 185, 3, 1, P.white); R(58, 185, 3, 1, P.white); R(53, 182, 2, 2, P.white); }
  } },

  travel: { label: 'Travel', title: 'Flying', draw(th, t) {
    const hz = 166;
    sky(th, hz); sun(th, 40, 30); clouds(th, t, [20, 132], 12);
    backdrop(th, hz, t * 6, 0.5);
    R(0, hz, W, H - hz, th.ground);
    for (let k = 0; k < 9; k++) R(wrap(hash(k) * 440 - t * 26, 440) - 70, hz + 4 + hash(k + 9) * 26, 30 + hash(k + 3) * 44, 4, k % 2 ? th.patch : th.patch2);
    for (let k = 0; k < 5; k++) tree(th.tree, wrap(hash(k + 30) * 460 - t * 44, 460) - 50, H + 36 - (k % 2) * 8, th);
    plane(54, 62 + Math.round(Math.sin(t * 1.5) * 2), th.livery);
    cloud(wrap(380 - t * 70, 460) - 70, 138, th.cloud);
    cloud(wrap(140 - t * 95, 520) - 70, 34, th.cloud);
  } },

  sport: { label: 'Hobby', title: 'Football', draw(th, t) {
    const hz = 96, by = 188;
    sky(th, hz); sun(th, 280, 26); clouds(th, t, [12, 40], 5); backdrop(th, hz);
    ground(th, hz);
    tree(th.tree, 30, hz + 26, th); tree(th.tree, 204, hz + 20, th);
    R(0, hz + 34, W, 2, th.line); R(0, H - 6, W, 2, th.line); R(150, hz + 34, 2, H - 6 - hz - 34, th.line);
    const gl = th.goal, gx = 262;
    if (gl.net) { for (let i = 0; i < 12; i++) R(gx + 6 + i * 4, 114, 1, 74, gl.net); for (let j = 0; j < 12; j++) R(gx + 4, 118 + j * 6, 52, 1, gl.net); }
    R(gx + 54, 112, 3, 76, gl.net || gl.post); R(gx, 108, 58, 4, gl.post); R(gx, 108, 4, 80, gl.post);
    const p = (t % 2.4) / 2.4;
    let bx = 132, byy = by - 8;
    if (p >= 0.1 && p < 0.7) { const q = (p - 0.1) / 0.6; bx = 132 + q * 142; byy = by - 8 - 30 * q - Math.sin(q * Math.PI) * 44; }
    else if (p >= 0.7) { bx = 276; byy = by - 8 - Math.max(0, 30 - (p - 0.7) * 260); }
    [56, 110, 232].forEach(sx => ell(sx, by, 12, 2, th.groundDark));
    const cheer = p > 0.7 ? Math.round(Math.abs(Math.sin(t * 10)) * 4) : 0;
    person(56, by - cheer, th.people[2], { child: true, dir: 1, armL: p > 0.7 ? 'up' : 'down', armR: p > 0.7 ? 'up' : 'down' });
    person(110, by, th.people[1], { dir: 1, kick: p < 0.2 });
    const save = p > 0.3 && p < 0.8;
    person(232, by, th.people[0], { dir: -1, armL: save ? 'up' : 'down', armR: save ? 'up' : 'down' });
    ell(bx + 4, byy + 4, 4, 4, th.ball); R(bx + 2, byy + 2, 2, 2, P.black); R(bx + 5, byy + 5, 2, 2, P.black);
  } },

  craft: { label: 'Hobby', title: 'Knitting', draw(th, t) {
    const rp = th.room, fl = 148, f = Math.floor(t * 4) % 2;
    R(0, 0, W, fl, rp.wall);
    if (rp.pattern === 'stripe') for (let i = 0; i < W; i += 12) R(i, 0, 5, fl, rp.wallAlt);
    if (rp.pattern === 'plank') for (let i = 0; i < W; i += 14) R(i, 0, 1, fl, rp.wallAlt);
    if (rp.pattern === 'dots') for (let j = 6; j < fl - 8; j += 12) for (let i = (j % 24 ? 6 : 12); i < W; i += 12) { R(i, j, 2, 2, rp.wallAlt); R(i - 1, j + 1, 4, 1, rp.wallAlt); }
    R(0, fl - 6, W, 6, rp.trim);
    R(0, fl, W, H - fl, rp.floor);
    for (let j = fl + 9; j < H; j += 11) R(0, j, W, 1, rp.floorAlt);
    for (let j = 0, n = 0; j < H - fl; j += 11, n++) for (let i = (n % 2 ? 20 : 50); i < W; i += 60) R(i, fl + j, 1, 10, rp.floorAlt);
    // window with the region outside
    const wx = 22, wy = 20, ww = 86, wh = 72;
    R(wx - 4, wy - 4, ww + 8, wh + 8, rp.trim);
    g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip();
    sky(th, wy + wh - 14, wy); sun(th, wx + 62, wy + 16, 6); backdrop(th, wy + wh - 14, 60, 0.5);
    R(wx, wy + wh - 14, ww, 14, th.ground); R(wx, wy + wh - 14, ww, 1, th.groundDark);
    g.restore();
    if (rp.lattice) { for (let i = 14; i < ww; i += 14) R(wx + i, wy, 2, wh, rp.trim); for (let j = 14; j < wh; j += 14) R(wx, wy + j, ww, 2, rp.trim); }
    else { R(wx + ww / 2 - 1, wy, 3, wh, rp.trim); R(wx, wy + wh / 2 - 1, ww, 3, rp.trim); }
    R(wx - 8, wy + wh + 4, ww + 16, 4, rp.trim);
    if (rp.curtain) { [wx - 12, wx + ww - 4].forEach(c0 => { R(c0, wy - 8, 16, wh + 18, rp.curtain); for (let i = 3; i < 16; i += 5) R(c0 + i, wy - 8, 1, wh + 18, P.grey); }); R(wx - 14, wy - 11, ww + 28, 3, P.darkwood); }
    // wall decoration
    if (rp.wallrug) {
      R(128, 18, 92, 62, rp.rug[2]); R(132, 22, 84, 54, rp.rug[0]); R(136, 26, 76, 46, rp.rug[1]); R(139, 29, 70, 40, rp.rug[0]);
      [154, 174, 194].forEach(cx => { for (let i = -9; i <= 9; i++) R(cx - (9 - Math.abs(i)), 49 + i, (9 - Math.abs(i)) * 2 + 1, 1, i % 3 ? rp.rug[2] : rp.rug[1]); });
      for (let i = 0; i < 92; i += 4) R(128 + i, 80, 2, 4, rp.rug[1]);
    } else {
      ell(172, 44, 13, 13, P.darkwood); ell(172, 44, 11, 11, P.cream);
      R(172, 36, 1, 9, P.black); const a = Math.floor(t) % 12 * Math.PI / 6; line(172, 44, 172 + Math.sin(a) * 7, 44 - Math.cos(a) * 7, P.red);
    }
    roomFeature(rp.feature, 264, 170, t);
    // rug
    const rx = 150, ry = 184;
    ell(rx, ry, 78, 13, rp.rug[2]); ell(rx, ry, 72, 11, rp.rug[0]); ell(rx, ry, 56, 8, rp.rug[1]); ell(rx, ry, 46, 6, rp.rug[0]);
    // seat + person
    const sx = 150;
    let seatY = 164, legs;
    if (rp.seat === 'armchair') {
      R(sx - 20, seatY - 34, 40, 40, rp.seatCol); R(sx - 18, seatY - 36, 36, 2, rp.seatCol);
      R(sx - 26, seatY - 12, 9, 26, rp.seatCol); R(sx + 17, seatY - 12, 9, 26, rp.seatCol);
      R(sx - 27, seatY - 14, 11, 3, rp.seatAlt); R(sx + 16, seatY - 14, 11, 3, rp.seatAlt);
      R(sx - 17, seatY + 2, 34, 8, rp.seatAlt); R(sx - 24, seatY + 14, 4, 4, P.darkwood); R(sx + 20, seatY + 14, 4, 4, P.darkwood);
      for (let j = 0; j < 3; j++) R(sx - 14 + j * 12, seatY - 28, 3, 3, rp.seatAlt);
    } else if (rp.seat === 'sofa') {
      R(sx - 52, seatY - 28, 104, 34, rp.seatCol); R(sx - 50, seatY - 30, 100, 2, rp.seatCol);
      R(sx - 60, seatY - 14, 11, 28, rp.seatCol); R(sx + 49, seatY - 14, 11, 28, rp.seatCol);
      R(sx - 61, seatY - 16, 13, 3, rp.seatAlt); R(sx + 48, seatY - 16, 13, 3, rp.seatAlt);
      R(sx - 49, seatY + 2, 98, 8, rp.seatAlt); R(sx - 1, seatY + 2, 1, 8, rp.seatCol); R(sx - 1, seatY - 28, 1, 30, P.darkgreen);
      R(sx - 56, seatY + 14, 4, 4, P.darkwood); R(sx + 52, seatY + 14, 4, 4, P.darkwood);
      R(sx + 22, seatY - 12, 18, 14, P.yellow); R(sx + 24, seatY - 10, 14, 10, P.orange);
    } else if (rp.seat === 'stool') {
      R(sx - 16, seatY - 22, 3, 40, rp.seatCol); R(sx + 13, seatY - 22, 3, 40, rp.seatCol); R(sx - 16, seatY - 22, 32, 4, rp.seatCol); R(sx - 16, seatY - 12, 32, 3, rp.seatCol);
      R(sx - 15, seatY + 2, 30, 4, rp.seatCol); R(sx - 13, seatY + 6, 3, 12, rp.seatCol); R(sx + 10, seatY + 6, 3, 12, rp.seatCol);
    } else {
      seatY = 178; legs = 'cross';
      R(sx - 44, seatY, 88, 9, rp.seatCol); for (let i = 0; i < 88; i += 6) R(sx - 44 + i, seatY, 1, 9, P.moss); R(sx - 46, seatY + 9, 92, 2, P.darkwood);
      R(sx + 24, seatY - 10, 20, 12, P.pink); R(sx + 26, seatY - 8, 16, 8, P.purple);
    }
    const o = IN(th.people[0]);
    const pp = person(sx, seatY, o, { sit: true, legs, armL: 'bent', armR: 'bent' });
    // knitting: needles, work in progress, yarn
    const hyy = pp.ty + 9;
    line(sx - 3, hyy + 2, sx + 8 + f, hyy - 9 - f, P.grey); line(sx + 3, hyy + 2, sx - 8 - f, hyy - 9 + f, P.grey);
    R(sx - 6, hyy + 3, 12, 9, rp.yarn); R(sx - 6, hyy + 5, 12, 1, P.grey); R(sx - 6, hyy + 9, 12, 1, P.grey);
    for (let i = 0; i < 12; i += 2) R(sx - 6 + i, hyy + 12, 1, 1, rp.yarn);
    const yx = sx + 44, yy = seatY + (legs ? 4 : 22);
    line(sx + 5, hyy + 10, yx - 4, yy - 2, rp.yarn);
    ell(yx, yy, 6, 6, rp.yarn); line(yx - 4, yy - 2, yx + 4, yy + 2, P.grey); line(yx - 3, yy + 3, yx + 3, yy - 4, P.grey);
  } },

  family: { label: 'Family', title: 'Home', draw(th, t) {
    const hz = 96, by = 190;
    sky(th, hz); sun(th, 278, 26); clouds(th, t, [12, 38], 4); backdrop(th, hz);
    ground(th, hz);
    tree(th.tree, 296, hz + 62, th); tree(th.tree, 172, hz + 30, th);
    R(62, hz + 56, 24, 30, th.line); R(58, hz + 84, 32, H - hz - 84, th.line);
    house(8, hz + 56, th.house, t);
    const wave = Math.floor(t * 2) % 2;
    [178, 214, 246].forEach(sx => ell(sx, by, 12, 2, th.groundDark));
    person(178, by, th.people[0], { armR: wave ? 'up' : 'down' });
    person(214, by, th.people[1], {});
    person(246, by - Math.round(Math.abs(Math.sin(t * 4)) * 5), th.people[2], { child: true, armL: 'up', armR: 'up' });
  } },
};

const coreNotes = k => Object.fromEntries(Object.entries(THEMES).map(([r, th]) => [r, th.notes[k]]));
addScene('work_fish', { cat: 'Work', title: 'Fishing', dur: 6, still: 0.6, notes: coreNotes('work'), draw: CORE.work.draw });
addScene('travel_fly', { cat: 'Travel', title: 'Flying', dur: 6, notes: coreNotes('travel'), draw: CORE.travel.draw });
addScene('sport_football', { cat: 'Sport', title: 'Football', dur: 4.8, still: 1.4, notes: coreNotes('sport'), draw: CORE.sport.draw });
addScene('hobby_knit', { cat: 'Hobby', title: 'Knitting', dur: 6, notes: coreNotes('craft'), draw: CORE.craft.draw });
addScene('family_home', { cat: 'Family', title: 'Home', dur: 4, notes: coreNotes('family'), draw: CORE.family.draw });
