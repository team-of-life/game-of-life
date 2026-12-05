import type { Life, StageId } from '../sim';

// One layered scene, assembled from parts: sky (time of life), land (terrain and
// climate), home (setting and wealth), people (who is still around).
const W = 160;
const H = 90;

const SKY: Record<StageId | 'end', [string, string, number]> = {
  early: ['#f6c9a8', '#fbe9d0', 0.12],
  childhood: ['#9fd0e8', '#e4f3f6', 0.3],
  youth: ['#86c2e3', '#d9eef5', 0.42],
  coming: ['#7ab6dc', '#cfe7f2', 0.5],
  adult: ['#8fb3d6', '#f2e2c4', 0.62],
  middle: ['#d79c7a', '#f4cfa0', 0.78],
  late: ['#7a6a9c', '#e7a985', 0.9],
  end: ['#1c2340', '#3b3f66', 1.1],
};

const LAND: Record<string, { ground: string; far: string }> = {
  tropical: { ground: '#5f9c4a', far: '#3f7a46' },
  monsoon: { ground: '#78a444', far: '#4c8148' },
  arid: { ground: '#c9a46a', far: '#a9845a' },
  temperate: { ground: '#7aa65a', far: '#5b8a5e' },
  continental: { ground: '#8ea86a', far: '#6c8a74' },
};

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;

function hills(terrain: string, color: string): string {
  const peaks: Record<string, number[]> = {
    plains: [56, 55, 54, 55, 56, 56, 55, 54, 54, 55, 56, 56, 55, 55, 56, 56],
    hills: [50, 46, 44, 46, 50, 52, 48, 45, 47, 51, 53, 50, 47, 46, 49, 52],
    mountains: [40, 32, 28, 36, 46, 42, 34, 30, 38, 48, 44, 36, 33, 40, 47, 50],
    coast: [56, 54, 52, 53, 55, 56, 56, 56, 56, 56, 56, 56, 56, 56, 56, 56],
    islands: [56, 56, 50, 47, 50, 56, 56, 56, 52, 49, 53, 56, 56, 56, 56, 56],
  };
  const row = peaks[terrain] ?? peaks.plains;
  return row.map((y, i) => rect(i * 10, y, 10, 62 - y, color)).join('');
}

function sea(terrain: string): string {
  if (terrain !== 'coast' && terrain !== 'islands') return '';
  return rect(60, 56, 100, 6, '#4f8fb0') + rect(70, 57, 6, 1, '#b9dcea') + rect(110, 58, 8, 1, '#b9dcea');
}

function home(life: Life, x: number, base: number): string {
  const poor = life.wealth <= 2;
  const rich = life.wealth >= 4;
  if (life.place !== 'home' || life.setting === 'city') {
    const floors = rich ? 7 : poor ? 4 : 5;
    let s = '';
    for (let b = 0; b < 3; b++) {
      const bx = x - 22 + b * 18;
      const h = (floors - (b === 1 ? 0 : 2)) * 6;
      s += rect(bx, base - h, 16, h, b === 1 ? '#d8cbb8' : '#bfb3a3');
      for (let f = 0; f < h / 6 - 1; f++) {
        s += rect(bx + 3, base - h + 3 + f * 6, 3, 3, '#f7e7a6') + rect(bx + 10, base - h + 3 + f * 6, 3, 3, f % 2 ? '#7c8aa0' : '#f7e7a6');
      }
    }
    return s;
  }
  const wall = poor ? '#b58a5e' : rich ? '#efe6d6' : '#d9c9ad';
  const roof = poor ? '#c9b07a' : rich ? '#2f6f6a' : '#a2533f';
  const w = rich ? 34 : poor ? 22 : 28;
  return (
    rect(x, base - 14, w, 14, wall) +
    rect(x - 2, base - 18, w + 4, 4, roof) +
    rect(x + 2, base - 21, w - 4, 3, roof) +
    rect(x + w / 2 - 3, base - 9, 6, 9, '#5a3d2b') +
    rect(x + 4, base - 11, 5, 4, rich ? '#9cc7d6' : '#3a2a20')
  );
}

function person(x: number, base: number, shirt: string, small: boolean, old: boolean): string {
  const h = small ? 7 : 11;
  const skin = '#8a5a3c';
  return (
    rect(x, base - h, 4, 3, old ? '#d9d4cc' : '#2a1e18') +
    rect(x, base - h + 2, 4, 2, skin) +
    rect(x - 1, base - h + 4, 6, small ? 2 : 4, shirt) +
    rect(x, base - (small ? 1 : 3), 1, small ? 1 : 3, '#3b3b4a') +
    rect(x + 3, base - (small ? 1 : 3), 1, small ? 1 : 3, '#3b3b4a')
  );
}

function weather(climate: string, stage: StageId | 'end'): string {
  if (stage === 'end') {
    return [12, 30, 51, 77, 96, 120, 141, 150].map((x, i) => rect(x, 6 + ((i * 7) % 22), 1, 1, '#f3f0dc')).join('');
  }
  if (climate === 'monsoon' || climate === 'tropical') {
    return [8, 22, 39, 61, 84, 103, 127, 146].map((x, i) => rect(x, 30 + ((i * 11) % 18), 1, 3, 'rgba(255,255,255,0.55)')).join('');
  }
  return rect(20, 14, 18, 4, 'rgba(255,255,255,0.8)') + rect(24, 11, 10, 3, 'rgba(255,255,255,0.8)') + rect(104, 20, 22, 4, 'rgba(255,255,255,0.7)');
}

export function sceneSvg(life: Life, stage: StageId | 'end', age: number): string {
  const [top, bottom, sunT] = SKY[stage];
  const land = LAND[life.country.geography.climate] ?? LAND.temperate;
  const sunX = 10 + sunT * 140;
  const sunY = 40 - Math.sin(Math.min(sunT, 1) * Math.PI) * 30;
  const sun = stage === 'end' ? rect(128, 12, 6, 6, '#f3f0dc') + rect(130, 12, 4, 4, '#1c2340') : rect(sunX, sunY, 7, 7, '#fff3c4') + rect(sunX + 1, sunY + 1, 5, 5, '#ffd27a');

  const ground = 62;
  const people: string[] = [];
  let px = 86;
  const shirts = ['#c0504d', '#4f7cac', '#e0a03a', '#6a9a5b', '#9a6fb0'];
  if (stage !== 'end') {
    people.push(person(px, ground, '#2f6f6a', age < 12, age >= 60));
    px += 8;
    life.cast
      .filter((p) => p.present && !(p.role === 'grandmother' && age > 20) && age - p.offset <= 90)
      .forEach((p, i) => {
        const theirAge = age - p.offset;
        people.push(person(px + i * 8, ground, shirts[i % shirts.length], theirAge < 12, theirAge >= 60));
      });
  }

  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges" role="img" aria-label="${life.setting === 'city' ? 'City' : 'Countryside'} in ${life.country.name}">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs>
    ${rect(0, 0, W, H, 'url(#sky)')}
    ${sun}
    ${weather(life.country.geography.climate, stage)}
    ${hills(life.country.geography.terrain, land.far)}
    ${sea(life.country.geography.terrain)}
    ${rect(0, ground, W, H - ground, land.ground)}
    ${rect(0, ground + 8, W, H - ground - 8, '#6b4f3a')}
    ${home(life, 30, ground)}
    ${people.join('')}
    ${stage === 'end' ? rect(84, ground - 6, 6, 6, '#9a9488') + rect(86, ground - 9, 2, 3, '#9a9488') : ''}
  </svg>`;
}
