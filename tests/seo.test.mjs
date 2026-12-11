import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pageMetadata, renderMetadata, resolveSiteUrl } from '../src/lib/seo.js';
import { createPublicBlogReader, createSeoPageHandler, createSitemapHandler, renderPageHtml, robotsText } from '../server/seo.js';
import { articlePageState } from '../src/lib/articlePageState.js';

const siteUrl = 'https://www.myadenarevan.site';
const template = '<html lang="id"><head></head><body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>';
const post = { id: 'published-post', title: 'Belajar React', body: 'Isi artikel yang dapat dibaca.', excerpt: 'Ringkasan tulisan.', metaDescription: 'Deskripsi khusus untuk pencarian.', status: 'published', tag: 'Web', publishedAt: '2026-11-27T01:00:00Z', updatedAt: '2026-11-28T01:00:00Z' };
const tag = (meta, key) => meta.tags.find(([, name]) => name === key)?.[2];
const reader = { post: async id => id === post.id ? post : null, posts: async () => [post] };
function response() {
  return { headers: {}, setHeader(key, value) { this.headers[key] = value; }, end(value) { this.body = value; } };
}
async function page(url, options = {}, method = 'GET') {
  const res = response();
  await createSeoPageHandler({ reader, getTemplate: async () => template, ...options })({ url, method }, res);
  return res;
}

test('Canonical domain stays on the custom domain, including preview deployments', () => {
  assert.equal(resolveSiteUrl(), siteUrl);
  assert.equal(resolveSiteUrl({ VERCEL_PROJECT_PRODUCTION_URL: 'preview.vercel.app' }), siteUrl);
  assert.equal(resolveSiteUrl({ VITE_SITE_URL: 'https://portfolio.example/' }), 'https://portfolio.example');
  for (const value of ['javascript:alert(1)', 'https://user:secret@example.com', 'https://example.com/blog', 'https://example.com?x=1']) assert.throws(() => resolveSiteUrl({ SITE_URL: value }));
  const meta = pageMetadata({ path: '/blog/published-post?utm_source=chat#intro', siteUrl, post });
  assert.equal(meta.canonical, `${siteUrl}/blog/published-post`);
  assert.equal(tag(meta, 'og:url'), meta.canonical);
});

test('Home and published articles have accurate, distinct structured data and social cards', () => {
  const home = pageMetadata({ siteUrl });
  assert.deepEqual(home.structuredData['@graph'].map(item => item['@type']), ['Person', 'WebSite', 'ProfilePage']);
  const article = pageMetadata({ path: `/blog/${post.id}`, siteUrl, post });
  assert.equal(article.title, 'Belajar React | Adena Reis Vanrika');
  assert.equal(tag(article, 'description'), post.metaDescription);
  assert.equal(tag(article, 'og:type'), 'article');
  assert.equal(tag(article, 'twitter:card'), 'summary_large_image');
  assert.match(tag(article, 'og:image'), /^https:\/\/www\.myadenarevan\.site\/blog-media\//);
  assert.equal(article.structuredData['@graph'][0].dateModified, '2026-11-28T01:00:00.000Z');
  assert.equal(article.structuredData['@graph'][1].itemListElement.at(-1).item, article.canonical);
  const privatePage = pageMetadata({ path: '/admin', siteUrl, noIndex: true, post: { ...post, status: 'draft' } });
  assert.equal(privatePage.structuredData, null);
  assert.equal(tag(privatePage, 'og:type'), 'website');
  assert.match(tag(privatePage, 'robots'), /noindex/);
});

test('Share cards use the branded PNG and preserve article covers without incorrect dimensions', async () => {
  const home = pageMetadata({ siteUrl });
  const imageUrl = `${siteUrl}/social/portfolio-card.png`;
  assert.equal(tag(home, 'og:image'), imageUrl);
  assert.equal(tag(home, 'og:image:secure_url'), imageUrl);
  assert.equal(tag(home, 'twitter:image'), imageUrl);
  assert.match(tag(home, 'og:image:alt'), /Adena Reis Vanrika/);
  assert.equal(tag(home, 'twitter:image:alt'), tag(home, 'og:image:alt'));
  assert.equal(tag(home, 'og:image:type'), 'image/png');
  const png = await readFile(new URL('../public/social/portfolio-card.png', import.meta.url));
  assert.equal(png.subarray(1, 4).toString(), 'PNG');
  assert.equal(Number(tag(home, 'og:image:width')), png.readUInt32BE(16));
  assert.equal(Number(tag(home, 'og:image:height')), png.readUInt32BE(20));
  const routes = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const fallback = routes.rewrites.at(-1).source.slice('/:path('.length, -1);
  assert.ok(!new RegExp(`^${fallback}$`).test('social/portfolio-card.png'));
  assert.ok(new RegExp(`^${fallback}$`).test('missing-page'));

  const article = pageMetadata({ path: `/blog/${post.id}`, siteUrl, post });
  assert.notEqual(tag(article, 'og:image'), imageUrl);
  assert.equal(tag(article, 'og:image:width'), undefined);
  assert.equal(tag(article, 'og:image:type'), undefined);
  const noCover = pageMetadata({ path: '/blog/text-only', siteUrl, post: { ...post, bot: { imageUrls: [] } } });
  assert.equal(tag(noCover, 'og:image'), imageUrl);
  assert.equal(tag(noCover, 'og:image:width'), '1200');
  const initialHtml = (await page('/')).body;
  assert.match(initialHtml, /property="og:image" content="https:\/\/www\.myadenarevan\.site\/social\/portfolio-card\.png"/);
  assert.match(initialHtml, /name="twitter:card" content="summary_large_image"/);
});

test('User text cannot escape metadata, JSON-LD, or HTML replacement boundaries', () => {
  const attack = '</script><script>alert("x")</script> $& $\' $`';
  const meta = pageMetadata({ path: '/blog/unsafe', siteUrl, post: { ...post, title: attack, metaDescription: attack } });
  const html = renderPageHtml(template, meta);
  assert.ok(!html.includes('</script><script>alert'));
  assert.match(html, /\\u003c\/script\\u003e/);
  assert.equal((html.match(/<html/g) || []).length, 1);
  assert.equal((html.match(/<\/head>/g) || []).length, 1);
  const rerendered = renderPageHtml(html, pageMetadata({ siteUrl }), '<main>Home</main>');
  assert.equal((rerendered.match(/rel="canonical"/g) || []).length, 1);
  assert.equal((rerendered.match(/id="page-schema"/g) || []).length, 1);
  assert.ok(!rerendered.includes('article:published_time'));
  assert.match(renderMetadata(meta), /&lt;script&gt;/);
});

test('Initial article HTML contains article metadata and visible content before JavaScript', async () => {
  const res = await page(`/api/page?path=/blog/${post.id}`);
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /<h1>Belajar React<\/h1>/);
  assert.match(res.body, /Isi artikel yang dapat dibaca/);
  assert.match(res.body, /"@type":"BlogPosting"/);
  assert.match(res.body, /name="description" content="Deskripsi khusus untuk pencarian\."/);
  assert.match(res.body, /src="\/assets\/app.js"/);
});

test('Initial homepage shows the actual first screen without a splash or hidden SEO summary', async () => {
  const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const res = await page('/', { getTemplate: async () => template });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /class="initial-home"/);
  assert.match(res.body, /<header class="site-header">/);
  assert.match(res.body, /<h1 id="hero-title" class="hero-name">/);
  assert.match(res.body, /ADENA REIS/);
  assert.match(res.body, /VANRIKA/);
  assert.match(res.body, /href="#portfolio"/);
  assert.match(res.body, /href="https:\/\/github.com\/adenarevan"/);
  assert.ok(!res.body.includes('startup-screen'));
  assert.ok(!res.body.includes('app-booting'));
  assert.ok(!res.body.includes('Memuat halaman'));
  assert.ok(!res.body.includes('class="initial-page"'));
  assert.equal((res.body.match(/id="hero-title"/g) || []).length, 1);
  assert.equal((res.body.match(/<h1\b/g) || []).length, 1);
});

test('Missing pages and private routes are noindex; backend outages return retryable 503', async () => {
  for (const path of ['/blog/missing', '/does-not-exist']) {
    const res = await page(path);
    assert.equal(res.statusCode, 404);
    assert.match(res.headers['X-Robots-Tag'], /noindex/);
    assert.ok(!res.body.includes('BlogPosting'));
  }
  for (const path of ['/login', '/admin', '/admin/bot']) {
    const res = await page(path);
    assert.equal(res.statusCode, 200);
    assert.match(res.headers['X-Robots-Tag'], /noindex/);
  }
  const outage = await page('/blog/published-post', { reader: { post: async () => { throw new Error('offline'); } } });
  assert.equal(outage.statusCode, 503);
  assert.equal(outage.headers['Cache-Control'], 'no-store');
  assert.equal(outage.headers['Retry-After'], '60');
  assert.equal(outage.headers['X-Robots-Tag'], undefined);
  assert.doesNotMatch(outage.body, /noindex/);
  assert.match(outage.body, /Blog sementara tidak tersedia/);
  const head = await page(`/blog/${post.id}`, {}, 'HEAD');
  assert.equal(head.statusCode, 200); assert.equal(head.body, undefined);
  assert.equal((await page('/blog', {}, 'POST')).statusCode, 405);
});

test('Article metadata stays indexable during loading, navigation and failed reads', () => {
  const states = [
    { post: null, loading: true, error: false },
    { postId: post.id, post: null, loading: true, error: false },
    { postId: post.id, post: null, loading: false, error: true },
    { postId: 'previous-post', post: null, loading: false, error: false },
    { postId: 'previous-post', post: { ...post, id: 'previous-post' }, loading: false, error: false },
  ];
  for (const state of states) {
    const current = articlePageState(state, post.id);
    const meta = pageMetadata({ path: `/blog/${post.id}`, siteUrl, noIndex: current.noIndex, post: current.post });
    assert.equal(current.noIndex, false);
    assert.doesNotMatch(renderMetadata(meta), /noindex/);
    assert.equal(current.post, null);
  }
  const published = articlePageState({ postId: post.id, post, loading: false, error: false }, post.id);
  assert.equal(published.post, post);
  assert.equal(published.noIndex, false);
  const missing = articlePageState({ postId: post.id, post: null, loading: false, error: false }, post.id);
  assert.equal(missing.noIndex, true);
});

test('Search variants have noindex and share the clean blog canonical', async () => {
  const res = await page('/api/page?path=/blog&q=React');
  assert.match(res.body, /name="robots" content="noindex, follow"/);
  assert.match(res.body, /rel="canonical" href="https:\/\/www.myadenarevan.site\/blog"/);
});

test('Sitemap paginates public posts and uses real modification times', async () => {
  const batch = Array.from({ length: 20 }, (_, i) => ({ ...post, id: `post-${i}`, documentName: `documents/post-${i}` }));
  const calls = [];
  const sitemapReader = { posts: async options => { calls.push(options); return options.cursor ? [{ ...post, id: 'last-post' }] : batch; } };
  const res = response();
  await createSitemapHandler({ reader: sitemapReader })({ method: 'GET' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(calls.length, 2); assert.equal(calls[1].cursor.id, 'post-19');
  assert.equal((res.body.match(/<url>/g) || []).length, 23);
  assert.match(res.body, /<loc>https:\/\/www.myadenarevan.site\/blog\/last-post<\/loc>/);
  assert.match(res.body, /<lastmod>2026-11-28T01:00:00.000Z<\/lastmod>/);
  assert.ok(!res.body.includes('/admin')); assert.ok(!res.body.includes('/login'));
  assert.match(robotsText(siteUrl), /Sitemap: https:\/\/www.myadenarevan.site\/sitemap.xml/);
  assert.ok(!robotsText(siteUrl).includes('Disallow: /login'));
  const failed = response();
  await createSitemapHandler({ reader: { posts: async () => { throw new Error('offline'); } } })({ method: 'GET' }, failed);
  assert.equal(failed.statusCode, 503); assert.equal(failed.headers['Cache-Control'], 'no-store');
});

test('Public REST queries enforce published status, bounded limits and stable cursors', async () => {
  const calls = [];
  const publicReader = createPublicBlogReader({ fetchImpl: async (url, options) => {
    calls.push({ url, options });
    return { ok: true, json: async () => [{ document: { name: 'projects/demo/databases/(default)/documents/portfolioPosts/public', fields: { title: { stringValue: 'Public' }, status: { stringValue: 'published' } } } }] };
  } });
  await publicReader.posts({ limit: 200, sitemap: true, cursor: { publishedAt: post.publishedAt, documentName: 'projects/demo/databases/(default)/documents/portfolioPosts/previous' } });
  const query = JSON.parse(calls[0].options.body).structuredQuery;
  assert.equal(query.limit, 20);
  assert.equal(query.where.fieldFilter.value.stringValue, 'published');
  assert.equal(query.startAt.before, false);
  assert.equal(query.startAt.values[0].timestampValue, post.publishedAt);
  assert.ok(!query.select.fields.some(field => field.fieldPath === 'body'));
  assert.equal(calls[0].options.headers.Authorization, undefined);
  const denied = createPublicBlogReader({ fetchImpl: async () => ({ status: 403, ok: false }) });
  assert.equal(await denied.post('private-draft'), null);
  assert.equal(await denied.post('../private'), null);
});
