// The vendored G17 copy must match its release manifest byte for byte, and the manifest must be the pinned one.
// Run: node tests/g17-vendor.test.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
const dir = new URL('../site/app/vendor/g17/v0.4.0/', import.meta.url);
const PINNED = '6311a767f87f2ef04e64900a57162fad121240709eff7c437c446f6b8396c4fb';
const raw = readFileSync(new URL('manifest.json', dir));
assert.equal(createHash('sha256').update(raw).digest('hex'), PINNED, 'manifest.json is not the pinned release');
const m = JSON.parse(raw);
const walk = (u, p = '') => readdirSync(u).flatMap((n) => statSync(new URL(n, u)).isDirectory() ? walk(new URL(n + '/', u), p + n + '/') : [p + n]);
const have = walk(dir).filter((f) => f !== 'manifest.json').sort();
assert.deepEqual(have, m.files.map((f) => f.path).sort(), 'files differ from the manifest');
for (const f of m.files) {
  const b = readFileSync(new URL(f.path, dir));
  assert.equal(b.length, f.size, f.path + ' size');
  assert.equal(createHash('sha256').update(b).digest('hex'), f.sha256, f.path + ' sha256');
  if (f.integrity) assert.equal('sha384-' + createHash('sha384').update(b).digest('base64'), f.integrity, f.path + ' SRI');
}
console.log('g17 vendor test passed');
