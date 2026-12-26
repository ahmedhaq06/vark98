import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderSitemap } from '../src/seo.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'public', 'sitemap.xml');
const next = renderSitemap();
const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : '';

if (current !== next) {
  fs.writeFileSync(target, next);
  console.log(`Wrote ${path.relative(root, target)}`);
} else {
  console.log(`${path.relative(root, target)} is up to date`);
}
