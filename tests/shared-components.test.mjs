import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

function load(component, options = {}) {
  const document = {
    currentScript: options.scriptSrc ? { src: options.scriptSrc } : null,
    querySelector: () => null,
    baseURI: 'https://example.test/',
    documentElement: { dataset: {} },
    hidden: false,
  };
  document.documentElement.lang = options.documentLang || '';
  document.documentElement.dataset.locale = options.datasetLocale || '';
  const callbacks = new Map();
  let frame = 0;
  const context = { document, window: { location: { hostname: 'example.test', pathname: options.pathname || '/' } }, URL, HTMLElement: class {}, customElements: { get() {}, define() {} },
    AbortController, ResizeObserver: class { observe() {} disconnect() {} }, performance: { now: () => 0 },
    localStorage: { setItem() {} }, matchMedia: () => ({ matches: false }),
    requestAnimationFrame: fn => { callbacks.set(++frame, fn); return frame; }, cancelAnimationFrame: id => callbacks.delete(id) };
  vm.runInNewContext(readFileSync(`src/re8ch-${component}.js`, 'utf8'), context);
  return { context, callbacks, Class: context.window[component === 'footer' ? 'Re8chFooter' : 'Re8chNavigator'] };
}

test('published CDN copies match their source', () => {
  for (const component of ['navigator', 'footer']) for (const extension of ['css', 'js']) {
    const name = `re8ch-${component}.${extension}`;
    for (const target of ['dist', 'dist/current']) assert.equal(readFileSync(`${target}/${name}`, 'utf8'), readFileSync(`src/${name}`, 'utf8'));
  }
});

test('immutable navigator and footer releases remain independently addressable', () => {
  for (const version of ['20261202-d55b88f', '20261204-c4a4ebd', '20261214-1205371']) {
    for (const component of ['navigator', 'footer']) for (const extension of ['css', 'js']) {
      const name = `re8ch-${component}.${extension}`;
      assert.ok(readFileSync(`dist/${component}/${version}/${name}`, 'utf8').length > 0);
    }
  }
});

test('latest immutable release exactly matches its reviewed source', () => {
  const version = '20261224-e9480c9';
  for (const component of ['navigator', 'footer']) for (const extension of ['css', 'js']) {
    const name = `re8ch-${component}.${extension}`;
    assert.equal(readFileSync(`dist/${component}/${version}/${name}`, 'utf8'), readFileSync(`src/${name}`, 'utf8'));
  }
});

test('component-scoped releases resolve transitive assets from the CDN root', () => {
  const release = '20261214-1205371';
  const navigator = load('navigator', { scriptSrc: `https://brand-assets.re8ch.com/dist/navigator/${release}/re8ch-navigator.js?cache=1` });
  const nav = new navigator.Class();
  nav.attachShadow = () => { nav.shadowRoot = { innerHTML: '', querySelector: () => null }; };
  nav.getAttribute = key => key === 'product' ? 'compocv' : null;
  nav.setAttribute = () => {};
  nav.hasAttribute = () => false;
  nav.style = { setProperty() {} };
  nav.bindEvents = () => {};
  nav.syncControlState = () => {};
  nav.syncFooters = () => {};
  nav.render();
  assert.match(nav.shadowRoot.innerHTML, /https:\/\/brand-assets\.re8ch\.com\/PRODUCTS\/compocv\/PNG\/icon-64\.png\?cache=1/);

  const footer = load('footer', { scriptSrc: `https://zh-brand-assets.re8ch.com/dist/footer/${release}/re8ch-footer.js` });
  const instance = new footer.Class();
  const product = instance.renderProduct({ id: 'compocv', label: 'CompoCV', href: '/', icon: 'PRODUCTS/compocv/PNG/icon-64.png' }, '', 'en', { products: {}, productSuffix: 'product', currentProduct: 'current' });
  assert.match(product, /https:\/\/zh-brand-assets\.re8ch\.com\/PRODUCTS\/compocv\/PNG\/icon-64\.png/);
});

test('opacity handles absent values, 1% steps and bounds', () => {
  const { Class } = load('navigator');
  const nav = new Class();
  nav.accessibility = {};
  nav.applyAccessibility = () => {};
  for (const [input, expected] of [[null, .78], ['', .78], [.79, .79], [.01, .1], [1, .9], ['bad', .78]]) {
    nav.setGlassOpacity(input);
    assert.equal(nav.accessibility.glassOpacity, expected);
  }
});

test('all 27 locales cover every product and group label', () => {
  const { Class } = load('footer');
  const locales = ['en', 'zh-CN', 'zh-TW', 'es', 'ar', 'hi', 'pt-BR', 'bn', 'ru', 'ja', 'fr', 'de', 'ko', 'id', 'tr', 'vi', 'it', 'fa', 'ur', 'th', 'pl', 'nl', 'sw', 'ms', 'fil', 'uk', 'he'];
  const footer = new Class();
  footer.hasAttribute = () => false;
  for (const locale of locales) {
    footer.getAttribute = key => key === 'locale' ? locale : null;
    const config = footer.componentConfig();
    assert.equal(config.locale, locale);
    assert.ok(config.copy.company && config.copy.recordsLabel);
    for (const product of config.products) {
      assert.ok(config.copy.products[product.id], `${locale}: ${product.id}`);
      const html = footer.renderProduct(product, '', locale, config.copy);
      if (locale === 'en' || ['cluster', 'observable', 'registry-image'].includes(product.id)) assert.ok(html.includes(product.label));
      else {
        assert.ok(html.includes(config.copy.products[product.id].replaceAll('&', '&amp;')));
        assert.ok(!html.includes(`${product.label} ·`), `${locale}: mixed product label`);
      }
    }
  }
});

test('footer keeps contact, products and company in separate groups', () => {
  const { Class } = load('footer');
  const footer = new Class();
  footer.dataset = {};
  footer.style = { setProperty() {} };
  footer.hasAttribute = () => false;
  footer.getAttribute = () => null;
  footer.render();
  const groups = [...footer.innerHTML.matchAll(/re8ch-footer__group--(\w+)/g)].map(match => match[1]);
  assert.deepEqual(groups, ['contact', 'products', 'company']);
  assert.equal(footer.innerHTML.match(/data-contact-slot/g).length, 1);
  assert.equal(footer.innerHTML.match(/data-product-id=/g).length, 16);
  for (const href of ['https://re8ch.com/"', 'https://re8ch.com/en/company/', 'https://2wood.cn/']) assert.ok(footer.innerHTML.includes(href), href);
});

test('navigator ignores pre-connect upgrade reactions and preserves controls on theme changes', () => {
  const { Class, context } = load('navigator');
  const nav = new Class();
  nav.isConnected = true;
  nav.render = () => { throw new Error('unexpected render'); };
  assert.doesNotThrow(() => nav.attributeChangedCallback('locale', null, 'en'));
  nav.accessibility = { highContrast: false, glassOpacity: .78 };
  nav.themePreference = 'auto';
  const attrs = new Map();
  nav.getAttribute = key => attrs.get(key) || null;
  nav.setAttribute = (key, value) => {
    const old = nav.getAttribute(key); attrs.set(key, value);
    if (key === 'theme') nav.attributeChangedCallback(key, old, value);
  };
  nav.syncControlState = () => {};
  nav.syncFooters = () => {};
  context.CustomEvent = class {};
  context.window.dispatchEvent = () => {};
  nav.applyTheme('dark', true);
  assert.equal(attrs.get('theme'), 'dark');
  assert.equal(context.document.documentElement.dataset.theme, 'dark');
  nav.setAttribute('theme', 'light');
  assert.equal(nav.themePreference, 'light');
  assert.equal(context.document.documentElement.dataset.theme, 'light');
});

test('navigator glass remains brand-neutral across host page themes', () => {
  const css = readFileSync('src/re8ch-navigator.css', 'utf8');
  assert.doesNotMatch(css, /:host\(\[data-theme=["']dark["']\]\)\s*\{/);
  assert.match(css, /--re8ch-nav-bg-rgb:\s*248 250 252/);
  assert.match(css, /backdrop-filter:\s*blur\(22px\) saturate\(1\.55\)/);
});

test('footer locale follows explicit configuration then the current page path', () => {
  const cases = [
    [{ pathname: '/de/about/', documentLang: 'zh-CN' }, null, 'de'],
    [{ pathname: '/zh-Hant/company/', documentLang: 'en' }, null, 'zh-TW'],
    [{ pathname: '/about/', datasetLocale: 'fr', documentLang: 'de' }, null, 'fr'],
    [{ pathname: '/en/', documentLang: 'en' }, 'pt-PT', 'pt-BR'],
  ];

  for (const [options, explicit, expected] of cases) {
    const { Class } = load('footer', options);
    const footer = new Class();
    footer.hasAttribute = () => false;
    footer.getAttribute = key => key === 'locale' ? explicit : null;
    assert.equal(footer.componentConfig().locale, expected);
  }
});

test('navigator persists explicit GoTrue sessions without legacy auth state', () => {
  const source = readFileSync('src/re8ch-navigator.js', 'utf8');
  assert.doesNotMatch(source, /re8ch\.auth\.identity\.v1|re8ch_identity|\/auth\/start|\/auth\/me/);
  const { Class } = load('navigator');
  const nav = new Class();
  nav.isConnected = false;
  nav.setSession({
    access_token: 'must-not-be-retained',
    refresh_token: 'must-not-be-retained',
    user: { id: 'user-1', email: 'person@example.com', user_metadata: { full_name: 'Person' } },
  });
  assert.deepEqual({ ...nav.goTrueIdentity }, {
    subject: 'user-1', email: 'person@example.com', phone: '', name: 'Person', preferredUsername: '',
  });
  assert.doesNotMatch(JSON.stringify(nav.goTrueIdentity), /must-not-be-retained/);
  assert.match(source, /re8ch\.gotrue\.session\.v1/);
  assert.match(source, /event\.origin !== USER_HUB_ORIGIN/);
  assert.match(source, /BroadcastChannel/);
  assert.match(source, /return_to/);
  nav.setSession(null);
  assert.equal(nav.goTrueIdentity, null);
});

test('auto theme follows the system colour scheme and live changes', () => {
  for (const [matches, expected] of [[true, 'light'], [false, 'dark']]) {
    const listeners = [];
    const query = { matches, addEventListener: (type, fn) => listeners.push([type, fn]), removeEventListener() {} };
    const { Class, context } = load('navigator');
    context.matchMedia = media => { assert.equal(media, '(prefers-color-scheme: light)'); return query; };
    context.CustomEvent = class {};
    context.window.dispatchEvent = () => {};
    const nav = new Class();
    const attrs = new Map();
    nav.getAttribute = key => attrs.get(key) || null;
    nav.setAttribute = (key, value) => attrs.set(key, value);
    nav.syncControlState = () => {};
    nav.syncFooters = () => {};
    nav.applyTheme('auto');
    assert.equal(context.document.documentElement.dataset.theme, expected);
    nav.systemTheme = query;
    nav.systemThemeHandler = () => { if (nav.themePreference === 'auto') nav.applyTheme('auto'); };
    query.matches = !matches;
    nav.systemThemeHandler();
    assert.equal(context.document.documentElement.dataset.theme, expected === 'light' ? 'dark' : 'light');
    nav.applyTheme('dark');
    query.matches = true;
    nav.systemThemeHandler();
    assert.equal(context.document.documentElement.dataset.theme, 'dark', 'explicit choice ignores system changes');
  }
  assert.doesNotMatch(readFileSync('src/re8ch-navigator.js', 'utf8'), /getHours/);
});

test('approved transparent marks have a distinct dark palette and share the same source pixels', () => {
  for (const product of ['among-clusters','advfab','public-edge','bifurcate']) {
    const root = 'PRODUCTS/' + product;
    const png = readFileSync(root + '/PNG/icon.png').toString('base64');
    const light = readFileSync(root + '/SVG/icon-light.svg','utf8');
    const dark = readFileSync(root + '/SVG/icon-dark.svg','utf8');
    assert.equal(readFileSync(root + '/SVG/icon.svg','utf8'),light);
    assert.ok(light.includes(png) && dark.includes(png));
    assert.match(dark, /filter="url\(#night\)"/);
    assert.doesNotMatch(light + dark, /<rect/);
  }
});

test('product navigation uses standalone names while keeping the corporate title', () => {
  const { Class } = load('navigator');
  for (const [product, brand, expected] of [
    ['8iops', null, '8i'], ['biziops', 'Re8ch Biziops', 'Biziops'],
    ['public-edge', 'Public Edge', 'Public Edge'], ['re8ch', 'RE8CH Studio', 'RE8CH Studio'],
  ]) {
    const nav = new Class();
    nav.getAttribute = key => ({product, brand})[key] || null;
    assert.equal(nav.data.brand, expected);
  }
});

test('workspace choices are host-scoped, escaped and exclude credential fields', () => {
  const { Class } = load('navigator');
  const nav = new Class();
  nav.setWorkspaceDirectory({ selected:'team', organizations:[
    {ref:'team', label:'<Team>', token:'never-render'}, {ref:'bad"'}, {ref:'closed', available:false}
  ] });
  const html = nav.renderWorkspace('test');
  assert.match(html, /value="team" selected/);
  assert.match(html, /&lt;Team&gt;/);
  assert.match(html, /value="closed" disabled/);
  assert.doesNotMatch(html, /never-render|bad/);
  nav.setWorkspaceDirectory(null);
  assert.equal(nav.workspace, null);
});

test('sign-on="popup" never moves the page to User Hub, and the default still does once', async () => {
  const source = readFileSync('src/re8ch-navigator.js', 'utf8');
  assert.match(source, /runSilentSignOn\(this\.getAttribute\('sign-on'\) !== 'popup'\)/);
  const block = source.slice(source.indexOf('let silentSignOn = null;'), source.indexOf('class Re8chNavigator'));
  for (const [mayLeave, expected] of [[false, 0], [true, 1]]) {
    let jumps = 0;
    const context = { finishSilentSignOn: async () => null, readGoTrueSession: () => null, silentSignOnAllowed: () => true, startSilentSignOn: async () => { jumps += 1; } };
    await vm.runInNewContext(`${block}; runSilentSignOn(${mayLeave})`, context);
    assert.equal(jumps, expected);
  }
});
