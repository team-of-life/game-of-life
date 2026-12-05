// Runs every scene in every region at several times against a stub canvas; reports exceptions and bad rect args.
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
const files = fs.readFileSync(path.join(dir, 'index.html'), 'utf8').match(/src="([^"]+)"/g).map(s => s.slice(5, -1)).filter(f => f !== 'app.js');
const src = files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
let bad = 0, cur = '';
const ctx = { fillStyle: '', fillRect(x, y, w, h) { if (![x, y, w, h].every(Number.isFinite) || typeof this.fillStyle !== 'string' || !/^#/.test(this.fillStyle)) { if (bad++ < 15) console.log('BAD RECT', cur, x, y, w, h, this.fillStyle); } }, save() {}, restore() {}, translate() {}, beginPath() {}, rect() {}, clip() {} };
const api = new Function(src + '; return { SCENES, THEMES, setG: c => { g = c; } };')();
api.setG(ctx);
let n = 0, errs = 0;
for (const [k, s] of Object.entries(api.SCENES)) for (const [r, th] of Object.entries(api.THEMES)) for (let t = 0; t <= s.dur + 0.01; t += 0.23) {
  cur = `${k}/${r}@${t.toFixed(2)}`; n++;
  try { s.draw(th, t); } catch (e) { if (errs++ < 15) console.log('ERR', cur, e.message, (e.stack.split('\n')[1] || '').trim()); }
}
console.log(`${Object.keys(api.SCENES).length} scenes, ${n} frames, ${errs} errors, ${bad} bad rects`);
