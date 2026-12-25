// Tier 1 lock check for RefynMe. Node built-ins only (no packages).
//
//   node scripts/lock.mjs                    verify every Tier 1 file against the registry
//   node scripts/lock.mjs --update [files]   (re)register files: ONLY with Stivo's yes,
//                                            and log it in CLAUDE.md "Amendments log"
//
// Registry: scripts/tier1.lock.json (SHA-256 per file).
// Text files are hashed with Windows line endings normalised, so a checkout on
// Windows gives the same hash. Images and other binary files are hashed as-is.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOCK = join(ROOT, 'scripts', 'tier1.lock.json');
const TEXT = /\.(json|jsx?|mjs|css|md|svg|html|txt|ya?ml)$/i;

const toPosix = (p) => p.split(sep).join('/');
const hash = (file) => {
  const buf = readFileSync(file);
  const data = TEXT.test(file) ? buf.toString('utf8').replace(/\r\n/g, '\n') : buf;
  return createHash('sha256').update(data).digest('hex');
};

const reg = existsSync(LOCK)
  ? JSON.parse(readFileSync(LOCK, 'utf8'))
  : { note: "Tier 1 registry. Update only with Stivo's approval and a CLAUDE.md amendment.", files: {} };

const args = process.argv.slice(2);
let fails = 0;

if (args.includes('--update')) {
  const targets = args.filter((a) => a !== '--update');
  const list = targets.length
    ? targets.map((t) => toPosix(relative(ROOT, resolve(t))))
    : Object.keys(reg.files);
  for (const p of list) {
    const f = join(ROOT, p);
    if (!existsSync(f)) { console.log(`FAIL  ${p}: not found`); fails++; continue; }
    reg.files[p] = hash(f);
    console.log(`ok    registered ${p}`);
  }
  reg.files = Object.fromEntries(Object.entries(reg.files).sort(([a], [b]) => a.localeCompare(b)));
  reg.updated = new Date().toISOString().slice(0, 10);
  writeFileSync(LOCK, JSON.stringify(reg, null, 2) + '\n');
  console.log('\nRegistry written. Log this in CLAUDE.md "Amendments log".');
} else {
  const entries = Object.entries(reg.files);
  if (!entries.length) console.log('No Tier 1 files registered.');
  for (const [p, h] of entries) {
    const f = join(ROOT, p);
    if (!existsSync(f)) { console.log(`FAIL  ${p}: Tier 1 file is missing`); fails++; }
    else if (hash(f) !== h) { console.log(`FAIL  ${p}: changed since it was locked. Stop and tell Stivo.`); fails++; }
    else console.log(`ok    ${p}`);
  }
  console.log(`\n${entries.length} Tier 1 files, ${fails} FAIL`);
}

process.exit(fails ? 1 : 0);
