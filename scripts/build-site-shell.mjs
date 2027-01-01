// Builds the shared header and footer for a site of another brand, from the same source
// as RE8CH's own. The site keeps the files and serves them from its own address.
//   node scripts/build-site-shell.mjs shells/pillars.json ../some-website/shell
// What belongs to RE8CH alone stands between "// own:NAME" and "// own:end" in src/. Each
// such block is replaced below; a new block without a replacement stops the build, and so
// does any name of RE8CH that is left in the result.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url));
const text = (file) => read(file).toString('utf8');
const json = (value) => JSON.stringify(value, null, 2);

const signOutLabels = {
  en: 'Sign out', 'zh-CN': '退出', 'zh-TW': '登出', es: 'Cerrar sesión', ar: 'تسجيل الخروج', hi: 'साइन आउट', 'pt-BR': 'Sair', bn: 'সাইন আউট', ru: 'Выйти', ja: 'ログアウト', fr: 'Se déconnecter', de: 'Abmelden', ko: '로그아웃', id: 'Keluar', tr: 'Oturumu kapat', vi: 'Đăng xuất', it: 'Esci', fa: 'خروج', ur: 'سائن آؤٹ', th: 'ออกจากระบบ', pl: 'Wyloguj się', nl: 'Uitloggen', sw: 'Toka', ms: 'Log keluar', fil: 'Mag-sign out', uk: 'Вийти', he: 'יציאה',
};

// Nothing of the company, its account service or its other products may be left.
export const ownNames = /re8ch|锐奇|銳奇|reachieve|user.?hub|gotrue|8iops|biziops|anycam|anysite|compocv|phonaid|湘ICP|湘公网/i;

const blocksOf = (source) => Object.fromEntries([...source.matchAll(/^ *\/\/ own:(?!end)(\S+)\n([\s\S]*?)\n *\/\/ own:end$/gm)].map(([, name, body]) => [name, body]));

function adapt(file, replacements, edits) {
  const source = text(file);
  const unused = new Set(Object.keys(replacements));
  let output = source.replace(/^ *\/\/ own:(?!end)(\S+)\n[\s\S]*?\n *\/\/ own:end$/gm, (_, name) => {
    if (!unused.delete(name)) throw new Error(`${file}: no replacement for the block "${name}"`);
    return replacements[name];
  });
  if (unused.size || output.includes('// own:')) throw new Error(`${file}: blocks do not match: ${[...unused]}`);
  for (const [from, to] of edits) {
    if (output.split(from).length !== 2) throw new Error(`${file}: expected once: ${from}`);
    output = output.replace(from, () => to);
  }
  return output;
}

const rename = (source) => source
  .replaceAll('RE8CH_NAVIGATOR', 'SITE_HEADER').replaceAll('Re8chNavigator', 'SiteHeader').replaceAll('re8ch-navigator', 'site-header')
  .replaceAll('RE8CH', 'SITE').replaceAll('Re8ch', 'Site').replaceAll('re8ch', 'site');

function headerScript(profile, products) {
  const own = blocksOf(text('src/re8ch-navigator.js'));
  const routes = vm.runInNewContext(`${own.routes}; SITE_ROUTES`);
  return adapt('src/re8ch-navigator.js', {
    script: 'const scriptUrl = new URL(scriptElement.src, document.baseURI);',
    'hub-address': '', 'session-key': '', 'session-names': '', identity: '', sessions: '', connect: '', disconnect: '',
    routes: `const SITE_ROUTES = ${json(Object.fromEntries(products.filter(({ id }) => routes[id]).map(({ id }) => [id, routes[id]])))};`,
    products: `const PRODUCT_CONFIG = ${json({
      site: { label: profile.brand.name, href: '/', icon: profile.brand.icon, color: profile.brand.color },
      ...Object.fromEntries(products.map(({ id, label, home, icon, color }) => [id, { label, href: home, icon, color }])),
    })};`,
    links: 'const DEFAULT_LINKS = { re8ch: [], product: [] };',
    'product-alias': "const normalizeProductId = (id) => id || 're8ch';",
    'session-methods': `  // The site says who is signed in: { name, href, signOut } or null. signOut is its function.
  setAccount(account) {
    this.account = account?.name ? account : null;
    if (this.isConnected) this.render();
  }`,
    'set-session': '',
    'account-actions': `    const quickActions = [];
    const accountAction = this.renderAccount('re8ch-nav__action');
    const quickAccountAction = this.renderAccount('re8ch-nav__action re8ch-nav__quick-auth');`,
    account: `  renderAction(action, locale, className = 're8ch-nav__action') {
    const label = escapeHtml(labelText(action.label, locale));
    return \`<a class="\${escapeHtml(className)}" href="\${escapeHtml(action.href || '#')}" rel="\${escapeHtml(action.rel || 'noopener')}" title="\${label}">\${label}</a>\`;
  }

  // Three kinds: nobody signs in here (no account-href), a link to sign in, and the
  // account that the site has set, with a way to sign out.
  renderAccount(className) {
    const words = (labels) => labels[normalizeNavigatorLocale(this.getAttribute('locale'))] || labels.en;
    const address = this.account?.href || this.getAttribute('account-href');
    const url = address ? new URL(address, document.baseURI) : null;
    const href = url && /^https?:$/.test(url.protocol) ? escapeHtml(url.href) : '';
    if (!this.account) {
      const label = escapeHtml(this.getAttribute('account-label') || words(SIGN_IN_LABELS));
      return href ? \`<a class="\${className}" href="\${href}" title="\${label}" data-auth-state="signed-out">\${label}</a>\` : '';
    }
    const name = escapeHtml(this.account.name);
    return (href ? \`<a class="\${className}" href="\${href}" title="\${name}" data-auth-state="signed-in">\${name}</a>\`
      : \`<span class="\${className}" title="\${name}" data-auth-state="signed-in">\${name}</span>\`)
      + (this.account.signOut ? \`<button class="\${className}" type="button" data-sign-out>\${escapeHtml(words(SIGN_OUT_LABELS))}</button>\` : '');
  }`,
    popup: `    this.shadowRoot.querySelectorAll('[data-sign-out]').forEach((button) => {
      button.addEventListener('click', async () => {
        button.disabled = true;
        try { await this.account?.signOut?.(); } finally { button.disabled = false; }
      }, { signal });
    });`,
  }, [
    ["'glass-opacity', 'link-layout']", "'glass-opacity', 'link-layout', 'account-href', 'account-label']"],
    ["productId === 're8ch' ? title : title.replace(/^RE8CH\\s+/i, '')", 'title'],
    // A mark with a light and a dark form takes the one that shows on what is behind it.
    ["this.data.productId === '8iops' && strip", 'strip'],
    ["original.replace('/icon.svg', '/icon-dark.svg')", "original.replace('/icon-light.svg', '/icon-dark.svg')"],
    ['const SIGN_IN_LABELS = {', `const SIGN_OUT_LABELS = ${JSON.stringify(signOutLabels)};\nconst SIGN_IN_LABELS = {`],
  ]);
}

function footerScript(profile, products) {
  const own = blocksOf(text('src/re8ch-footer.js'));
  const content = vm.runInNewContext(`${own.content}; FOOTER_CONTENT`);
  const words = Object.fromEntries(Object.entries(content).map(([locale, copy]) => [locale, {
    products: Object.fromEntries(products.map(({ id }) => [id, copy.products[id]]).filter(([, label]) => label)),
    pause: copy.pause, home: copy.home,
  }]));
  return adapt('src/re8ch-footer.js', {
    'themed-icon': `function themedProductIcon(src, theme) {
  return String(src || '').replace(/\\/icon-(?:light|dark)\\.svg/, \`/icon-\${theme === 'dark' ? 'dark' : 'light'}.svg\`);
}`,
    script: 'const scriptUrl = new URL(scriptElement.src, document.baseURI);',
    products: `const RE8CH_FOOTER_CONFIG = ${json({
      brand: { logoSrc: profile.brand.icon, name: profile.brand.name, homeHref: profile.brand.href },
      layout: { maxWidth: '1600px' },
      products: products.map(({ id, label, href, icon, color, description }) => ({ id, label, href, icon, brandColor: color, description })),
      contacts: (profile.footerLinks || []).map(({ label, href }) => ({ label, href })),
      legal: { copyright: profile.copyright || '' },
    })};`,
    content: `const FOOTER_CONTENT = ${json(words)};`,
    'base-config': 'const baseConfig = () => mergeConfig(RE8CH_FOOTER_CONFIG, window.RE8CH_FOOTER_CONFIG);',
    'product-alias': "const normalizeProductId = (value) => String(value || '').trim().toLowerCase();",
    records: '',
    config: `    if (!this.hasAttribute('products-label')) data.layout.productsLabel = copy.productsLabel;
    data.brand.name = translated(data.brand.name, locale);
    data.companyRecords = [];
    data.locale = locale;
    data.copy = copy;
    const productIds = splitIds(this.getAttribute('product-ids'));
    if (productIds.length) data.products = data.products.filter((product) => productIds.includes(product.id));`,
    bottom: `  renderBottom(contacts, legal, copy, locale) {
    return \`
      <div class="re8ch-footer__bottom">
        <span class="re8ch-footer__copyright">\${escapeHtml(translated(legal.copyright, locale))}</span>
        <nav class="re8ch-footer__contact-row" aria-label="\${escapeHtml(copy.contact)}">
          \${contacts.map(({ label, href }) => \`<a href="\${escapeHtml(href)}" rel="noopener"><span>\${escapeHtml(translated(label, locale))}</span></a>\`).join('')}
        </nav>
      </div>\`;
  }`,
  }, [
    ['aria-label="RE8CH"', 'aria-label="${escapeHtml(data.brand.name)}"'],
    ["product.id === 'observable' ? 'Siren' : brandLabel", 'brandLabel'],
    ["${this.hasAttribute('hide-records') ? '' : this.renderCompanyRecords(data.companyRecords, data.layout.recordsVisible, data.copy)}", ''],
    ['localizedHref(brand.homeHref, locale)', 'productHref(brand.homeHref, locale)'],
    ['<img src="${escapeHtml(brand.logoSrc)}" alt="" loading="lazy">', '${productIcon(brand.logoSrc)}'],
  ]);
}

// Returns the files of the shell: { name: Buffer }.
export function buildShell(profile) {
  const registry = JSON.parse(text('dist/portfolio/v1/web.json'));
  const known = Object.values(registry.products).map(({ brand }) => brand).filter(Boolean);
  const products = (profile.products || []).map((entry) => {
    const product = typeof entry === 'string' ? known.find(({ key }) => key === entry) : entry;
    if (!product) throw new Error(`unknown product: ${entry}`);
    const icon = product.icon?.replace(/\/icon\.svg$/, '/icon-light.svg');
    return { ...product, id: product.key || product.id, home: product.home || product.href, icon: icon && existsSync(new URL(`../${icon}`, import.meta.url)) ? icon : product.icon };
  });
  const files = {
    'site-header.js': rename(headerScript(profile, products)),
    'site-header.css': rename(text('src/re8ch-navigator.css')),
    'site-footer.js': rename(footerScript(profile, products)),
    'site-footer.css': rename(text('src/re8ch-footer.css')),
  };
  for (const icon of [profile.brand.icon, ...products.map((product) => product.icon)].filter(Boolean)) {
    for (const name of new Set([icon, icon.replace('/icon-light.svg', '/icon-dark.svg')])) files[name] = read(name);
  }
  for (const [name, content] of Object.entries(files)) {
    const found = `${name}\n${content}`.match(ownNames);
    if (found) throw new Error(`${name} still names RE8CH: ${found[0]}`);
    files[name] = Buffer.from(content);
  }
  const sha256 = (content) => createHash('sha256').update(content).digest('hex');
  const sums = Object.fromEntries(Object.keys(files).sort().map((name) => [name, sha256(files[name])]));
  files['shell.json'] = Buffer.from(`${json({ version: sha256(JSON.stringify(sums)).slice(0, 10), files: sums })}\n`);
  return files;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , profile, out] = process.argv;
  if (!out) throw new Error('usage: build-site-shell.mjs PROFILE.json DIRECTORY');
  const files = buildShell(JSON.parse(readFileSync(profile, 'utf8')));
  // Only a directory that holds a shell, or nothing yet, is replaced.
  if (existsSync(out) && !existsSync(join(out, 'shell.json'))) throw new Error(`${out} exists and is not a shell`);
  rmSync(out, { recursive: true, force: true });
  for (const [name, content] of Object.entries(files)) {
    mkdirSync(dirname(join(out, name)), { recursive: true });
    writeFileSync(join(out, name), content);
  }
  console.log(`${out}: ${JSON.parse(files['shell.json']).version}`);
}
