import { paintings } from './data/paintings.js';
import { cds } from './data/cds.js';
import { site, shop } from './config.js';
import { formatPrice } from './format.js';

export const SITE_URL = 'https://vark98.com';
export const SITE_NAME = site.artist || 'VARK';
export const SITE_LOCALE = 'en_IN';
export const DEFAULT_OG_IMAGE = '/og-image.png';
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const SITEMAP_PATH = '/sitemap.xml';

export const SEO_START = '<!--seo:start-->';
export const SEO_END = '<!--seo:end-->';
export const SEO_BLOCK_RE = /<!--seo:start-->[\s\S]*?<!--seo:end-->/;

const HOME_TITLE = 'VARK — Desi Hip Hop / Rap Artist, Paintings & Music CDs';
const HOME_DESCRIPTION =
  'Official site of VARK — Desi Hip Hop / rap artist, painter and director. Stream music, view original paintings, buy CDs and book live shows.';
const DEFAULT_IMAGE_ALT = 'VARK — Desi Hip Hop / Rap artist, original paintings and music CDs';
const ROBOTS_INDEX = 'index, follow, max-image-preview:large';
const ROBOTS_NOINDEX = 'noindex, follow';

const cleanUrl = (value) => {
  try {
    const url = new URL(value);
    url.search = '';
    url.hash = '';
    return url.toString();
  } catch {
    return '';
  }
};

const sameAs = [...new Set(site.socials.map((social) => cleanUrl(social.url)).filter(Boolean))];

function truncate(value, maxLength = 160) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  if (text.length <= maxLength) return text;
  const cut = text.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLength * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function absoluteUrl(path = '/') {
  try {
    return new URL(path, `${SITE_URL}/`).toString();
  } catch {
    return `${SITE_URL}/`;
  }
}

export function normalizePath(input = '/') {
  if (typeof input !== 'string' || !input.trim()) return '/';
  let value = input.trim();
  const originMatch = value.match(/^https?:\/\/[^/]+/i);
  if (originMatch) value = value.slice(originMatch[0].length) || '/';
  const queryIndex = value.search(/[?#]/);
  if (queryIndex !== -1) value = value.slice(0, queryIndex);
  if (!value.startsWith('/')) value = `/${value}`;
  const trimmed = value.replace(/\/+$/, '');
  return trimmed || '/';
}

function baseFields(path, overrides) {
  const url = absoluteUrl(path);
  return {
    path,
    url,
    canonical: url,
    robots: ROBOTS_INDEX,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    imageAlt: DEFAULT_IMAGE_ALT,
    imageWidth: OG_IMAGE_WIDTH,
    imageHeight: OG_IMAGE_HEIGHT,
    type: 'website',
    jsonLd: null,
    ...overrides,
  };
}

function productImagePaths(item) {
  const images = item.images?.length ? item.images : [item.image];
  return images.filter(Boolean);
}

function buildHomeMeta() {
  const fields = baseFields('/', {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  });
  return {
    ...fields,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${fields.url}#website`,
          url: fields.url,
          name: SITE_NAME,
          description: HOME_DESCRIPTION,
          inLanguage: 'en',
          publisher: { '@id': `${fields.url}#artist` },
        },
        {
          '@type': 'MusicGroup',
          '@id': `${fields.url}#artist`,
          name: SITE_NAME,
          alternateName: 'VARK98',
          genre: ['Desi Hip Hop', 'Rap', 'Hip Hop'],
          description:
            'VARK is a soul-full, surrealist, abstract expressionist, New Age radical artist making rap music, paintings and films.',
          url: fields.url,
          image: fields.image,
          sameAs,
        },
      ],
    },
  };
}

function buildShopMeta() {
  const description =
    'Shop original paintings and music CDs by VARK. Explore acrylic, oil pastel and mixed-media artworks plus limited-run hip hop albums. Shipping across India.';
  const fields = baseFields('/shop', {
    title: 'Shop — Original Paintings & Music CDs | VARK',
    description,
  });
  const products = [
    ...paintings.map((painting) => ({
      name: painting.title,
      url: absoluteUrl(`/shop/item/painting/${painting.id}`),
    })),
    ...cds.map((cd) => ({
      name: cd.title,
      url: absoluteUrl(`/shop/item/cd/${cd.id}`),
    })),
  ];
  return {
    ...fields,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          '@id': `${fields.url}#webpage`,
          url: fields.url,
          name: fields.title,
          description,
          isPartOf: { '@id': `${absoluteUrl('/')}#website` },
          breadcrumb: { '@id': `${fields.url}#breadcrumb` },
        },
        {
          '@type': 'BreadcrumbList',
          '@id': `${fields.url}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: fields.url },
          ],
        },
        {
          '@type': 'ItemList',
          '@id': `${fields.url}#products`,
          numberOfItems: products.length,
          itemListElement: products.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: product.name,
            url: product.url,
          })),
        },
      ],
    },
  };
}

function paintingDescription(painting, sold) {
  const details = [painting.medium, painting.size, painting.year].filter(Boolean).join(', ');
  const priceText = sold ? 'Sold' : `${formatPrice(painting.price)}, ships across India`;
  return truncate(`${painting.title} — original painting by VARK${details ? ` (${details})` : ''}. ${priceText}.`);
}

function cdDescription(cd, sold) {
  if (cd.description) return truncate(cd.description);
  const tracks = cd.trackCount || cd.tracks?.length;
  const details = [cd.year, tracks ? `${tracks} tracks` : 'music CD'].filter(Boolean).join(', ');
  const priceText = sold ? 'Sold out' : `${formatPrice(cd.price)}, ships across India`;
  return truncate(`${cd.title} — ${details} by VARK. ${priceText}.`);
}

function productProperties(item, isPainting) {
  const props = [];
  if (item.medium) props.push({ '@type': 'PropertyValue', name: 'Medium', value: item.medium });
  if (item.size) props.push({ '@type': 'PropertyValue', name: 'Size', value: item.size });
  if (item.year) props.push({ '@type': 'PropertyValue', name: 'Year', value: String(item.year) });
  if (!isPainting) {
    const tracks = item.trackCount || item.tracks?.length;
    if (tracks) props.push({ '@type': 'PropertyValue', name: 'Track count', value: String(tracks) });
  }
  return props;
}

function buildProductMeta(type, item, path) {
  const isPainting = type === 'painting';
  const kindLabel = isPainting ? 'Original Painting' : 'Music CD';
  const sold = isPainting ? Boolean(item.sold) : item.stock === 0;
  const productUrl = absoluteUrl(path);
  const imagePaths = productImagePaths(item);
  const images = imagePaths.map((imagePath) => absoluteUrl(imagePath));
  const description = isPainting ? paintingDescription(item, sold) : cdDescription(item, sold);
  const paintingDetails = [item.medium, item.size, item.year].filter(Boolean).join(', ');
  const schemaDescription =
    item.description ||
    (isPainting
      ? `${item.title} — original painting by VARK${paintingDetails ? ` (${paintingDetails})` : ''}.`
      : `${item.title} — music CD by VARK${item.year ? ` (${item.year})` : ''}.`);
  const offers = {
    '@type': 'Offer',
    url: productUrl,
    price: String(item.price ?? 0),
    priceCurrency: shop.currency || 'INR',
    availability: sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
    itemCondition: 'https://schema.org/NewCondition',
    seller: { '@type': 'Organization', name: SITE_NAME, url: absoluteUrl('/') },
  };
  const fields = baseFields(path, {
    title: `${item.title} — ${kindLabel} by VARK`,
    description,
    image: images[0] || absoluteUrl(DEFAULT_OG_IMAGE),
    imageAlt: `${item.title} — ${kindLabel} by VARK`,
    imageWidth: null,
    imageHeight: null,
    type: 'product',
  });
  return {
    ...fields,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          '@id': `${productUrl}#breadcrumb`,
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
            { '@type': 'ListItem', position: 2, name: 'Shop', item: absoluteUrl('/shop') },
            { '@type': 'ListItem', position: 3, name: item.title, item: productUrl },
          ],
        },
        {
          '@type': 'Product',
          '@id': `${productUrl}#product`,
          name: item.title,
          description: schemaDescription,
          image: images,
          sku: `${type}-${item.id}`,
          category: kindLabel,
          brand: { '@type': 'Brand', name: SITE_NAME },
          offers,
          additionalProperty: productProperties(item, isPainting),
        },
      ],
    },
  };
}

function buildNoIndexMeta(path, title, description) {
  return baseFields(path, {
    title,
    description,
    canonical: null,
    robots: ROBOTS_NOINDEX,
  });
}

export function getPageMeta(input = '/') {
  const path = normalizePath(input);
  if (path === '/' || path === '/index.html') return buildHomeMeta();
  if (path === '/shop') return buildShopMeta();
  if (path === '/shop/cart') {
    return buildNoIndexMeta(path, 'Your Cart | VARK', 'Review the items in your VARK shopping cart.');
  }
  if (path === '/shop/checkout') {
    return buildNoIndexMeta(path, 'Pre-order Checkout | VARK', 'Complete your VARK shop pre-order.');
  }
  const match = path.match(/^\/shop\/item\/(painting|cd)\/([^/]+)$/);
  if (match) {
    const [, type, id] = match;
    const item = type === 'painting' ? paintings.find((p) => p.id === id) : cds.find((c) => c.id === id);
    if (item) return buildProductMeta(type, item, path);
  }
  return buildNoIndexMeta(path, 'Page Not Found | VARK', 'The page you were looking for could not be found on VARK.');
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serializeJsonLd(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function renderHeadTags(meta) {
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" data-seo="description" />`,
    `<meta name="robots" content="${escapeHtml(meta.robots)}" data-seo="robots" />`,
  ];
  if (meta.canonical) {
    tags.push(`<link rel="canonical" href="${escapeHtml(meta.canonical)}" data-seo="canonical" />`);
  }
  tags.push(
    `<meta property="og:site_name" content="${escapeHtml(SITE_NAME)}" data-seo="og:site_name" />`,
    `<meta property="og:locale" content="${SITE_LOCALE}" data-seo="og:locale" />`,
    `<meta property="og:type" content="${escapeHtml(meta.type)}" data-seo="og:type" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" data-seo="og:title" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" data-seo="og:description" />`,
    `<meta property="og:url" content="${escapeHtml(meta.url)}" data-seo="og:url" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" data-seo="og:image" />`,
  );
  if (meta.imageWidth && meta.imageHeight) {
    tags.push(
      `<meta property="og:image:width" content="${meta.imageWidth}" data-seo="og:image:width" />`,
      `<meta property="og:image:height" content="${meta.imageHeight}" data-seo="og:image:height" />`,
    );
  }
  tags.push(
    `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt)}" data-seo="og:image:alt" />`,
    `<meta name="twitter:card" content="summary_large_image" data-seo="twitter:card" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" data-seo="twitter:title" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" data-seo="twitter:description" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" data-seo="twitter:image" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt)}" data-seo="twitter:image:alt" />`,
  );
  if (meta.jsonLd) {
    tags.push(
      `<script type="application/ld+json" id="seo-jsonld" data-seo="jsonld">${serializeJsonLd(meta.jsonLd)}</script>`,
    );
  }
  return [SEO_START, ...tags, SEO_END].join('\n    ');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function getSitemapEntries() {
  const entries = [
    { path: '/', changefreq: 'weekly', priority: '1.0', images: [DEFAULT_OG_IMAGE] },
    { path: '/shop', changefreq: 'weekly', priority: '0.9', images: [] },
  ];
  for (const painting of paintings) {
    entries.push({
      path: `/shop/item/painting/${painting.id}`,
      changefreq: 'monthly',
      priority: '0.7',
      images: productImagePaths(painting),
    });
  }
  for (const cd of cds) {
    entries.push({
      path: `/shop/item/cd/${cd.id}`,
      changefreq: 'monthly',
      priority: '0.7',
      images: productImagePaths(cd),
    });
  }
  return entries;
}

export function renderSitemap() {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
  ];
  for (const entry of getSitemapEntries()) {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(absoluteUrl(entry.path))}</loc>`);
    lines.push(`    <changefreq>${entry.changefreq}</changefreq>`);
    lines.push(`    <priority>${entry.priority}</priority>`);
    for (const imagePath of entry.images) {
      lines.push('    <image:image>');
      lines.push(`      <image:loc>${escapeXml(absoluteUrl(imagePath))}</image:loc>`);
      lines.push('    </image:image>');
    }
    lines.push('  </url>');
  }
  lines.push('</urlset>', '');
  return lines.join('\n');
}

export function getPrerenderPaths() {
  return [
    '/',
    '/shop',
    '/shop/cart',
    '/shop/checkout',
    ...paintings.map((painting) => `/shop/item/painting/${painting.id}`),
    ...cds.map((cd) => `/shop/item/cd/${cd.id}`),
  ];
}

export function getPrerenderFile(routePath) {
  const normalized = normalizePath(routePath);
  if (normalized === '/') return 'index.html';
  return `${normalized.slice(1)}.html`;
}
