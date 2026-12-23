// Embeds the product portfolio web registry into the contact card.
// Source of truth: re8ch/product-portfolio portfolio/products.yaml (ruby marketing/portfolio.rb web).
import { readFileSync, writeFileSync } from 'node:fs';

const registry = new URL('../dist/portfolio/v1/web.json', import.meta.url);
const card = new URL('../dist/contact/v1/card.js', import.meta.url);
const pattern = /(\/\/ portfolio:begin[^\n]*\n)[\s\S]*?(\n\s*\/\/ portfolio:end)/;

export function embedded(source = readFileSync(card, 'utf8')) {
  const { products, hosts } = JSON.parse(readFileSync(registry, 'utf8'));
  if (!pattern.test(source)) throw new Error('card.js is missing portfolio markers');
  return source.replace(pattern, (_, begin, end) => `${begin}  const portfolio = ${JSON.stringify({ products, hosts })};${end}`);
}

if (import.meta.url === `file://${process.argv[1]}`) writeFileSync(card, embedded());
