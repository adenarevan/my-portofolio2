export function validArticleSlug(value) {
  return typeof value === 'string' && value.length <= 160 && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export function articleSlug(title) {
  return String(title || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 160).replace(/-$/, '') || 'artikel';
}

export function articlePath(post) {
  return `/blog/${encodeURIComponent(validArticleSlug(post?.slug) ? post.slug : post.id)}`;
}

// Share the resolution order between Firestore's browser SDK and anonymous REST.
// Published IDs remain usable; a slug must resolve to exactly one published post.
export async function resolveArticle(key, { byId, bySlug }) {
  if (typeof key !== 'string' || !/^[a-zA-Z0-9_-]{1,160}$/.test(key)) return null;
  const direct = key.length <= 128 ? await byId(key) : null;
  if (direct?.status === 'published') return direct;
  if (!validArticleSlug(key)) return null;
  const matches = (await bySlug(key)).filter(post => post.status === 'published');
  if (matches.length > 1) throw new Error('blog/slug-conflict');
  return matches[0] || null;
}
