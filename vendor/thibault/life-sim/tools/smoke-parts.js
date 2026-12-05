// Draws every part (all themes, all variants, several times) against a stub canvas.
// Reports exceptions, bad rectangles, colours outside the palette and drawing outside the part's box.
// usage: node tools/smoke-parts.js . parts-a.js [parts-b.js ...]
const fs = require('fs'), path = require('path');
const dir = process.argv[2], extra = process.argv.slice(3);
const src = ['engine.js', 'themes.js', 'world.js', 'life.js', ...extra].map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
let bad = 0, cur = '', box = null, out = {}, tx = 0, ty = 0; const stack = [];
const note = (kind, ...a) => { if (bad++ < 25) console.log(kind, cur, ...a); };
const ctx = { fillStyle: '', fillRect(x, y, w, h) {
    if (![x, y, w, h].every(Number.isFinite)) return note('BAD RECT', x, y, w, h);
    if (!pal.has(this.fillStyle)) return note('BAD COLOUR', this.fillStyle);
    x += tx; y += ty;
    if (box && w > 0 && h > 0 && (x < box[0] || y < box[1] || x + w > box[2] || y + h > box[3])) out[cur.split('@')[0]] = [x, y, w, h];
  }, save() { stack.push([tx, ty]); }, restore() { [tx, ty] = stack.pop() || [0, 0]; }, translate(a, b) { tx += a; ty += b; }, beginPath() {}, rect() {}, clip() {} };
const api = new Function(src + '; return { PARTS, THEMES, P, W, H, LAY, drawLife, setG: c => { g = c; } };')();
const pal = new Set(Object.values(api.P)); api.setG(ctx);
const BIG = ['home', 'place', 'room', 'overlay', 'state', 'screen'];
let n = 0, errs = 0;
for (const p of Object.values(api.PARTS)) for (const [tk, th] of Object.entries(api.THEMES)) for (const v of p.variants || [undefined]) for (const t of [0, 0.4, 1.3, 2.9]) {
  cur = `${p.key}/${v || '-'}/${tk}@${t}`; n++;
  const big = BIG.includes(p.group), x = big && p.group !== 'home' && p.group !== 'place' ? 0 : p.group === 'home' || p.group === 'place' ? api.LAY.homeX : 160, by = big && x === 0 ? api.H : p.group === 'home' || p.group === 'place' ? api.LAY.homeBy : 150;
  box = big ? null : [x - p.w / 2 - 1, by - p.h - 1, x + p.w / 2 + 1, by + 3];
  if (p.group === 'home' || p.group === 'place') box = [x - api.LAY.homeW / 2, by - api.LAY.homeH, x + api.LAY.homeW / 2, by + 4];
  try {
    if (p.group === 'overlay' || p.group === 'state') { for (const view of ['out', 'in']) api.drawLife({ region: tk, view, overlay: p.group === 'overlay' ? p.key.slice(8) : null, overlayState: v, homeState: p.group === 'state' ? p.key.slice(6) : null, people: [{ id: 'you', role: 'player', age: 'adult', sex: 'f', seed: 1 }] }, t); }
    else {
      const m = p.key.match(/_(city|countryside)_(poor|middle|rich)$/) || [];
      for (const improved of p.group === 'home' ? [false, true] : [false]) {
        const hot = p.draw(x, by, { th, v, s: v, level: m[2] || p.key.split('_')[1], setting: m[1], improved }, t);
        if ((p.group === 'home' || p.group === 'place') && !(hot && hot.wall && hot.roof && hot.door && hot.windows && hot.windows.length && hot.sign)) note('NO HOTSPOTS');
      }
    }
  } catch (e) { if (errs++ < 15) console.log('ERR', cur, e.message, (e.stack.split('\n')[1] || '').trim()); }
}
Object.entries(out).slice(0, 25).forEach(([k, r]) => console.log('OUTSIDE BOX', k, 'rect', r.join(',')));
console.log(`${Object.keys(api.PARTS).length} parts, ${n} draws, ${errs} errors, ${bad} bad calls, ${Object.keys(out).length} outside their box`);
