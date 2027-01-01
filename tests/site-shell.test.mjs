import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { buildShell, ownNames } from '../scripts/build-site-shell.mjs';

const example = { brand: { name: 'Example', href: 'https://example.org/', icon: '' }, products: [{ id: 'one', label: 'One', href: 'https://one.example/', color: '#123456' }], copyright: { en: 'Made by many', 'zh-CN': '众人所作' } };
const profiles = [['example', example], ...readdirSync('shells').map((file) => [file, JSON.parse(readFileSync(`shells/${file}`, 'utf8'))])];

function load(files, name, { lang = 'en' } = {}) {
  const defined = {};
  const document = { currentScript: { src: `https://site.test/shell/${name}.js?v=1` }, baseURI: 'https://site.test/en/', documentElement: { lang, dataset: {} } };
  const context = { document, window: { location: { pathname: '/', hostname: 'site.test' } }, URL, HTMLElement: class {}, customElements: { get() {}, define(tag, type) { defined[tag] = type; } } };
  vm.runInNewContext(files[`${name}.js`].toString(), context);
  return defined[name];
}
const header = (files, attributes) => {
  const nav = new (load(files, 'site-header'))();
  nav.getAttribute = (key) => attributes[key] ?? null;
  return nav;
};

test('no file of a shell names RE8CH or reaches a host that its profile does not name', () => {
  for (const [name, profile] of profiles) {
    const files = buildShell(profile);
    const registry = JSON.parse(readFileSync('dist/portfolio/v1/web.json', 'utf8'));
    const allowed = new Set(['www.w3.org', 'lucide.dev', ...(JSON.stringify([profile, Object.values(registry.products).filter(({ brand }) => profile.products.includes(brand?.key))]).match(/https:\/\/[^/"]+/g) || []).map((url) => new URL(url).host)]);
    for (const [file, content] of Object.entries(files)) {
      assert.doesNotMatch(`${file}\n${content}`, ownNames, `${name}: ${file}`);
      // The pixels of an icon are base64 inside the SVG: look at what they hold, too.
      for (const [, data] of content.toString().matchAll(/base64,([A-Za-z0-9+/=]+)/g)) assert.doesNotMatch(Buffer.from(data, 'base64').toString('latin1'), /re8ch/i, file);
      if (/\.(js|css)$/.test(file)) for (const url of content.toString().match(/https?:\/\/[\w.-]+/g) || []) assert.ok(allowed.has(new URL(url).host), `${file}: ${url}`);
    }
  }
});

test('the header never sends anybody to sign in elsewhere by itself', () => {
  for (const [, profile] of profiles) assert.doesNotMatch(buildShell(profile)['site-header.js'].toString(), /location\.replace|window\.open|fetch\(|access_token|postMessage/);
});

test('three kinds of account: none, a link, and one that the site sets, with sign-out', () => {
  const files = buildShell(example);
  assert.equal(header(files, {}).renderAccount('a'), '');
  assert.equal(header(files, { 'account-href': 'javascript:alert(1)' }).renderAccount('a'), '');
  const link = header(files, { 'account-href': '/my/', locale: 'zh-CN' });
  assert.match(link.renderAccount('a'), /href="https:\/\/site\.test\/my\/".*data-auth-state="signed-out">登录</);
  assert.doesNotMatch(link.renderAccount('a'), /data-sign-out/);
  link.setAccount({ name: '<Ann>', signOut() {} });
  assert.match(link.renderAccount('a'), /&lt;Ann&gt;.*data-sign-out>退出</);
  link.setAccount(null);
  assert.match(link.renderAccount('a'), /signed-out/);
});

test('the footer shows the brand, products and text of the profile, from the site itself', () => {
  const files = buildShell(profiles.find(([name]) => name === 'pillars.json')[1]);
  const footer = new (load(files, 'site-footer'))();
  Object.assign(footer, { hasAttribute: () => false, getAttribute: (key) => (key === 'locale' ? 'zh-CN' : null), dataset: { theme: 'dark' } });
  const { products, brand, contacts, legal, copy } = footer.componentConfig();
  const html = footer.renderProducts(products, 'advfab', '', brand, 'zh-CN', copy) + footer.renderBottom(contacts, legal, copy, 'zh-CN');
  assert.deepEqual([...products].map(({ id }) => id), ['advfab', 'public-edge', 'among-clusters']);
  assert.match(html, /src="https:\/\/site\.test\/shell\/PRODUCTS\/advfab\/SVG\/icon-dark\.svg\?v=1"/);
  assert.match(html, /href="https:\/\/pilrs\.org\/zh-CN\/"/);
  assert.match(html, /Apache-2\.0/);
  for (const [, icon] of html.matchAll(/site\.test\/shell\/([^"?]+)/g)) assert.ok(files[icon], icon);
});

test('the same source gives the same version', () => {
  const version = () => JSON.parse(buildShell(example)['shell.json']).version;
  assert.equal(version(), version());
});
