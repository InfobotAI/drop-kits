#!/usr/bin/env node
// Opens this kit. Use: node open.mjs <key>   (the key comes with the command that got you here)
import { createDecipheriv } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const open = (key, buf) => {
  const d = createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
  d.setAuthTag(buf.subarray(12, 28));
  return Buffer.concat([d.update(buf.subarray(28)), d.final()]);
};
const key = Buffer.from(process.argv[2] || '', 'hex');
if (key.length !== 32) { console.error('Use: node open.mjs <key>. Copy the whole command again from the tool that gave it.'); process.exit(2); }
let list;
try { list = JSON.parse(open(key, readFileSync(join(here, 'kit.enc'))).toString('utf8')); } catch { console.error('This key does not open this kit. Copy the whole command again from the tool that gave it.'); process.exit(2); }
for (const f of list.files) {
  const out = join(here, f.p);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, open(Buffer.from(f.k, 'hex'), readFileSync(join(here, 'b', f.b))));
}
console.log('Opened ' + list.files.length + ' files: ' + list.title + '. Next: bash RUN.sh');
