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
  for (const [component, version] of [['navigator', '20270101-708e927'], ['footer', '20261226-d33b5de']]) for (const extension of ['css', 'js']) {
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
  const record = instance.renderCompanyRecord({ name: 'Registry', description: 'Record', detail: 'Verify', href: '/', logo: 'duns.svg', icon: 'certificate' });
  assert.match(record, /https:\/\/zh-brand-assets\.re8ch\.com\/dist\/trust-marks\/duns\.svg/);
});

test('a site names its own sign-in link', () => {
  const { Class } = load('navigator');
  const nav = new Class();
  const render = attributes => { nav.getAttribute = key => attributes[key] ?? null; return nav.renderUserHubAction(null); };
  const href = 'https://bifurc.org/app/';
  assert.match(render({ 'account-href': href }), />User Hub ↗<\/a>$/);
  assert.match(render({ 'account-href': href, 'account-label': '<b>Sign in' }), /href="https:\/\/bifurc\.org\/app\/".*>&lt;b&gt;Sign in<\/a>$/);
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

test('both containers move only on overflow, pause, and reverse at their bounds', () => {
  const { Class, context, callbacks } = load('footer');
  const footer = new Class();
  const makeRail = (width) => {
    const viewport = { scrollWidth: width, clientWidth: 300, scrollLeft: 0, addEventListener() {} };
    const toggle = { hidden: true, addEventListener() {} };
    const buttons = [-1, 1].map(value => ({ dataset: { scrollDir: String(value) }, addEventListener() {} }));
    return { dataset: {}, viewport, toggle, buttons,
      querySelector: selector => selector === '[data-scroll-viewport]' ? viewport : selector === '[data-marquee-pause]' ? toggle : {},
      querySelectorAll: () => buttons };
  };
  const rails = [makeRail(200), makeRail(500)];
  footer.querySelector = () => null;
  footer.querySelectorAll = () => rails;
  footer.matches = () => false;
  footer.setupScrollRails();
  assert.equal(rails[0].dataset.overflow, 'false');
  assert.equal(rails[0].toggle.hidden, true);
  assert.equal(rails[1].toggle.hidden, false);
  let time = 1000;
  const tick = () => { const [id, fn] = callbacks.entries().next().value; callbacks.delete(id); fn(time); time += 50; };
  tick(); tick();
  assert.equal(rails[0].viewport.scrollLeft, 0);
  assert.equal(rails[1].viewport.scrollLeft, .6);
  for (const stop of [() => { rails[1].dataset.paused = 'true'; }, () => { context.document.documentElement.dataset.re8chReduceMotion = 'true'; }, () => { context.matchMedia = () => ({ matches: true }); }, () => { context.document.hidden = true; }, () => { footer.matches = () => true; }]) {
    rails[1].dataset.paused = 'false'; context.document.documentElement.dataset.re8chReduceMotion = 'false';
    context.matchMedia = () => ({ matches: false }); context.document.hidden = false; footer.matches = () => false;
    stop(); const before = rails[1].viewport.scrollLeft; tick(); assert.equal(rails[1].viewport.scrollLeft, before);
  }
  footer.matches = () => false;
  rails[1].autoPosition = 199.8; tick();
  assert.equal(rails[1].viewport.scrollLeft, 200);
  assert.equal(rails[1].autoDirection, -1);
  rails[0].viewport.scrollWidth = 600;
  rails[1].viewport.clientWidth = 600;
  footer.updateScrollRails();
  assert.equal(rails[0].dataset.overflow, 'true', 'a translation or resize can make either container overflow');
  assert.equal(rails[1].dataset.overflow, 'false');
  assert.equal(rails[1].viewport.scrollLeft, 0);
  assert.equal(rails[1].toggle.hidden, true);
  footer.setupScrollRails();
  assert.equal(callbacks.size, 1, 're-render must cancel the old animation loop');
  rails.forEach(rail => { rail.viewport.scrollWidth = 100; });
  footer.updateScrollRails(); tick();
  assert.equal(callbacks.size, 0, 'fitting containers do not run an idle frame loop');
  rails[0].viewport.scrollWidth = 600;
  footer.updateScrollRails();
  assert.equal(callbacks.size, 1, 'overflow after resize restarts automatic movement');
});

test('all 27 locales cover every product, brand and record detail', () => {
  const { Class } = load('footer');
  const locales = ['en', 'zh-CN', 'zh-TW', 'es', 'ar', 'hi', 'pt-BR', 'bn', 'ru', 'ja', 'fr', 'de', 'ko', 'id', 'tr', 'vi', 'it', 'fa', 'ur', 'th', 'pl', 'nl', 'sw', 'ms', 'fil', 'uk', 'he'];
  const footer = new Class();
  footer.hasAttribute = () => false;
  for (const locale of locales) {
    footer.getAttribute = key => key === 'locale' ? locale : null;
    const config = footer.componentConfig();
    assert.equal(config.locale, locale);
    assert.ok(config.brand.name);
    for (const product of config.products) {
      assert.ok(config.copy.products[product.id], `${locale}: ${product.id}`);
      const html = footer.renderProduct(product, '', locale, config.copy);
      if (locale === 'en' || ['cluster', 'observable', 'registry-image'].includes(product.id)) assert.ok(html.includes(product.label));
      else {
        assert.ok(html.includes(config.copy.products[product.id].replaceAll('&', '&amp;')));
        assert.ok(!html.includes(`${product.label} ·`), `${locale}: mixed product label`);
      }
    }
    assert.equal(config.companyRecords.length, 5);
    for (const record of config.companyRecords) {
      for (const key of ['name', 'description', 'detail', 'action']) assert.ok(record[key], `${locale}: ${record.id}.${key}`);
      assert.ok(!record.detail.includes('{name}'));
      if (!locale.startsWith('zh')) assert.ok(!record.detail.includes('公开'));
    }
    assert.ok(!config.companyRecords.some(record => record.id === 'icp'));
    assert.equal(config.companyRecords.find(record => record.id === 'duns').description, '12-474-2472');
  }
});

test('company records are direct links without tooltip state', () => {
  const { Class } = load('footer');
  const footer = new Class();
  const html = footer.renderCompanyRecord({
    name: 'Official record', description: 'Registry', detail: 'Verify', action: 'Open',
    href: 'https://example.test/record', icon: 'certificate',
  });
  assert.match(html, /<a class="re8ch-footer__trust-mark"/);
  assert.match(html, /href="https:\/\/example\.test\/record"/);
  assert.doesNotMatch(html, /aria-haspopup|aria-expanded|data-record-|<button/);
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
  assert.doesNotMatch(source, /re8ch\.auth\.identity\.v1|re8ch_identity|\/auth\/me/);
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

test('site-account shows the sign-in of the site itself, and falls back to User Hub', async () => {
  const answers = {
    out: { status: 200, body: { defaultSource: 're8ch', sources: ['re8ch'], user: null } },
    in: { status: 200, body: { defaultSource: 're8ch', user: { source: 're8ch', subject: 'u1', name: '<Ann>', email: null } } },
    missing: { status: 404, body: {} }, page: { status: 200, body: 'not json' },
  };
  for (const [name, { status, body }] of Object.entries(answers)) {
    const { Class, context } = load('navigator');
    Object.assign(context, { URLSearchParams, location: { origin: 'https://pilrs.org', hostname: 'pilrs.org', pathname: '/zh-CN/' },
      matchMedia: () => ({ matches: false }), fetch: async (url, options) => { assert.equal(url, '/auth/session'); assert.equal(options.credentials, 'same-origin'); return new Response(typeof body === 'string' ? body : JSON.stringify(body), { status }); } });
    context.localStorage.getItem = () => null;
    const nav = new Class();
    let hub = 0;
    Object.assign(nav, { shadowRoot: {}, isConnected: true, render() {}, applyTheme() {}, applyAccessibility() {}, connectRe8chSession() { hub += 1; },
      getAttribute: (key) => ({ 'site-account': '/zh-CN/account/', locale: 'zh-CN' })[key] ?? null });
    nav.connectedCallback();
    await new Promise((done) => setTimeout(done, 5));
    assert.equal(hub, ['missing', 'page'].includes(name) ? 1 : 0, name);
    if (hub) { assert.equal(nav.siteSession, undefined); continue; }
    const html = nav.renderUserHubAction(null);
    if (name === 'out') assert.match(html, /href="https:\/\/pilrs\.org\/auth\/start\?source=re8ch&amp;return_to=%2Fzh-CN%2F"[^>]*data-auth-state="signed-out">登录</);
    else assert.match(html, /href="https:\/\/pilrs\.org\/zh-CN\/account\/"[^>]*data-auth-state="signed-in">&lt;Ann&gt;</);
  }
});

test('navigator leaves the page once per failed silent sign-on and announces success', async () => {
  const source = readFileSync('src/re8ch-navigator.js', 'utf8');
  const block = source.slice(source.indexOf('const SSO_PENDING_KEY'), source.indexOf('class Re8chNavigator'));
  for (const [name, answers, calls, signedIn] of [['down', [null, null], 2, false], ['one lost request', [null, 200], 3, true], ['refused', [400], 1, false]]) {
    const storage = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
    const sessionStorage = storage(), localStorage = storage();
    sessionStorage.setItem('re8ch.sso.pending', JSON.stringify({ state: 's', verifier: 'v', back: 'https://catalog.re8ch.com/' }));
    let jumps = 0, fetches = 0, stored = null;
    const context = { sessionStorage, localStorage, URL, URLSearchParams, Date, Promise, setTimeout: (fn) => fn(),
      SSO_ORIGINS: ['https://catalog.re8ch.com'], SSO_TOKEN_URL: 'token', SSO_USER_URL: 'user', SSO_CLIENT_ID: 'c', navigator: { userAgent: 'Chrome' },
      window: {}, document: { cookie: 're8ch_hub=1' }, sameSiteAsHub: () => true, readGoTrueSession: () => stored, writeGoTrueSession: (v) => { stored = v; },
      location: { origin: 'https://catalog.re8ch.com', hostname: 'catalog.re8ch.com', pathname: '/', hash: '', href: 'https://catalog.re8ch.com/?code=c&state=s', search: '?code=c&state=s', replace: () => { jumps += 1; } }, history: { replaceState() {} },
      fetch: async (url) => { fetches += 1; if (url === 'user') return { ok: true, json: async () => ({ id: 'u' }) }; const a = answers.shift(); if (a === null) throw new TypeError('no answer'); return { ok: a === 200, json: async () => ({ access_token: 't' }) }; } };
    context.window.top = context.window;
    const session = await vm.runInNewContext(`${block}; startSilentSignOn = async () => { location.replace(); }; runSilentSignOn(true)`, context);
    assert.equal(fetches, calls, name);
    assert.equal(jumps, 0, name);
    assert.equal(!!session, signedIn, name);
    assert.equal(!!sessionStorage.getItem('re8ch.sso.pause-until'), !signedIn, name);
  }
  assert.match(source, /if \(session\) window\.dispatchEvent\(new CustomEvent\(GO_TRUE_MESSAGE_TYPE/);
});
