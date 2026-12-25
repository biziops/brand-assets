import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { embedded, files } from '../scripts/sync-portfolio.mjs';

const card = readFileSync(new URL('../dist/contact/v1/card.js', import.meta.url), 'utf8');
const { products, hosts } = JSON.parse(readFileSync(new URL('../dist/portfolio/v1/web.json', import.meta.url), 'utf8'));
const where = flag => Object.keys(hosts).filter(host => hosts[host][flag]).sort();

test('shared components embed the current portfolio registry', () => {
  for (const file of files) {
    const source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
    assert.equal(source, embedded(file, source), `run node scripts/sync-portfolio.mjs (${file})`);
  }
  assert.doesNotMatch(card.replace(/\/\/ portfolio:begin[\s\S]*?\/\/ portfolio:end/, ''), /\b(?:pilrs\.org|srn\.observer|amocls\.org)\b/);
});

test('registry hosts resolve to products with a visitor question for every sales product', () => {
  for (const [host, entry] of Object.entries(hosts)) {
    const product = products[entry.product];
    assert.ok(product, host);
    if (product.mode === 'sales') assert.ok(product.ask?.en && product.ask?.zh, host);
    if (entry.journey || entry.support) assert.ok(entry.telemetry, host);
  }
  assert.deepEqual(where('support'), ['auth.re8ch.com', 'compocv.re8ch.com', 'pilrs.org', 're8ch-compocv.apps.re8ch.com', 'srn.observer', 'stsil.com']);
});
