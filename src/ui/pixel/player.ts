import { paintScene, SCENE_H, SCENE_W, sceneDuration, sceneNote, sceneStill } from './lifesim.js';
import type { Region, SceneKey } from './direct';

// One live canvas at a time. Plays a scene once, then rests on its last frame.
let raf = 0;

export function sceneMarkup(key: SceneKey, region: Region): string {
  const note = sceneNote(key, region);
  return `<canvas class="pixel" width="${SCENE_W}" height="${SCENE_H}" data-scene="${key}" data-region="${region}" role="img" aria-label="${note.replace(/"/g, '&quot;')}"></canvas>`;
}

export function mountScene(root: ParentNode, mode: 'play' | 'still'): void {
  cancelAnimationFrame(raf);
  const canvas = root.querySelector<HTMLCanvasElement>('canvas.pixel');
  if (!canvas) return;
  const ctx = canvas.getContext('2d')!;
  const key = canvas.dataset.scene!, region = canvas.dataset.region!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (mode === 'still' || reduce) return paintScene(ctx, key, region, mode === 'still' ? sceneStill(key) : sceneDuration(key));
  const dur = sceneDuration(key);
  const t0 = performance.now();
  let last = -1;
  const tick = (ms: number) => {
    const t = Math.min((ms - t0) / 1000, dur);
    const frame = Math.floor(t * 15);
    if (frame !== last) { last = frame; paintScene(ctx, key, region, t); }
    if (t < dur && canvas.isConnected) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  canvas.onclick = () => mountScene(root, 'play');
}
