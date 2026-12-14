import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pageMetadata, renderMetadata, resolveSiteUrl } from '../src/lib/seo.js';
import { createPublicBlogReader, createSeoPageHandler, createSitemapHandler, renderPageHtml, robotsText } from '../server/seo.js';
import { articlePageState } from '../src/lib/articlePageState.js';
import { articlePath, articleSlug, resolveArticle } from '../src/lib/articleUrls.js';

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
  assert.ok(!new RegExp(`^${fallback}$`).test('profile/adena-reis-vanrika.jpeg'));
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

test('Source links and article sections remain readable in the original HTML', async () => {
  const url = 'https://example.org/report';
  const linkedPost = { ...post, sources: [{ url, publisher: 'Penerbit', title: 'Laporan' }],
    body: 'tiptap:v1:' + JSON.stringify({ type: 'doc', content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Perhitungan kursi' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Laporan', marks: [{ type: 'link', attrs: { href: url } }] }] },
    ] }),
  };
  const res = await page(`/blog/${post.id}`, { reader: { post: async () => linkedPost } });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /<h2[^>]*>Perhitungan kursi<\/h2>/);
  assert.equal(res.body.split(`href="${url}"`).length - 1, 1);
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
    { articleKey: post.id, post: null, loading: true, error: false },
    { articleKey: post.id, post: null, loading: false, error: true },
    { articleKey: 'previous-post', post: null, loading: false, error: false },
    { articleKey: 'previous-post', post: { ...post, id: 'previous-post' }, loading: false, error: false },
  ];
  for (const state of states) {
    const current = articlePageState(state, post.id);
    const meta = pageMetadata({ path: `/blog/${post.id}`, siteUrl, noIndex: current.noIndex, post: current.post });
    assert.equal(current.noIndex, false);
    assert.doesNotMatch(renderMetadata(meta), /noindex/);
    assert.equal(current.post, null);
  }
  const published = articlePageState({ articleKey: post.id, post, loading: false, error: false }, post.id);
  assert.equal(published.post, post);
  assert.equal(published.noIndex, false);
  const missing = articlePageState({ articleKey: post.id, post: null, loading: false, error: false }, post.id);
  assert.equal(missing.noIndex, true);
});

test('Search variants have noindex and share the clean blog canonical', async () => {
  const res = await page('/api/page?path=/blog&q=React');
  assert.match(res.body, /name="robots" content="noindex, follow"/);
  assert.match(res.body, /rel="canonical" href="https:\/\/www.myadenarevan.site\/blog"/);
});

test('Archive links reach every article in order without JavaScript and use clean canonical URLs', async () => {
  const articles = Array.from({ length: 27 }, (_, i) => ({ ...post, slug: `artikel-${i + 1}` }));
  const reader = { posts: async ({ offset, limit }) => articles.slice(offset, offset + limit) };
  const visited = [];
  let url = '/blog';
  for (let number = 1; number <= 3; number++) {
    const canonical = number === 1 ? '/blog' : `/blog?page=${number}`;
    assert.equal(url, canonical);
    const res = await page(`/api/page?path=/blog&${new URL(url, siteUrl).searchParams}&utm_source=test`, { reader });
    assert.equal(res.statusCode, 200);
    assert.ok(res.body.includes(`rel="canonical" href="${siteUrl}${canonical}"`));
    assert.ok(res.body.includes(`property="og:url" content="${siteUrl}${canonical}"`));
    assert.doesNotMatch(res.body, /noindex/);
    if (number > 1) assert.ok(res.body.includes(`href="${number === 2 ? '/blog' : '/blog?page=2'}">Sebelumnya`));
    const links = [...res.body.matchAll(/<h2><a href="([^"]+)"/g)].map(match => match[1]);
    assert.equal(links.length, 9);
    visited.push(...links);
    url = res.body.match(/<a href="([^"]+)">Berikutnya<\/a>/)?.[1];
  }
  assert.equal(url, undefined);
  assert.deepEqual(visited, articles.map(articlePath));
  for (const query of ['page=4', 'page=0', 'page=-1', 'page=2.5', 'page=2&page=3']) {
    const res = await page(`/blog?${query}`, { reader });
    assert.equal(res.statusCode, 404);
    assert.match(res.headers['X-Robots-Tag'], /noindex/);
  }
  assert.ok((await page('/blog?page=1', { reader })).body.includes(`rel="canonical" href="${siteUrl}/blog"`));
  for (const variant of ['tag=sains', 'q=teknologi', 'after=123.000000000_old']) {
    const res = await page(`/blog?page=2&${variant}`, { reader });
    assert.match(res.headers['X-Robots-Tag'], /noindex/);
    assert.ok(res.body.includes(`rel="canonical" href="${siteUrl}/blog"`));
  }
});

test('Sitemap paginates public posts and uses real modification times', async () => {
  const batch = Array.from({ length: 20 }, (_, i) => ({ ...post, id: `post-${i}`, documentName: `documents/post-${i}` }));
  const calls = [];
  const sitemapReader = { posts: async options => { calls.push(options); return options.cursor ? [{ ...post, id: 'last-post' }] : batch; } };
  const res = response();
  await createSitemapHandler({ reader: sitemapReader })({ method: 'GET' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(calls.length, 2); assert.equal(calls[1].cursor.id, 'post-19');
  assert.equal((res.body.match(/<url>/g) || []).length, 25);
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
  const denied = createPublicBlogReader({ fetchImpl: async url => url.includes(':runQuery') ? { status: 200, ok: true, json: async () => [] } : { status: 403, ok: false } });
  assert.equal(await denied.post('private-draft'), null);
  assert.equal(await denied.post('../private'), null);
});

test('Published ID URLs redirect permanently to the saved slug without leaking rewrite parameters', async () => {
  const article = { ...post, slug: 'belajar-react-dengan-contoh' };
  const reader = { post: async key => [article.id, article.slug].includes(key) ? article : null };
  for (const method of ['GET', 'HEAD']) {
    const redirect = await page(`/api/page?path=/blog/${article.id}&utm_source=search`, { reader }, method);
    assert.equal(redirect.statusCode, 301);
    assert.equal(redirect.headers.Location, `/blog/${article.slug}?utm_source=search`);
    assert.equal(redirect.headers['X-Robots-Tag'], undefined);
    const canonical = await page(`/api/page?path=/blog/${article.slug}`, { reader }, method);
    assert.equal(canonical.statusCode, 200);
    assert.equal(canonical.headers.Location, undefined);
    if (method === 'GET') {
      assert.match(canonical.body, /name="robots" content="index, follow/);
      assert.ok(canonical.body.includes(`rel="canonical" href="${siteUrl}/blog/${article.slug}"`));
      assert.ok(canonical.body.includes(`"mainEntityOfPage":"${siteUrl}/blog/${article.slug}"`));
    }
  }
});

test('Slug resolution preserves old IDs, rejects ambiguous matches and supports long slugs', async () => {
  const article = { ...post, slug: 'belajar-react-dengan-contoh' };
  const byId = async key => key === article.id ? article : null;
  const bySlug = async key => key === article.slug ? [article] : [];
  assert.equal(await resolveArticle(article.id, { byId, bySlug }), article);
  assert.equal(await resolveArticle(article.slug, { byId, bySlug }), article);
  assert.equal(await resolveArticle('../private', { byId: () => assert.fail(), bySlug: () => assert.fail() }), null);
  await assert.rejects(resolveArticle(article.slug, { byId, bySlug: async () => [article, { ...article, id: 'other' }] }), /slug-conflict/);
  assert.equal(await resolveArticle('x'.repeat(160), { byId: () => assert.fail(), bySlug: async () => [article] }), article);
  const state = articlePageState({ articleKey: article.slug, post: article, loading: false, error: false }, article.slug);
  assert.equal(state.post, article);
  assert.equal(state.noIndex, false);
  assert.equal(articlePath(article), `/blog/${article.slug}`);
  assert.equal(articlePath({ ...post, slug: '../unsafe' }), `/blog/${post.id}`);
  assert.equal(articleSlug('Café, React & Laravel!'), 'cafe-react-laravel');
});

test('Slug lookups are anonymous, bounded, and constrained to published documents', async () => {
  const calls = [];
  const reader = createPublicBlogReader({ fetchImpl: async (url, options) => {
    calls.push({ url, options });
    return url.includes(':runQuery') ? { ok: true, status: 200, json: async () => [{ document: { name: 'projects/demo/databases/(default)/documents/portfolioPosts/public-id', fields: { status: { stringValue: 'published' }, slug: { stringValue: 'public-slug' } } } }] } : { ok: false, status: 403 };
  } });
  const article = await reader.post('public-slug');
  assert.equal(article.id, 'public-id');
  const query = JSON.parse(calls[1].options.body).structuredQuery;
  assert.equal(query.limit, 2);
  assert.deepEqual(query.where.compositeFilter.filters.map(filter => [filter.fieldFilter.field.fieldPath, filter.fieldFilter.value.stringValue]), [['status', 'published'], ['slug', 'public-slug']]);
  assert.equal(calls[1].options.headers.Authorization, undefined);
});

test('About and contact pages expose owner details and distinct schema before JavaScript', async () => {
  for (const [path, type] of [['/about', 'AboutPage'], ['/contact', 'ContactPage']]) {
    const res = await page(path);
    assert.equal(res.statusCode, 200);
    assert.doesNotMatch(res.body, /noindex/);
    assert.match(res.body, /Adena Reis Vanrika/);
    assert.ok(res.body.includes(`"@type":"${type}"`));
    assert.ok(res.body.includes(`rel="canonical" href="${siteUrl}${path}"`));
    assert.equal((res.body.match(/<h1\b/g) || []).length, 1);
  }
  assert.match((await page('/contact')).body, /mailto:adenarevan@gmail.com/);
  assert.match((await page('/contact')).body, /https:\/\/wa.me\/6289612142465/);
});

test('Sitemap and archive use slugs and include both owner pages', async () => {
  const article = { ...post, slug: 'belajar-react-dengan-contoh' };
  const reader = { posts: async () => [article] };
  const res = response();
  await createSitemapHandler({ reader })({ method: 'GET' }, res);
  for (const path of ['/about', '/contact', `/blog/${article.slug}`]) assert.ok(res.body.includes(`<loc>${siteUrl}${path}</loc>`));
  assert.ok(!res.body.includes(`/blog/${article.id}`));
  assert.ok((await page('/blog', { reader })).body.includes(`href="/blog/${article.slug}"`));
});

test('AdSense publisher matches ads.txt and is present once in every public HTML head', async () => {
  const template = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  const ads = await readFile(new URL('../public/ads.txt', import.meta.url), 'utf8');
  const publisher = template.match(/name="google-adsense-account" content="ca-pub-(\d+)"/)?.[1];
  assert.ok(publisher);
  assert.ok(ads.includes(`google.com, pub-${publisher}, DIRECT, f08c47fec0942fa0`));
  for (const path of ['/', '/blog', `/blog/${post.id}`, '/about', '/contact']) {
    const res = await page(path, { getTemplate: async () => template });
    const head = res.body.split('</head>')[0];
    assert.equal((head.match(/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js/g) || []).length, 1);
    assert.ok(head.includes(`client=ca-pub-${publisher}`));
  }
});

test('AI assistance is disclosed in the initial article HTML without claiming a manual review', async () => {
  const automated = { ...post, bot: { generatedAt: post.publishedAt }, sources: [{ title: 'Sumber asli', publisher: 'Penerbit', url: 'https://example.com/original' }, { title: 'Unsafe', url: 'javascript:alert(1)' }] };
  const res = await page(`/blog/${post.id}`, { reader: { post: async () => automated } });
  assert.equal(res.statusCode, 200);
  assert.match(res.body, /disusun dengan bantuan AI/);
  assert.match(res.body, /Dikelola oleh/);
  assert.match(res.body, /href="\/about#editorial"/);
  assert.match(res.body, /href="https:\/\/example.com\/original"/);
  assert.doesNotMatch(res.body, /javascript:alert/);
  assert.doesNotMatch(res.body, /telah diverifikasi|telah ditinjau/);
  assert.doesNotMatch(res.body, /noindex/);
  assert.doesNotMatch((await page(`/blog/${post.id}`)).body, /disusun dengan bantuan AI/);
  for (const path of ['/', '/blog', '/about', '/contact']) assert.ok((await page(path)).body.includes('href="/blog/kebijakan-privasi"'));
});
