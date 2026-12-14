import { profile } from '../components/portfolioContent.js';
import { articleOutline } from './articleReading.js';
import { defaultArticleImage } from './articleMedia.js';
import { bodyText } from './richText.js';
import { articlePath } from './articleUrls.js';
import { archivePagePath } from './blogSearch.js';

export const SITE_NAME = profile.name;
export const DEFAULT_SITE_URL = 'https://www.myadenarevan.site';
export const HOME_TITLE = `${SITE_NAME} | Full-stack Web Developer Jakarta`;
export const HOME_DESCRIPTIONS = {
  id: 'Portofolio Adena Reis Vanrika, full-stack web developer di Jakarta. Jelajahi proyek React, Next.js, TypeScript, Laravel, demo website, dan source code GitHub.',
  en: 'Adena Reis Vanrika is a full-stack web developer in Jakarta. Explore React, Next.js, TypeScript, and Laravel projects, live websites, and GitHub source code.',
};
export const DEFAULT_IMAGE = '/social/portfolio-card.png';
export const DEFAULT_IMAGE_ALT = 'Adena Reis Vanrika — Full-stack Web Developer, Jakarta. Portofolio pengembangan web.';

export function resolveSiteUrl(env = {}) {
  const configured = env.VITE_SITE_URL || env.SITE_URL;
  const candidate = configured || DEFAULT_SITE_URL;
  const url = new URL(candidate);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('SITE_URL harus berupa origin lengkap, misalnya https://namamu.com.');
  }
  return url.origin;
}

export function absoluteUrl(path, siteUrl) {
  return siteUrl ? new URL(path, `${siteUrl}/`).href : /^https:\/\//.test(path || '') ? path : '';
}

export function isoDate(timestamp) {
  const value = timestamp?.toDate?.() || timestamp;
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function pageMetadata({ path = '/', title, description, noIndex = false, post, language = 'id', siteUrl = '', archivePage = 1 } = {}) {
  const pathname = (path.split(/[?#]/)[0] || '/').replace(/\/+$/, '') || '/';
  const home = pathname === '/';
  const article = post?.status === 'published' ? post : null;
  const canonicalPath = pathname === '/blog' ? archivePagePath(archivePage) : pathname;
  const canonical = absoluteUrl(article ? articlePath(article) : canonicalPath, siteUrl);
  const image = article && (articleOutline(article.body || '').cover || defaultArticleImage(article));
  const imageUrl = absoluteUrl(image?.src || DEFAULT_IMAGE, siteUrl);
  const imageAlt = image?.alt || (image?.src ? `Sampul artikel ${article.title}` : DEFAULT_IMAGE_ALT);
  const text = description || article?.metaDescription || article?.excerpt || (article ? bodyText(article.body || '').replace(/\s+/g, ' ').slice(0, 160) : HOME_DESCRIPTIONS[language]);
  const pageTitle = title || article?.title;
  const fullTitle = home ? HOME_TITLE : `${pageTitle || 'Blog'} | ${SITE_NAME}`;
  const author = { '@type': 'Person', '@id': absoluteUrl('/#person', siteUrl), name: SITE_NAME, url: absoluteUrl('/about', siteUrl), sameAs: [profile.github, profile.linkedin] };
  const schemas = [];
  if (!noIndex && siteUrl) {
    if (home) {
      schemas.push({ ...author, jobTitle: 'Full-stack Web Developer', homeLocation: { '@type': 'City', name: 'Jakarta' }, knowsAbout: ['React', 'Next.js', 'TypeScript', 'Laravel', 'Web development'] });
      schemas.push({ '@type': 'WebSite', '@id': absoluteUrl('/#website', siteUrl), url: canonical, name: SITE_NAME, inLanguage: ['id', 'en'], publisher: { '@id': author['@id'] } });
      schemas.push({ '@type': 'ProfilePage', '@id': `${canonical}#webpage`, url: canonical, name: fullTitle, description: text, mainEntity: { '@id': author['@id'] } });
    } else if (['/about', '/contact'].includes(pathname)) {
      schemas.push(author);
      schemas.push({ '@type': pathname === '/about' ? 'AboutPage' : 'ContactPage', url: canonical, name: fullTitle, description: text, mainEntity: { '@id': author['@id'] }, ...(pathname === '/contact' ? { publisher: { ...author, email: profile.email } } : {}) });
    } else if (article) {
      schemas.push({ '@type': 'BlogPosting', '@id': `${canonical}#article`, url: canonical, mainEntityOfPage: canonical, headline: article.title, description: text, ...(imageUrl ? { image: [imageUrl] } : {}), author, publisher: author, datePublished: isoDate(article.publishedAt), dateModified: isoDate(article.updatedAt || article.publishedAt), ...(article.tag ? { articleSection: article.tag } : {}) });
      schemas.push({ '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Portofolio', item: absoluteUrl('/', siteUrl) },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog', siteUrl) },
        { '@type': 'ListItem', position: 3, name: article.title, item: canonical },
      ] });
    } else if (pathname === '/blog') {
      schemas.push({ '@type': 'CollectionPage', url: canonical, name: fullTitle, description: text, author });
    }
  }
  const tags = [
    ['name', 'description', text], ['name', 'author', SITE_NAME],
    ['name', 'robots', noIndex ? 'noindex, follow' : 'index, follow, max-image-preview:large'],
    ['property', 'og:site_name', SITE_NAME], ['property', 'og:title', fullTitle],
    ['property', 'og:description', text], ['property', 'og:type', article ? 'article' : 'website'],
    ['property', 'og:locale', language === 'en' ? 'en_GB' : 'id_ID'],
    ['property', 'og:url', canonical], ['property', 'og:image', imageUrl],
    ['property', 'og:image:secure_url', imageUrl.startsWith('https:') ? imageUrl : undefined],
    ...(!image?.src ? [
      ['property', 'og:image:type', 'image/png'],
      ['property', 'og:image:width', '1200'], ['property', 'og:image:height', '630'],
    ] : []),
    ['property', 'og:image:alt', imageAlt],
    ['name', 'twitter:card', 'summary_large_image'], ['name', 'twitter:title', fullTitle],
    ['name', 'twitter:description', text], ['name', 'twitter:image', imageUrl],
    ['name', 'twitter:image:alt', imageAlt],
    ['property', 'article:published_time', article && isoDate(article.publishedAt)],
    ['property', 'article:modified_time', article && isoDate(article.updatedAt || article.publishedAt)],
    ['property', 'article:author', article && profile.linkedin],
    ['property', 'article:section', article?.tag],
  ];
  return { title: fullTitle, canonical, tags, structuredData: schemas.length ? { '@context': 'https://schema.org', '@graph': schemas } : null };
}

export const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
export const jsonLd = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');

export function renderMetadata(meta) {
  return [
    `<title>${escapeHtml(meta.title)}</title>`,
    ...meta.tags.filter(([, , value]) => value).map(([attribute, key, value]) => `<meta ${attribute}="${key}" content="${escapeHtml(value)}" data-page-meta />`),
    ...(meta.canonical ? [`<link rel="canonical" href="${escapeHtml(meta.canonical)}" data-page-meta />`] : []),
    ...(meta.structuredData ? [`<script id="page-schema" type="application/ld+json">${jsonLd(meta.structuredData)}</script>`] : []),
  ].join('\n    ');
}
