// Дайын сайтты тексереді: ішкі сілтемелер, зәкірлер, тіл. Алдымен `npm run build`.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const dist = process.env.DIST || new URL('../dist', import.meta.url).pathname, base = (process.env.SITE_BASE || '').replace(/\/$/, '');
const files = fs.readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const html = new Map(files.map((f) => [f, fs.readFileSync(path.join(dist, f), 'utf8')]));
const ids = new Map([...html].map(([f, h]) => [f, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));

test('барлық ішкі сілтеме жұмыс істейді', () => {
  const bad = new Set(); let n = 0;
  for (const [f, h] of html) {
    if (f === '404.html') continue;
    for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
      const u = new URL(m[1].replaceAll('&amp;', '&'), 'http://x' + base + '/' + f.replace(/index\.html$/, ''));
      if (u.host !== 'x') continue;
      n++;
      let p = decodeURIComponent(u.pathname);
      if (base && !p.startsWith(base + '/')) { bad.add(`${f}: ${m[1]} (base жоқ)`); continue; }
      p = p.slice(base.length + 1); if (p === '' || p.endsWith('/')) p += 'index.html';
      if (!fs.existsSync(path.join(dist, p))) bad.add(`${f}: ${m[1]}`);
      else if (u.hash && ids.has(p) && !ids.get(p).has(decodeURIComponent(u.hash.slice(1))) && u.hash !== '#_top') bad.add(`${f}: ${m[1]} (зәкір жоқ)`);
    }
  }
  assert.ok(n > 1000); assert.deepEqual([...bad].slice(0, 20), []);
});
test('барлық бет lang="kk" және атауы бар', () => {
  for (const [f, h] of html) { assert.match(h, /<html[^>]*lang="kk"/, f); assert.match(h, /<title>[^<]+<\/title>/, f); }
});
test('сөздік толық, id қайталанбайды', () => {
  const t = JSON.parse(fs.readFileSync(new URL('../src/data/terms.json', import.meta.url)));
  assert.equal(new Set(t.map((x) => x.slug)).size, t.length);
  for (const x of t) { assert.ok(x.kk && x.ru && x.en, JSON.stringify(x)); assert.ok(ids.get('sozdik/index.html').has(x.slug)); if (x.def) assert.ok(html.has(`sozdik/${x.slug}/index.html`)); }
});
test('қазақша мәтінде латын әріптері араласпаған', () => {
  const bad = [];
  for (const f of fs.readdirSync('src', { recursive: true }).filter((f) => /\.(mdx|astro|json)$/.test(f)))
    for (const m of fs.readFileSync('src/' + f, 'utf8').replaceAll('\\n', ' ').matchAll(/[а-яёәғқңөұүһі][a-z]|[a-z][а-яёәғқңөұүһі]/gi)) bad.push(f + ': ' + m.input.slice(m.index - 15, m.index + 15).replace(/\n/g, ' '));
  assert.deepEqual(bad.slice(0, 20), []);
});
