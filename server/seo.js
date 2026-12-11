import { profile, projects, copy } from '../src/components/portfolioContent.js';
import { bodyText, safeLink } from '../src/lib/richText.js';
import { escapeHtml, HOME_DESCRIPTIONS, pageMetadata, renderMetadata, resolveSiteUrl, isoDate } from '../src/lib/seo.js';
import { resolveFirebaseConfig } from '../src/lib/firebaseConfig.js';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import HomeHero from '../src/components/HomeHero.js';
import { articlePath, resolveArticle } from '../src/lib/articleUrls.js';
import SitePage from '../src/components/SitePage.js';
import { sitePage } from '../src/lib/sitePages.js';
import { articleEditorialInfo } from '../src/lib/editorial.js';

export function renderPageHtml(template, metadata, content = '') {
  const initialContent = content.startsWith('<div class="initial-home">') || content.startsWith('<div class="info-shell">') ? content : `<div class="initial-page">${content}</div>`;
  return template
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<(?:meta|link)\b[^>]*\bdata-page-meta\b[^>]*>/gi, '')
    .replace(/<script\b[^>]*id="page-schema"[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace('</head>', () => `    ${renderMetadata(metadata)}\n  </head>`)
    .replace(/<div id="root">[\s\S]*<\/div>/, () => `<div id="root">${initialContent}</div>`);
}

export function renderHomeContent() {
  const t = copy.id;
  const header = `<header class="site-header"><a class="wordmark" href="#home" aria-label="Adena Reis Vanrika, home">arv<span>.</span></a><nav class="navigation" aria-label="${t.navigation}">${t.nav.map(link => `<a href="${link.href}">${link.label}</a>`).join('')}</nav><div class="header-actions"><div class="language-switch" aria-label="${t.language}"><button type="button" aria-pressed="true">ID</button><span aria-hidden="true">/</span><button type="button" aria-pressed="false">EN</button></div><a class="header-login" href="/login">Login</a><a class="header-contact" href="#contact">${t.talk}</a><a class="menu-toggle" href="#portfolio">Menu</a></div></header>`;
  return `<div class="initial-home"><a class="skip-link" href="#main">${t.skip}</a>${header}<main id="main">${renderToStaticMarkup(createElement(HomeHero))}<section class="work section-space frame" id="portfolio"><div class="section-heading"><h2>${escapeHtml(t.workTitle)}</h2><p>${escapeHtml(t.workIntro)}</p></div><div class="initial-projects">${projects.map(project => `<article><h3><a href="${escapeHtml(project.url)}">${escapeHtml(project.title)}</a></h3><p>${escapeHtml(project.description.id)}</p></article>`).join('')}</div></section><section class="section-space frame" id="about"><h2>${escapeHtml(t.aboutTitle)}</h2><p>${escapeHtml(t.aboutDescription)}</p></section><section class="section-space frame" id="services"><h2>${t.servicesTitle}</h2><p>${t.servicesIntro}</p></section><section class="section-space frame" id="contact"><h2>${t.contactTitle}</h2><p><a class="text-link" href="mailto:${escapeHtml(profile.email)}">${escapeHtml(profile.email)}</a></p><a class="text-link" href="/blog">Blog</a></section></main></div>`;
}

function decodeValue(value) {
  if ('stringValue' in value) return value.stringValue;
  if ('timestampValue' in value) return value.timestampValue;
  if ('booleanValue' in value) return value.booleanValue;
  if (value.arrayValue) return (value.arrayValue.values || []).map(decodeValue);
  if (value.mapValue) return decodeFields(value.mapValue.fields);
  return null;
}
const decodeFields = (fields = {}) => Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, decodeValue(value)]));
const decodePost = document => ({ ...decodeFields(document.fields), id: document.name.split('/').at(-1), documentName: document.name });

// Anonymous REST reads obey the same Firestore rules as public visitors.
// No service account, admin privileges, authentication cookies, or writes.
export function createPublicBlogReader({ env = {}, fetchImpl = fetch } = {}) {
  const config = resolveFirebaseConfig(env);
  const base = `https://firestore.googleapis.com/v1/projects/${config.projectId}/databases/(default)/documents`;
  async function request(url, options = {}) {
    if (!config.projectId || !config.apiKey || env.VITE_FIREBASE_EMULATORS === 'true') throw new Error('Public blog is not configured');
    return fetchImpl(`${url}?key=${encodeURIComponent(config.apiKey)}`, { ...options, signal: AbortSignal.timeout(8000) });
  }
  return {
    async post(key) {
      return resolveArticle(key, {
        byId: async id => {
          const response = await request(`${base}/portfolioPosts/${encodeURIComponent(id)}`);
          // A missing document and a private draft can both be denied by public rules.
          if ([403, 404].includes(response.status)) return null;
          if (!response.ok) throw new Error('Public article unavailable');
          return decodePost(await response.json());
        },
        bySlug: async slug => {
          const structuredQuery = {
            from: [{ collectionId: 'portfolioPosts' }],
            where: { compositeFilter: { op: 'AND', filters: ['status', 'slug'].map(field => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: { stringValue: field === 'status' ? 'published' : slug } } })) } },
            limit: 2,
          };
          const response = await request(`${base}:runQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery }) });
          if (!response.ok) throw new Error('Public article unavailable');
          return (await response.json()).filter(row => row.document).map(row => decodePost(row.document));
        },
      });
    },
    async posts({ limit = 9, cursor = null, sitemap = false } = {}) {
      const structuredQuery = {
        from: [{ collectionId: 'portfolioPosts' }],
        where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
        orderBy: [{ field: { fieldPath: 'publishedAt' }, direction: 'DESCENDING' }, { field: { fieldPath: '__name__' }, direction: 'DESCENDING' }],
        limit: Math.min(20, limit),
        ...(sitemap ? { select: { fields: ['status', 'slug', 'publishedAt', 'updatedAt'].map(fieldPath => ({ fieldPath })) } } : {}),
        ...(cursor ? { startAt: { values: [{ timestampValue: cursor.publishedAt }, { referenceValue: cursor.documentName }], before: false } } : {}),
      };
      const response = await request(`${base}:runQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery }) });
      if (!response.ok) throw new Error('Public blog unavailable');
      return (await response.json()).filter(row => row.document).map(row => decodePost(row.document)).filter(post => post.status === 'published');
    },
  };
}

export function createSeoPageHandler({ env = {}, reader = createPublicBlogReader({ env }), getTemplate } = {}) {
  return async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.statusCode = 405; response.setHeader('Allow', 'GET, HEAD'); response.end(); return;
    }
    const url = new URL(request.url, 'http://localhost');
    const path = (url.searchParams.get('path') || url.pathname).replace(/\/$/, '') || '/';
    const siteUrl = resolveSiteUrl(env);
    let status = 200, content = '', options = { path, siteUrl };
    try {
      if (path === '/') content = renderHomeContent();
      else if (['/about', '/contact'].includes(path)) {
        const kind = path.slice(1), page = sitePage(kind);
        options.title = page.title; options.description = page.description;
        content = renderToStaticMarkup(createElement(SitePage, { kind }));
      } else if (path === '/blog') {
        options.title = 'Blog'; options.description = 'Berita dan catatan tentang perkembangan nasional, dunia, teknologi, dan kehidupan sehari-hari.';
        options.noIndex = ['q', 'tag', 'after', 'before', 'page'].some(key => url.searchParams.has(key));
        const posts = await reader.posts();
        content = `<main class="blog-page frame"><h1>Berita &amp; catatan</h1><p>${escapeHtml(options.description)}</p>${posts.map(post => `<article><h2><a href="${articlePath(post)}">${escapeHtml(post.title)}</a></h2><p>${escapeHtml(post.excerpt)}</p></article>`).join('')}<a href="/">Kembali ke portofolio</a></main>`;
      } else if (/^\/blog\/[^/]+$/.test(path)) {
        const post = await reader.post(path.slice('/blog/'.length));
        if (post) {
          const canonicalPath = articlePath(post);
          if (path !== canonicalPath) {
            const query = new URLSearchParams(url.searchParams);
            query.delete('path');
            response.statusCode = 301;
            response.setHeader('Location', canonicalPath + (query.size ? `?${query}` : ''));
            response.setHeader('Cache-Control', 'no-store');
            response.end(); return;
          }
          options.path = canonicalPath;
          options.post = post;
          const editorial = articleEditorialInfo(post);
          const sources = (Array.isArray(post.sources) ? post.sources : []).filter(source => /^https?:\/\//.test(safeLink(source.url) || ''));
          const sourceLinks = sources.length ? `<section><h2>Rujukan sumber asli</h2><ul>${sources.map(source => `<li><a href="${escapeHtml(safeLink(source.url))}" rel="noopener noreferrer">${escapeHtml(source.publisher)}: ${escapeHtml(source.title)}</a></li>`).join('')}</ul></section>` : '';
          content = `<main class="article-page frame"><article><h1>${escapeHtml(post.title)}</h1><p>${editorial.byline} <a href="/about">${escapeHtml(profile.name)}</a></p>${editorial.disclosure ? `<div class="article-disclosure"><p>${escapeHtml(editorial.disclosure)}</p><a href="${editorial.processUrl}">${editorial.process}</a></div>` : ''}${post.excerpt ? `<p>${escapeHtml(post.excerpt)}</p>` : ''}${bodyText(post.body || '').split(/\n\s*\n/).filter(Boolean).map(text => `<p>${escapeHtml(text)}</p>`).join('')}${sourceLinks}</article><a href="/blog">Kembali ke blog</a></main>`;
        } else status = 404;
      } else if (['/login', '/admin', '/admin/bot'].includes(path)) {
        options = { ...options, title: path === '/login' ? 'Masuk untuk menulis' : 'Editor blog', description: 'Ruang pribadi pengelola blog Adena Reis Vanrika.', noIndex: true };
      } else status = 404;
    } catch {
      status = 503;
      // A temporary outage asks crawlers to retry, rather than removing the URL.
      options = { path, siteUrl, title: 'Blog sementara tidak tersedia', description: 'Silakan coba kembali beberapa saat lagi.' };
      content = '<main class="frame"><h1>Blog sementara tidak tersedia</h1><p>Silakan coba kembali beberapa saat lagi.</p></main>';
      response.setHeader('Retry-After', '60');
    }
    if (status === 404) {
      options = { ...options, title: 'Halaman tidak tersedia', description: 'Halaman ini belum diterbitkan atau sudah tidak tersedia.', noIndex: true };
      content = '<main class="frame"><h1>Halaman tidak tersedia</h1><a href="/">Kembali ke portofolio</a></main>';
    }
    if (status === 200 && content && !['/about', '/contact'].includes(path)) content += `<footer class="frame"><nav aria-label="Navigasi footer"><a class="text-link" href="/about">Tentang Adena</a> <a class="text-link" href="/contact">Kontak</a> <a class="text-link" href="${profile.privacy}">Kebijakan privasi</a> <a class="text-link" href="/blog">Blog</a></nav></footer>`;
    response.statusCode = status;
    response.setHeader('Content-Type', 'text/html; charset=utf-8');
    // Withdrawing a post should take effect on the next request.
    response.setHeader('Cache-Control', 'no-store');
    if (options.noIndex) response.setHeader('X-Robots-Tag', 'noindex, follow');
    const html = renderPageHtml(await getTemplate(), pageMetadata(options), content);
    response.end(request.method === 'HEAD' ? undefined : html);
  };
}

export function createSitemapHandler({ env = {}, reader = createPublicBlogReader({ env }) } = {}) {
  return async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.statusCode = 405; response.setHeader('Allow', 'GET, HEAD'); response.end(); return;
    }
    const siteUrl = resolveSiteUrl(env);
    try {
      if (!siteUrl) throw new Error('SITE_URL required');
      const entries = [{ path: '/' }, { path: '/blog' }, { path: '/about' }, { path: '/contact' }];
      let cursor = null;
      do {
        const posts = await reader.posts({ limit: 20, cursor, sitemap: true });
        for (const post of posts) entries.push({ path: articlePath(post), lastmod: isoDate(post.updatedAt || post.publishedAt) });
        cursor = posts.length === 20 ? posts.at(-1) : null;
        if (entries.length > 50000) throw new Error('Sitemap index required');
      } while (cursor);
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(entry => `  <url><loc>${escapeHtml(siteUrl + entry.path)}</loc>${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
      response.statusCode = 200;
      response.setHeader('Content-Type', 'application/xml; charset=utf-8');
      response.setHeader('Cache-Control', 'public, max-age=0, s-maxage=300');
      response.end(request.method === 'HEAD' ? undefined : xml);
    } catch {
      response.statusCode = 503;
      response.setHeader('Content-Type', 'text/plain; charset=utf-8');
      response.setHeader('Cache-Control', 'no-store'); response.setHeader('Retry-After', '60');
      response.end(request.method === 'HEAD' ? undefined : 'Sitemap sementara tidak tersedia. Periksa SITE_URL dan akses blog publik.');
    }
  };
}

export function robotsText(siteUrl) {
  // Login/admin are crawlable so their noindex response can actually be read.
  return `User-agent: *\nAllow: /\nDisallow: /api/\n${siteUrl ? `\nSitemap: ${siteUrl}/sitemap.xml\n` : ''}`;
}

export const homeMetadata = siteUrl => pageMetadata({ siteUrl, description: HOME_DESCRIPTIONS.id });
