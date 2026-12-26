import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { paintings } from '../src/data/paintings.js';
import { cds } from '../src/data/cds.js';
import {
  SITE_URL,
  SITEMAP_PATH,
  absoluteUrl,
  getPageMeta,
  getPrerenderFile,
  getPrerenderPaths,
  getSitemapEntries,
  renderHeadTags,
  renderSitemap,
} from '../src/seo.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('home page meta has canonical, Open Graph and MusicGroup JSON-LD', () => {
  const meta = getPageMeta('/');
  assert.equal(meta.canonical, `${SITE_URL}/`);
  assert.equal(meta.url, `${SITE_URL}/`);
  assert.match(meta.robots, /^index, follow/);
  assert.match(meta.title, /VARK/);
  assert.equal(meta.image, `${SITE_URL}/og-image.png`);
  assert.equal(meta.jsonLd['@graph'][0]['@type'], 'WebSite');
  const artist = meta.jsonLd['@graph'].find((node) => node['@type'] === 'MusicGroup');
  assert.ok(artist);
  assert.equal(artist.name, 'VARK');
  assert.ok(artist.sameAs.some((url) => url.includes('open.spotify.com/artist/')));
  assert.ok(artist.sameAs.every((url) => !url.includes('?')));
});

test('shop page meta includes an ItemList of every product', () => {
  const meta = getPageMeta('/shop');
  assert.equal(meta.canonical, `${SITE_URL}/shop`);
  const list = meta.jsonLd['@graph'].find((node) => node['@type'] === 'ItemList');
  assert.equal(list.numberOfItems, paintings.length + cds.length);
  assert.equal(list.itemListElement.length, paintings.length + cds.length);
});

test('category query normalises to the shop canonical URL', () => {
  const meta = getPageMeta('/shop?cat=paintings');
  assert.equal(meta.path, '/shop');
  assert.equal(meta.canonical, `${SITE_URL}/shop`);
});

test('painting product meta exposes Product schema with INR offer', () => {
  const painting = paintings[0];
  const meta = getPageMeta(`/shop/item/painting/${painting.id}`);
  assert.equal(meta.canonical, `${SITE_URL}/shop/item/painting/${painting.id}`);
  assert.match(meta.title, new RegExp(painting.id === 'p01' ? 'UNTITLED' : painting.title));
  const product = meta.jsonLd['@graph'].find((node) => node['@type'] === 'Product');
  assert.equal(product.name, painting.title);
  assert.equal(product.sku, `painting-${painting.id}`);
  assert.equal(product.offers.price, String(painting.price));
  assert.equal(product.offers.priceCurrency, 'INR');
  assert.equal(product.offers.availability, 'https://schema.org/InStock');
  assert.equal(product.image[0], absoluteUrl(painting.image));
  assert.ok(meta.jsonLd['@graph'].some((node) => node['@type'] === 'BreadcrumbList'));
  const html = renderHeadTags(meta);
  assert.ok(!html.includes('og:image:width'));
  assert.ok(html.includes('og:image:alt'));
});

test('CD product meta exposes Product schema with CD details', () => {
  const cd = cds[0];
  const meta = getPageMeta(`/shop/item/cd/${cd.id}`);
  const product = meta.jsonLd['@graph'].find((node) => node['@type'] === 'Product');
  assert.equal(product.name, cd.title);
  assert.equal(product.category, 'Music CD');
  assert.equal(product.offers.price, String(cd.price));
  assert.ok(meta.description.length <= 161);
  assert.ok(product.additionalProperty.some((prop) => prop.name === 'Track count'));
});

test('cart, checkout and unknown routes are noindex without canonical', () => {
  for (const route of ['/shop/cart', '/shop/checkout', '/does-not-exist', '/shop/item/painting/nope']) {
    const meta = getPageMeta(route);
    assert.equal(meta.robots, 'noindex, follow', route);
    assert.equal(meta.canonical, null, route);
    assert.equal(meta.jsonLd, null, route);
  }
});

test('renderHeadTags outputs escaped meta tags and safe JSON-LD', () => {
  const meta = getPageMeta('/shop/item/painting/p01');
  const html = renderHeadTags(meta);
  assert.ok(html.includes('<!--seo:start-->'));
  assert.ok(html.includes('<!--seo:end-->'));
  assert.ok(html.includes('<link rel="canonical"'));
  assert.ok(html.includes('property="og:image"'));
  assert.ok(html.includes('name="twitter:card"'));
  const match = html.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(match);
  const parsed = JSON.parse(match[1]);
  assert.equal(parsed['@context'], 'https://schema.org');

  const unsafe = renderHeadTags({
    ...meta,
    title: 'A & B <script>alert(1)</script>',
    description: 'Quote " and </script>',
  });
  assert.ok(unsafe.includes('A &amp; B &lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.equal((unsafe.match(/<\/script>/g) || []).length, 1);
});

test('sitemap includes all indexable routes, product images and excludes private pages', () => {
  const xml = renderSitemap();
  assert.ok(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>'));
  assert.ok(xml.trimEnd().endsWith('</urlset>'));
  assert.ok(xml.includes(`<loc>${SITE_URL}/</loc>`));
  assert.ok(xml.includes(`<loc>${SITE_URL}/shop</loc>`));
  for (const painting of paintings) {
    assert.ok(xml.includes(`<loc>${SITE_URL}/shop/item/painting/${painting.id}</loc>`));
  }
  for (const cd of cds) {
    assert.ok(xml.includes(`<loc>${SITE_URL}/shop/item/cd/${cd.id}</loc>`));
  }
  assert.ok(!xml.includes('/shop/cart'));
  assert.ok(!xml.includes('/shop/checkout'));
  assert.ok(!xml.includes('?cat='));
  assert.ok(xml.includes('<image:loc>'));
  assert.ok(!/&(?!amp;|lt;|gt;|quot;|apos;)/.test(xml));
});

test('committed sitemap, robots.txt and OG image are in sync', () => {
  const sitemapFile = fs.readFileSync(path.join(root, 'public', 'sitemap.xml'), 'utf8');
  assert.equal(sitemapFile, renderSitemap());
  const robots = fs.readFileSync(path.join(root, 'public', 'robots.txt'), 'utf8');
  assert.ok(robots.includes(`Sitemap: ${SITE_URL}${SITEMAP_PATH}`));
  assert.ok(robots.includes('User-agent: *'));
  assert.ok(robots.includes('Allow: /'));
  assert.ok(robots.includes('Disallow: /shop/cart'));
  assert.ok(robots.includes('Disallow: /shop/checkout'));
  assert.ok(fs.existsSync(path.join(root, 'public', 'og-image.png')));
});

test('prerender paths cover indexable pages plus noindex cart/checkout', () => {
  const paths = new Set(getPrerenderPaths());
  assert.ok(paths.has('/'));
  assert.ok(paths.has('/shop'));
  assert.ok(paths.has('/shop/cart'));
  assert.ok(paths.has('/shop/checkout'));
  const sitemapPaths = new Set(getSitemapEntries().map((entry) => entry.path));
  for (const sitemapPath of sitemapPaths) {
    assert.ok(paths.has(sitemapPath), sitemapPath);
  }
  for (const entry of getSitemapEntries()) {
    assert.equal(entry.path, new URL(entry.path, `${SITE_URL}/`).pathname);
  }
  assert.equal(getPrerenderFile('/'), 'index.html');
  assert.equal(getPrerenderFile('/shop'), 'shop.html');
  assert.equal(getPrerenderFile('/shop/item/painting/p01'), 'shop/item/painting/p01.html');
  assert.equal(getPrerenderFile('/shop/cart/'), 'shop/cart.html');
});
