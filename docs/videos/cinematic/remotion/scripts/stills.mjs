// Renderiza quadros de revisão: node scripts/stills.mjs <pasta> <segundo> [<segundo> ...]
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import path from 'node:path';
import fs from 'node:fs';

const [outDir, ...secs] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve('src/index.ts') });
const opts = { serveUrl, browserExecutable: process.env.REMOTION_CHROME, chromiumOptions: { gl: 'swangle' } };
const composition = await selectComposition({ ...opts, id: 'PlusEducCinematic' });
for (const s of secs) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(parseFloat(s) * 60));
  const output = path.join(outDir, `t${String(s).padStart(6, '0')}.jpg`);
  await renderStill({ ...opts, composition, frame, output, imageFormat: 'jpeg', jpegQuality: 85 });
  console.log(output);
}
