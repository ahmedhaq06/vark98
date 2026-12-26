import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import {
  getPageMeta,
  getPrerenderFile,
  getPrerenderPaths,
  renderHeadTags,
  SEO_BLOCK_RE,
} from './src/seo.js';

function seoPlugin() {
  let isBuild = false;
  let outDir = path.resolve(process.cwd(), 'dist');

  return {
    name: 'vark-seo',
    configResolved(config) {
      isBuild = config.command === 'build';
      outDir = path.resolve(config.root, config.build.outDir);
    },
    transformIndexHtml(html, ctx) {
      const requestPath = ctx?.originalUrl || ctx?.path || '/';
      return html.replace(SEO_BLOCK_RE, renderHeadTags(getPageMeta(requestPath)));
    },
    closeBundle() {
      if (!isBuild) return;
      const indexPath = path.join(outDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;
      const template = fs.readFileSync(indexPath, 'utf8');
      for (const routePath of getPrerenderPaths()) {
        if (routePath === '/') continue;
        const html = template.replace(SEO_BLOCK_RE, renderHeadTags(getPageMeta(routePath)));
        const target = path.join(outDir, ...getPrerenderFile(routePath).split('/'));
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, html);
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), seoPlugin()],
  build: {
    // 98.css uses `@media (not(hover))`, which Lightning CSS's minifier rejects.
    // 98.css ships pre-minified, so skipping CSS minification costs very little.
    cssMinify: false,
  },
});
