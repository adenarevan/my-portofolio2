// New bot output must pass through the owner's editor before becoming public.
export const EDITORIAL_REVIEW_REQUIRED = true;

export function editorialBotSettings(settings) {
  return EDITORIAL_REVIEW_REQUIRED ? { ...settings, autoPublish: false } : settings;
}

export function articleEditorialInfo(post, language = 'id') {
  const en = language === 'en';
  return {
    byline: post?.bot ? (en ? 'Managed by' : 'Dikelola oleh') : (en ? 'Published by' : 'Dipublikasikan oleh'),
    disclosure: post?.bot ? (en ? 'This article was prepared with AI assistance using the sources cited in the article.' : 'Artikel ini disusun dengan bantuan AI berdasarkan sumber yang dicantumkan dalam tulisan.') : '',
    process: en ? 'How this blog is managed' : 'Cara pengelolaan blog',
    processUrl: '/about#editorial',
  };
}
