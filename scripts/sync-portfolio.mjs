// Embeds the product portfolio web registry into the shared components.
// Source of truth: re8ch/product-portfolio portfolio/products.yaml (ruby marketing/portfolio.rb web).
import { readFileSync, writeFileSync } from 'node:fs';

const registry = JSON.parse(readFileSync(new URL('../dist/portfolio/v1/web.json', import.meta.url), 'utf8'));
const pattern = /(\/\/ portfolio:begin[^\n]*\n)[\s\S]*?(\n\s*\/\/ portfolio:end)/;
const brands = Object.values(registry.products).map(product => product.brand).filter(Boolean);

const blocks = {
  'dist/contact/v1/card.js': `  const portfolio = ${JSON.stringify({ products: registry.products, hosts: registry.hosts })};`,
  'src/re8ch-footer.js': `const PORTFOLIO_RAIL = ${JSON.stringify(brands.filter(brand => brand.rail).sort((a, b) => a.rail - b.rail)
    .map(({ key, label, href, icon, color, rail }) => ({ id: key, label, href, icon, brandColor: color, rail })), null, 2)};`,
  'src/re8ch-navigator.js': `const PORTFOLIO_PRODUCTS = ${JSON.stringify(Object.fromEntries(brands
    .map(({ key, label, home, icon, color }) => [key, { label, href: home, icon, color }])), null, 2)};`,
};
const copies = { 'src/re8ch-footer.js': ['dist/re8ch-footer.js', 'dist/current/re8ch-footer.js'],
  'src/re8ch-navigator.js': ['dist/re8ch-navigator.js', 'dist/current/re8ch-navigator.js'] };

export function embedded(file, source = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')) {
  if (!pattern.test(source)) throw new Error(`${file} is missing portfolio markers`);
  return source.replace(pattern, (_, begin, end) => `${begin}${blocks[file]}${end}`);
}
export const files = Object.keys(blocks);

if (import.meta.url === `file://${process.argv[1]}`) {
  for (const file of files) {
    const output = embedded(file);
    for (const target of [file, ...(copies[file] || [])]) writeFileSync(new URL(`../${target}`, import.meta.url), output);
  }
}
