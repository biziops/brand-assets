import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function components(pathname = '/', hostname = 'example.test') {
  class Element {
    attributes = new Map();
    dataset = {};
    style = { setProperty() {} };
    getAttribute(name) { return this.attributes.get(name) ?? null; }
    hasAttribute(name) { return this.attributes.has(name); }
    setAttribute(name, value) { this.attributes.set(name, value); }
  }
  const window = { location: { hostname, pathname } };
  const document = { baseURI: 'https://example.test/', documentElement: { dataset: {} }, querySelector: () => null };
  const context = vm.createContext({
    window, document, HTMLElement: Element, URL, customElements: { get() {}, define() {} },
    requestAnimationFrame() {},
  });
  for (const component of ['navigator', 'footer']) {
    vm.runInContext(readFileSync(`src/re8ch-${component}.js`, 'utf8'), context);
  }
  const nav = new window.Re8chNavigator();
  const footer = new window.Re8chFooter();
  document.querySelectorAll = selector => selector === 're8ch-footer' ? [footer] : [];
  footer.setupScrollRails = () => {};
  return { nav, footer };
}

test('footer follows the entire navigator catalog and its aliases when switching languages', () => {
  const { nav, footer } = components();
  const catalog = nav.data.languageCatalog;
  assert.ok(catalog.length >= 31);
  for (const { locale, aliases = [] } of catalog) {
    const expected = ({ 'zh-Hant': 'zh-TW', pt: 'pt-BR' })[locale] || locale;
    for (const selection of [locale, ...aliases]) {
      nav.setAttribute('locale', selection);
      nav.syncFooters('dark');
      footer.render();
      const { copy, products, companyRecords } = footer.componentConfig();
      assert.equal(footer.lang, expected, selection);
      assert.doesNotMatch(footer.innerHTML, /undefined|\{name\}/);
      for (const key of ['productsLabel','recordsLabel','contact','career','address','founder','filings','home','pause','rights']) {
        assert.ok(copy[key], `${selection}: ${key}`);
      }
      assert.equal(products.length, 16);
      for (const product of products) {
        assert.ok(copy.products[product.id]);
        assert.ok(footer.innerHTML.includes(`<span dir="auto">${product.id === 'observable' ? 'Siren' : product.label}</span>`));
      }
      for (const record of companyRecords) {
        assert.ok(record.name && record.description && record.action && record.detail);
      }
      if (expected !== 'en') assert.doesNotMatch(footer.innerHTML, /Reachieve LLC certificate|China business license|All rights reserved\./);
    }
  }
});

test('untranslated site routes fall back safely without changing footer language or custom legal text', () => {
  const { footer } = components('/sv-SE/company/');
  footer.setAttribute('copyright', 'Custom notice');
  footer.render();
  assert.equal(footer.lang, 'sv');
  assert.match(footer.innerHTML, /Kontakta oss/);
  assert.match(footer.innerHTML, /re8ch\.com\/en\/company\//);
  assert.match(footer.innerHTML, /Custom notice/);
  const fallback = components('/%invalid').footer;
  fallback.setAttribute('locale', 'unknown');
  fallback.render();
  assert.equal(fallback.lang, 'en');
});

test('deployment selects records and copyright independently of language', () => {
  for (const hostname of ['www.re8ch.com', 're8ch.com', '8i.fyi']) {
    const { footer } = components('/', hostname);
    for (const locale of ['zh-CN', 'en', 'sv']) {
      footer.setAttribute('locale', locale);
      footer.render();
      const cn = hostname === 'www.re8ch.com';
      assert.match(footer.innerHTML, /mailto:business@re8ch.com/);
      const profile = footer.innerHTML.match(/href="([^"]+)" class="company-profile"/);
      assert.equal(new URL(profile[1]).hostname, cn ? 'www.re8ch.com' : 're8ch.com');
      assert.equal(footer.innerHTML.includes('201 N Broadway, Suite 7C'), !cn);
      for (const term of ['涟源市', '湘ICP备', '湘公网安备', 'beian.miit.gov.cn', 'beian.mps.gov.cn']) {
        assert.equal(footer.innerHTML.includes(term), cn, term);
      }
      for (const term of ['Reachieve LLC', 'montana-sos', 'reachieve-llc-certificate', 'linkedin.com', 'crunchbase.com', 'google.com/maps/search/', 'Rock31', 'Suite 7C', 'tel:+12062398549', '+1 (206) 239-8549']) {
        assert.equal(footer.innerHTML.includes(term), !cn, term);
      }
      assert.equal(footer.componentConfig().companyRecords.length, cn ? 4 : 5);
    }
  }
});
