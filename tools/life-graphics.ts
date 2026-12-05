// Writes docs/design/GRAPHICS_LIST.md from the decisions the simulation plays.
//   npm run sim:graphics
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { graphicsList } from '../src/lifesim/graphics.ts';

const path = fileURLToPath(new URL('../docs/design/GRAPHICS_LIST.md', import.meta.url));
writeFileSync(path, graphicsList());
console.log(`Wrote ${path}`);
