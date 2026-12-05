import { Session } from './engine.ts';
import { LEGEND, renderChange, renderStatus } from './render.ts';
import { PLANS } from './tuning.ts';
import type { PlanName } from './tuning.ts';
import type { View } from './types.ts';
import { COUNTRIES } from '../sim/countries.ts';

/**
 * The plain browser page for the simulation (sim.html). It prints the same
 * text as the terminal player and turns the cards into buttons.
 */

const params = new URLSearchParams(location.search);
const seed = params.get('seed') || `LIFE-${Date.now().toString(36).toUpperCase()}`;
const asked = params.get('plan') ?? 'dense';
const plan: PlanName = asked in PLANS ? (asked as PlanName) : 'dense';

// ?country=NGA fixes the birthplace, for trying one country. Without it the birthplace is drawn by lottery.
const code = (params.get('country') ?? '').toUpperCase();
const country = COUNTRIES.find((c) => c.iso3 === code);

const root = document.getElementById('sim')!;
const esc = (text: string) => text.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!);
const SIGN = { given: '■', happened: '○', chosen: '●' } as const;

document.getElementById('seed')!.textContent = `Seed ${seed} · plan ${plan}${country ? ` · born in ${country.name}` : code ? ` · no country "${code}", drawn by lottery` : ''}`;

const session = new Session(seed, { plan, birth: country ? { country: country.id } : undefined });

function screen(v: View): string {
  const parts: string[] = [];
  if (v.kind !== 'ending') parts.push(`<pre>${esc([...renderStatus(v.status), LEGEND].join('\n'))}</pre>`);
  parts.push(`<h1>${esc(v.title)}</h1>`);
  for (const l of v.lines) parts.push(`<p${l.small ? ' class="small"' : ''}>${l.mark ? `${SIGN[l.mark]} ` : ''}${esc(l.text)}</p>`);
  if (v.changes.length) parts.push(`<p class="changed">${esc(v.changes.map(renderChange).join(' · '))}</p>`);
  if (v.options) {
    v.options.forEach((o, i) => {
      if (o.open) {
        parts.push(
          `<button class="card" data-choice="${i}"><strong>${esc(o.label)}</strong>${o.tags.length ? `<span>${esc(o.tags.join(' · '))}</span>` : ''}${o.detail.map((d) => `<span>${esc(d)}</span>`).join('')}</button>`,
        );
      } else {
        parts.push(
          `<div class="card closed"><strong>${esc(o.label)}</strong><span>Not open: ${esc(o.reason ?? '')}${o.source ? ` (Source: ${esc(o.source)})` : ''}</span></div>`,
        );
      }
    });
  } else {
    parts.push('<button class="next" data-next>Next</button>');
  }
  return parts.join('');
}

function draw() {
  const v = session.view;
  if (v) {
    root.innerHTML = screen(v);
  } else {
    const s = session.summary!;
    root.innerHTML = `<h1>The end</h1><p>${s.decisions.length} decisions, about ${(s.seconds / 60).toFixed(1)} minutes of play at the assumed pace.</p><button class="next" data-again>Be born again</button>`;
  }
  window.scrollTo(0, 0);
  root.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
}

root.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('button');
  if (!button) return;
  if (button.dataset.choice !== undefined) session.choose(Number(button.dataset.choice));
  else if (button.dataset.next !== undefined) session.next();
  else if (button.dataset.again !== undefined) {
    params.delete('seed');
    location.search = params.toString();
    return;
  }
  draw();
});

draw();
