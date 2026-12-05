export const SCENE_W: number;
export const SCENE_H: number;
export function sceneKeys(): string[];
export function regionKeys(): string[];
export function sceneDuration(key: string): number;
export function sceneStill(key: string): number;
export function sceneNote(key: string, region: string): string;
export function paintScene(ctx: CanvasRenderingContext2D, key: string, region: string, t: number): void;
