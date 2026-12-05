// ===========================================================================
// LIFE SCENE: the one picture of a life. Every choice changes it; nothing is a
// separate illustration. drawLife(state, t, prev) draws the scene for a state.
//
// state (plain data, so the game can build it from a life):
//   region    theme key (wa ne sea na ee ru cn sa la mena)   climate, terrain: optional, see world.js
//   setting   'city' | 'countryside'        level  'poor' | 'middle' | 'rich'
//   stage     0..5 (childhood .. old age) or 'night' (the ending)      grey: true for a grey year
//   view      'out' (home and surroundings, default) | 'in' (the room)
//   place     null (home) or a place key without prefix: 'school', 'clinic', ... with placeState
//   improved  true once the home was improved      homeState  null | 'crowded' | 'damaged' | 'emptied' | 'flooded'
//   overlay   null or a world event: 'flood', 'drought', ...
//   people    [{ id, role, age, sex, seed, pose, at, dir, ... }]   (see people.js for the fields)
//             at: 'yard' (default) | 'door' | 'edge' | 'back' | 'bed' | 'seat'
//   things    ['pastime_ball', { key: 'life_notice', v: 'fee', at: 'wall' }, ...]
//             at: 'yard' | 'door' | 'sill' | 'wall' | 'roof' | 'street' | 'hand' | 'floor' | 'table' | 'shelf' | 'photo'
//   far       ['far_school', ...]   small things on the horizon
// t    seconds since the state changed (things that are new arrive during the first seconds)
// prev the state before the change, or null
// ===========================================================================
const LIFE_DUR = 3;
const thingOf = x => (typeof x === 'string' ? { key: x } : x);
const idOf = x => x.id || x.role;

// Until a home is drawn, the old small house stands in, with the same hotspots.
function homeFallback(x, by, th, t) {
  const x0 = x - 62; house(x0, by, U(th.house, { stilts: false, chimney: null }), t);
  return { wall: { x: x0, y: by - 54, w: 124, h: 54 }, roof: { x: x0 - 8, y: by - 92, w: 140, h: 38 }, door: { x: x0 + 52, y: by - 34, w: 20, h: 34 },
           windows: [{ x: x0 + 12, y: by - 40, w: 22, h: 20 }, { x: x0 + 88, y: by - 40, w: 22, h: 20 }], sign: { x: x0 + 100, y: by - 10 } };
}
function drawHome(s, th, t) {
  const o = { th, level: s.level, setting: s.setting, improved: !!s.improved, s: s.placeState || null };
  if (s.place) return part('place_' + s.place, LAY.homeX, LAY.homeBy, o, t) || homeFallback(LAY.homeX, LAY.homeBy, th, t);
  const key = `home_${th.key}_${s.setting}_${s.level}`;
  if (PARTS[key]) return part(key, LAY.homeX, LAY.homeBy, o, t);
  MISSING.add(key);
  return homeFallback(LAY.homeX, LAY.homeBy, th, t);
}

function drawFigure(x, by, who, th, t) {
  if (typeof figure === 'function') return figure(x, by, Object.assign({ th }, who), t);
  const n = { mother: 0, father: 1, grandmother: 0, partner: 1 }[who.role], o = th.people[n === undefined ? 2 : n];
  return person(x, by, who.age === 'old' ? U(o, { hair: P.grey }) : o, { child: who.age === 'child' || who.age === 'baby', teen: who.age === 'teen', old: who.age === 'old', dir: who.dir || 0, step: who.step || 0, eyes: who.pose === 'tired' ? 'closed' : null, lean: who.pose === 'tired' ? (who.dir || 1) * 2 : 0 });
}

// Where things go outside. Each slot is a list of anchors used in order.
function slotsOut(hot) {
  const win = hot.windows[0], d = hot.door;
  return {
    yard: [[206, 174], [242, 176], [278, 174], [308, 176], [224, 198], [260, 198]],
    door: [[d.x + d.w + 12, LAY.homeBy], [d.x - 12, LAY.homeBy]],
    sill: [[win.x + win.w / 2, win.y + win.h]], wall: [[hot.sign.x, hot.sign.y]],
    roof: [[hot.roof.x + hot.roof.w / 2, hot.roof.y + hot.roof.h * 0.6]], street: [[262, 198]],
  };
}
const SLOT_IN = { floor: [[70, 190], [36, 188], [118, 192]], table: [[160, 160]], shelf: [[262, 82]], photo: [[150, 52]], yard: [[70, 190], [36, 188], [118, 192]], door: [[300, 188]], sill: [[66, 96]], wall: [[150, 52]] };

function drawLife(state, t = 9, prev = null) {
  const s = Object.assign({ region: 'wa', setting: 'countryside', level: 'middle', stage: 2, view: 'out', people: [], things: [], far: [] }, state);
  const th = lookOf(s.region, s.climate), light = s.stage === 'night' ? 'night' : STAGE_LIGHT[s.stage] || 'noon';
  const inside = s.view === 'in', was = prev ? Object.assign({ people: [], things: [] }, prev) : null;
  const fresh = (list, x, key) => was && t < 1.6 && !list.some(y => key(y) === key(x));
  let hot = null, slots;
  const ov = pass => { if (s.overlay) part('overlay_' + s.overlay, 0, H, { th, hot, pass, s: s.overlayState, inside }, t); };
  const st = pass => { if (s.homeState) part('state_' + s.homeState, LAY.homeX, LAY.homeBy, { th, hot, pass, inside, level: s.level }, t); };

  if (inside) {
    const room = part('room_' + s.level, 0, H, { th, level: s.level, s: s.homeState, light }, t);
    if (!room) interior(th, t, {});
    slots = Object.assign({}, SLOT_IN, room && room.slots);
  } else {
    landscape(th, { terrain: s.terrain, setting: s.place === 'city' || s.place === 'abroad' ? 'city' : s.setting, light }, t);
    s.far.forEach((k, n) => part(k, 228 + n * 56, LAY.hz + 10, { th }, t));
    ov('back');
    hot = drawHome(s, th, t);
    st('back');
    slots = slotsOut(hot);
  }

  // things, by slot; a new thing appears after half a second with a small sparkle
  const used = {}, held = [];
  s.things.map(thingOf).forEach(th1 => {
    const def = PARTS[th1.key], at = th1.at || (def && def.at) || 'yard';
    if (at === 'hand') { held.push(th1); return; }
    const list = slots[at] || slots.yard, n = used[at] = (used[at] || 0) + 1, [x, y] = list[(n - 1) % list.length];
    const isNew = was && t < 1.6 && !was.things.map(thingOf).some(y2 => y2.key === th1.key && y2.v === th1.v);
    if (isNew && t < 0.5) return;
    part(th1.key, x, y, Object.assign({ th, hot }, th1), t);
    if (isNew) { const f = Math.floor(t * 8) % 2; star(x - 10 + f * 4, y - (def ? def.h : 16) - 4, P.white); star(x + 10 - f * 4, y - 6, P.yellow); }
  });

  // people: those who are new walk in from the right, those who left walk out
  const spots = { yard: 0 }, d = hot ? hot.door : { x: 290, y: 140, w: 20, h: 40 };
  const place = (who, n) => {
    if (who.at === 'door') return [d.x + d.w / 2, LAY.homeBy + 2];
    if (who.at === 'edge') return [304, LAY.feetY - 2];
    if (who.at === 'back') return [296, 172];
    if (who.at === 'bed' && slots.bed) return slots.bed[0];
    if (who.at === 'seat' && slots.seat) return slots.seat[0];
    return [inside ? 150 + n * 30 : 196 + n * 27, LAY.feetY];
  };
  const order = s.people.filter(p => !p.at || p.at === 'yard');
  const all = s.people.map(p => [p, place(p, order.indexOf(p)), 0]);
  if (was && t < 1.6) was.people.filter(p => !s.people.some(q => idOf(q) === idOf(p))).forEach(p => all.push([p, place(p, order.length), 1]));
  all.sort((a, b) => a[1][1] - b[1][1]).forEach(([p, [x, y], leaving]) => {
    const arriving = fresh(was ? was.people : [], p, idOf), k = clamp(t / 1.4);
    let px = x, who = p;
    if (arriving) { px = lerp(W + 20, x, k); if (k < 1) who = U(p, { dir: -1, step: walkStep(t, true), pose: p.pose === 'bed' ? 'standing' : p.pose }); }
    if (leaving) { px = lerp(x, W + 24, k); who = U(p, { dir: 1, step: walkStep(t, true) }); }
    if (!inside && !who.at) ell(px, y, 11, 2, th.groundDark);
    const fig = drawFigure(px, y - (who.step ? walkBob(t, true) : 0), who, th, t);
    if (p === s.people[0] && fig && fig.hands) held.forEach((h, i) => { const hd = i ? fig.hands.L : fig.hands.R; part(h.key, hd.x, hd.y + 6, Object.assign({ th, held: true }, h), t); });
  });

  if (!inside) st('front');
  ov('front');
  treat(light, s.grey);
  if (light === 'night' && hot && !inside) hot.windows.forEach(w => { R(w.x, w.y, w.w, w.h, P.yellow); R(w.x + w.w / 2 - 1, w.y, 2, w.h, P.gold); });
  return { hot, slots };
}
