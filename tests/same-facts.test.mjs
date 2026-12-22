// Every version must carry the same facts. Walks every string in
// content/site.json and checks it appears in each output.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadContent } from '../scripts/lib.mjs';

const c = loadContent();
const read = (f) => readFileSync(join(ROOT, f), 'utf8');
const htmlText = (s) => s.replace(/<[^>]+?href="([^"]*)"[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/\s+/g, ' ');
const norm = (s) => s.replace(/\s+/g, ' ');

// Strings that are page furniture, not facts.
const UI_ONLY = new Set(['primaryCta', 'secondaryCta', 'urlLabel', 'emailSubject', 'label', 'role']);

function facts(node, key = '') {
  if (typeof node === 'string') return UI_ONLY.has(key) ? [] : [node];
  if (Array.isArray(node)) return node.flatMap((x) => facts(x, key));
  if (node && typeof node === 'object') return Object.entries(node).flatMap(([k, v]) => facts(v, k));
  return [];
}

const all = facts(c);

for (const [name, file, prep] of [
  ['website for people', 'index.html', htmlText],
  ['agent page', 'agent/index.html', htmlText],
  ['Markdown', 'index.md', norm],
  ['JSON', 'services.json', (s) => norm(JSON.stringify(JSON.parse(s)))],
]) {
  test(`${name} carries every fact`, () => {
    const text = prep(read(file));
    const missing = all.filter((f) => !text.includes(name === 'JSON' ? JSON.stringify(f).slice(1, -1) : f));
    // JSON leaves out section headings and ledes, which are page copy.
    const allowed = name === 'JSON'
      ? new Set([c.hero.title, c.how.title, c.how.lede, c.work.title, c.work.lede, c.services.title, c.services.lede,
        c.stack.title, c.stack.lede, c.contact.title, c.contact.lede, c.work.example.kind, c.founder.note,
        ...c.services.items.map((s) => s.detailLabel)])
      : new Set();
    assert.deepEqual(missing.filter((f) => !allowed.has(f)), []);
  });
}

test('no prices or phone numbers on any version', () => {
  for (const f of ['index.html', 'agent/index.html', 'index.md', 'llms.txt', 'services.json']) {
    const t = read(f);
    assert.doesNotMatch(t, /[৳$€£]\s?\d|\b(?:BDT|USD)\s?\d|\/month|per month/i, f);
    assert.doesNotMatch(htmlText(t), /\+?\b(?:880|01[3-9])[\d\s-]{8,}/, f);
  }
});
