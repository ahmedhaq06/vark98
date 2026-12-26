import { useEffect } from 'react';
import { getPageMeta, SITE_LOCALE, SITE_NAME } from './seo.js';

const ensureMeta = (attribute, key, seoKey) => {
  const existing = document.head.querySelector(`meta[data-seo="${seoKey}"]`);
  if (existing) return existing;
  const element = document.createElement('meta');
  element.setAttribute(attribute, key);
  element.setAttribute('data-seo', seoKey);
  document.head.appendChild(element);
  return element;
};

function setMeta(attribute, key, content, seoKey) {
  const element = ensureMeta(attribute, key, seoKey);
  element.setAttribute('content', content);
}

function removeMeta(seoKey) {
  document.head.querySelector(`meta[data-seo="${seoKey}"]`)?.remove();
}

function setOptionalMeta(attribute, key, content, seoKey) {
  if (content === null || content === undefined || content === '') {
    removeMeta(seoKey);
    return;
  }
  setMeta(attribute, key, content, seoKey);
}

function setCanonical(href) {
  const existing = document.head.querySelector('link[data-seo="canonical"]');
  if (!href) {
    existing?.remove();
    return;
  }
  if (existing) {
    existing.setAttribute('href', href);
    return;
  }
  const element = document.createElement('link');
  element.setAttribute('rel', 'canonical');
  element.setAttribute('href', href);
  element.setAttribute('data-seo', 'canonical');
  document.head.appendChild(element);
}

function setJsonLd(jsonLd) {
  const existing = document.getElementById('seo-jsonld');
  if (!jsonLd) {
    existing?.remove();
    return;
  }
  const element = existing || document.createElement('script');
  if (!existing) {
    element.type = 'application/ld+json';
    element.id = 'seo-jsonld';
    element.setAttribute('data-seo', 'jsonld');
    document.head.appendChild(element);
  }
  element.textContent = JSON.stringify(jsonLd);
}

export function applyPageMeta(meta) {
  document.title = meta.title;
  setMeta('name', 'description', meta.description, 'description');
  setMeta('name', 'robots', meta.robots, 'robots');
  setMeta('property', 'og:site_name', SITE_NAME, 'og:site_name');
  setMeta('property', 'og:locale', SITE_LOCALE, 'og:locale');
  setMeta('property', 'og:type', meta.type, 'og:type');
  setMeta('property', 'og:title', meta.title, 'og:title');
  setMeta('property', 'og:description', meta.description, 'og:description');
  setMeta('property', 'og:url', meta.url, 'og:url');
  setMeta('property', 'og:image', meta.image, 'og:image');
  setOptionalMeta('property', 'og:image:width', meta.imageWidth, 'og:image:width');
  setOptionalMeta('property', 'og:image:height', meta.imageHeight, 'og:image:height');
  setMeta('property', 'og:image:alt', meta.imageAlt, 'og:image:alt');
  setMeta('name', 'twitter:card', 'summary_large_image', 'twitter:card');
  setMeta('name', 'twitter:title', meta.title, 'twitter:title');
  setMeta('name', 'twitter:description', meta.description, 'twitter:description');
  setMeta('name', 'twitter:image', meta.image, 'twitter:image');
  setMeta('name', 'twitter:image:alt', meta.imageAlt, 'twitter:image:alt');
  setCanonical(meta.canonical);
  setJsonLd(meta.jsonLd);
}

export function usePageMeta(pathname) {
  useEffect(() => {
    applyPageMeta(getPageMeta(pathname));
  }, [pathname]);
}
