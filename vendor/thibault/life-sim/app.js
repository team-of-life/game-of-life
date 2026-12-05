// UI: pick a category, a decision and a region. Clicking a decision plays its scene once.
const q = new URLSearchParams(location.search);
let curD = SCENES[q.get('d')] ? q.get('d') : Object.keys(SCENES)[0];
let curR = THEMES[q.get('r')] ? q.get('r') : 'wa';
let curCat = q.get('cat') || SCENES[curD].cat;
if (SCENES[curD].cat !== curCat) curD = Object.keys(SCENES).find(k => SCENES[k].cat === curCat) || curD;
let showSheet = q.has('sheet');
const fixedT = q.has('t') ? parseFloat(q.get('t')) : null;
const $ = id => document.getElementById(id);
const main = $('main'), sheetEl = $('sheet');
let sheetCtx = [], playStart = null, playing = false;

const scenesIn = cat => Object.keys(SCENES).filter(k => SCENES[k].cat === cat);
const stillTime = s => (fixedT !== null ? fixedT : s.still !== undefined ? s.still : s.dur * 0.55);

function btn(bar, text, on, fn) {
  const b = document.createElement('button');
  b.textContent = text; if (on) b.className = 'on'; b.onclick = fn; bar.appendChild(b);
}
function lab(text) { const d = document.createElement('div'); d.className = 'lab'; d.textContent = text; return d; }

function render() {
  const cats = $('cats'), decs = $('decisions'), regs = $('regions');
  cats.innerHTML = decs.innerHTML = regs.innerHTML = '';
  CATS.filter(c => scenesIn(c).length).forEach(c => btn(cats, `${c} (${scenesIn(c).length})`, c === curCat, () => { curCat = c; curD = scenesIn(c)[0]; showSheet = false; play(); render(); }));
  scenesIn(curCat).forEach(k => btn(decs, SCENES[k].title, !showSheet && k === curD, () => { curD = k; showSheet = false; play(); render(); }));
  btn(decs, 'Show all', showSheet, () => { showSheet = !showSheet; render(); });
  Object.entries(THEMES).forEach(([k, th]) => btn(regs, th.name, k === curR, () => { curR = k; showSheet = false; play(); render(); }));
  main.classList.toggle('hide', showSheet); sheetEl.classList.toggle('hide', !showSheet);
  $('caption').classList.toggle('hide', showSheet); $('hint').classList.toggle('hide', showSheet); regs.classList.toggle('hide', showSheet);
  const th = THEMES[curR], s = SCENES[curD], note = THEMES[curR].base !== curR ? th.notes.family : (s.notes && s.notes[curR]) || '';
  $('caption').textContent = `${s.cat.toUpperCase()} · ${s.title} in ${th.name}${note ? ': ' + note : ''}`;
  if (showSheet) buildSheet();
  resize(); draw();
}

function buildSheet() {
  sheetEl.innerHTML = ''; sheetCtx = [];
  sheetEl.appendChild(document.createElement('div'));
  Object.values(THEMES).forEach(th => sheetEl.appendChild(lab(th.name)));
  scenesIn(curCat).forEach(dk => {
    sheetEl.appendChild(lab(SCENES[dk].title));
    Object.keys(THEMES).forEach(rk => {
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      c.onclick = () => { curD = dk; curR = rk; showSheet = false; play(); render(); };
      sheetEl.appendChild(c); sheetCtx.push([c.getContext('2d'), dk, rk]);
    });
  });
}

function resize() {
  const s = Math.max(1, Math.floor(Math.min((innerWidth - 24) / W, (innerHeight - 210) / H)));
  main.style.width = W * s + 'px'; main.style.height = H * s + 'px';
  const ss = Math.max(0.5, Math.floor(((innerWidth - 130) / (W * Object.keys(THEMES).length)) * 2) / 2);
  sheetCtx.forEach(([c]) => { c.canvas.style.width = W * ss + 'px'; c.canvas.style.height = H * ss + 'px'; });
}

function play() { playStart = performance.now(); playing = true; $('hint').textContent = 'Playing…'; }

function draw() {
  if (showSheet) { sheetCtx.forEach(([c, dk, rk]) => { g = c; SCENES[dk].draw(THEMES[rk], stillTime(SCENES[dk])); }); return; }
  const s = SCENES[curD];
  let t = 0;
  if (fixedT !== null) t = fixedT;
  else if (playStart !== null) t = Math.min((performance.now() - playStart) / 1000, s.dur);
  g = main.getContext('2d'); s.draw(THEMES[curR], t);
  if (playing && t >= s.dur) { playing = false; $('hint').textContent = 'Click the scene to play it again.'; }
}

let last = 0;
function loop(ms) {
  if (playing && !showSheet && fixedT === null && ms - last > 60) { last = ms; draw(); }
  requestAnimationFrame(loop);
}
main.onclick = () => { play(); };
addEventListener('resize', () => { resize(); draw(); });
render();
$('hint').textContent = 'Click a decision, a region or the scene to play it.';
requestAnimationFrame(loop);
