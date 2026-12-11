import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createPublicBlogReader, createSeoPageHandler, createSitemapHandler, homeMetadata, renderHomeContent, renderPageHtml, robotsText } from './seo.js';
import { resolveSiteUrl } from '../src/lib/seo.js';

export function seoPlugin(env) {
  const siteUrl = resolveSiteUrl(env);
  return {
    name: 'portfolio-seo',
    transformIndexHtml: {
      order: 'pre',
      handler: html => renderPageHtml(html, homeMetadata(siteUrl), renderHomeContent()),
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsText(siteUrl) });
    },
    configureServer(server) {
      const reader = createPublicBlogReader({ env });
      const page = createSeoPageHandler({ env, reader, getTemplate: async () => server.transformIndexHtml('/', await readFile(join(server.config.root, 'index.html'), 'utf8')) });
      const sitemap = createSitemapHandler({ env, reader });
      server.middlewares.use((request, response, next) => {
        const path = new URL(request.url, 'http://localhost').pathname;
        if (path === '/sitemap.xml') return void sitemap(request, response).catch(next);
        if (path === '/robots.txt') { response.setHeader('Content-Type', 'text/plain'); response.end(robotsText(siteUrl)); return; }
        if (/^\/(blog|login|admin|about|contact)(\/|$)/.test(path)) return void page(request, response).catch(next);
        next();
      });
    },
  };
}
