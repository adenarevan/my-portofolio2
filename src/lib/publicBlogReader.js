import { resolveArticle } from './articleUrls.js';
import { BLOG_PAGE_SIZE } from './blogSearch.js';
import { resolveFirebaseConfig } from './firebaseConfig.js';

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
export function createPublicBlogReader({ env = {}, fetchImpl = fetch, useEmulator = false } = {}) {
  const config = resolveFirebaseConfig(env);
  const origin = useEmulator ? 'http://127.0.0.1:8080' : 'https://firestore.googleapis.com';
  const base = `${origin}/v1/projects/${config.projectId}/databases/(default)/documents`;
  async function request(url, options = {}) {
    if (!config.projectId || !config.apiKey || (env.VITE_FIREBASE_EMULATORS === 'true' && !useEmulator)) throw new Error('Public blog is not configured');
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
    async posts({ limit = BLOG_PAGE_SIZE, cursor = null, sitemap = false, offset = 0 } = {}) {
      const structuredQuery = {
        from: [{ collectionId: 'portfolioPosts' }],
        where: { fieldFilter: { field: { fieldPath: 'status' }, op: 'EQUAL', value: { stringValue: 'published' } } },
        orderBy: [{ field: { fieldPath: 'publishedAt' }, direction: 'DESCENDING' }, { field: { fieldPath: '__name__' }, direction: 'DESCENDING' }],
        limit: Math.min(20, limit),
        ...(offset ? { offset } : {}),
        ...(sitemap ? { select: { fields: ['status', 'slug', 'publishedAt', 'updatedAt'].map(fieldPath => ({ fieldPath })) } } : {}),
        ...(cursor ? { startAt: { values: [{ timestampValue: cursor.publishedAt }, { referenceValue: cursor.documentName }], before: false } } : {}),
      };
      const response = await request(`${base}:runQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery }) });
      if (!response.ok) throw new Error('Public blog unavailable');
      return (await response.json()).filter(row => row.document).map(row => decodePost(row.document)).filter(post => post.status === 'published');
    },
  };
}
