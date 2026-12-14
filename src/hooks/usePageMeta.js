import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../contexts/useLanguage';
import { jsonLd, pageMetadata, resolveSiteUrl } from '../lib/seo.js';

export function usePageMeta(title, description, noIndex = false, post = null, archivePage = 1) {
  const { pathname } = useLocation();
  const { language } = useLanguage();
  useEffect(() => {
    const meta = pageMetadata({ path: pathname, title, description, noIndex, post, language, siteUrl: resolveSiteUrl(import.meta.env), archivePage });
    document.title = meta.title;
    document.head.querySelectorAll('[data-page-meta], #page-schema').forEach(node => node.remove());
    for (const [attribute, key, value] of meta.tags) {
      if (!value) continue;
      const node = document.createElement('meta');
      node.setAttribute(attribute, key); node.content = value; node.dataset.pageMeta = '';
      document.head.appendChild(node);
    }
    if (meta.canonical) {
      const node = document.createElement('link');
      node.rel = 'canonical'; node.href = meta.canonical; node.dataset.pageMeta = '';
      document.head.appendChild(node);
    }
    if (meta.structuredData) {
      const node = document.createElement('script');
      node.id = 'page-schema'; node.type = 'application/ld+json'; node.textContent = jsonLd(meta.structuredData);
      document.head.appendChild(node);
    }
  }, [pathname, title, description, noIndex, post, language, archivePage]);
}
