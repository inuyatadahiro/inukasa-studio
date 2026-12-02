import potrace from 'potrace';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { promisify } from 'node:util';
const trace = promisify(potrace.trace);

mkdirSync('work/svg', { recursive: true });
const names = ['da-26', 'yuan-6', 'zhi-5', 'xia-5'];

for (const n of names) {
  const svg = await trace(`work/png/${n}.png`, {
    threshold: 185,
    turdSize: 1.5,
    alphaMax: 1.0,
    optTolerance: 0.25,
    color: '#ffffff',
    background: '#000000',
  });
  writeFileSync(`work/svg/${n}.svg`, svg);
  const vb = svg.match(/viewBox="([^"]+)"/)?.[1];
  const paths = (svg.match(/<path/g) || []).length;
  console.log(n, 'viewBox=' + vb, 'paths=' + paths, 'size=' + (svg.length / 1024).toFixed(0) + 'KB');
}
