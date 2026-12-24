// Fails when something other than the finished, protected game is in this repository (GitHub runs this).
import fs from 'node:fs';

const OURS = ['.git', '.gitattributes', '.github', '.nojekyll', 'AGENTS.md', 'LICENSE', 'README.md', 'THIRD-PARTY.md', 'check.mjs'];
const GAME = ['assets', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'index.html', 'manifest.webmanifest', 'qr.png', 'qr.svg', 'sw.js'];
const problems = [];
const top = fs.readdirSync('.');
for (const f of top) if (![...OURS, ...GAME].includes(f)) problems.push(`${f} doesn't belong here: only the finished game is public`);
for (const f of GAME) if (!top.includes(f)) problems.push(`${f} is missing`);
const code = ['sw.js', ...fs.readdirSync('assets', { recursive: true }).map((f) => `assets/${f}`)];
let locked = false;
for (const f of code) {
  if (/\.(map|ts|tsx|md|rs)$/.test(f)) problems.push(`${f} is source code`);
  if (!/\.(js|css)$/.test(f)) continue;
  const text = fs.readFileSync(f, 'utf8');
  if (!text.startsWith("/*! Aria's World. Copyright")) problems.push(`${f} has no copyright line`);
  if (text.includes('sourceMappingURL')) problems.push(`${f} points to a source map`);
  if (text.includes('Not an official address of Aria')) locked = true;
}
if (!locked) problems.push('the official-address check is missing');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Only the finished game is here, with its copyright lines and address check.');
