import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useLanguage } from '../contexts/useLanguage';
import { usePageMeta } from '../hooks/usePageMeta';
import { loadPost } from '../lib/blog';
import { articlePageState } from '../lib/articlePageState';
import { articlePath } from '../lib/articleUrls';
import { blogCopy } from '../components/blog/blogCopy';
import BlogShell from '../components/blog/BlogShell';
import ArticleReader from '../components/blog/ArticleReader';

export default function BlogPostPage() {
  const { articleKey } = useParams();
  const navigate = useNavigate();
  const { pathname, search, hash } = useLocation();
  const { language } = useLanguage();
  const t = blogCopy[language];
  const [state, setState] = useState({ post: null, loading: true, error: false });
  const [attempt, setAttempt] = useState(0);
  const { post, loading, error, noIndex } = articlePageState(state, articleKey);
  usePageMeta(post?.title || t.blog, post ? post.metaDescription || post.excerpt : t.intro, noIndex, post);
  useEffect(() => {
    let cancelled = false;
    setState({ articleKey, post: null, loading: true, error: false });
    loadPost(articleKey).then(post => { if (!cancelled) setState({ articleKey, post, loading: false, error: false }); }, error => {
      // Access/configuration errors do not prove that a published article is gone.
      if (!cancelled) setState({ articleKey, post: null, loading: false, error: !['not-found', 'invalid-argument'].includes(error.code) });
    });
    return () => { cancelled = true; };
  }, [articleKey, attempt]);
  useEffect(() => {
    if (post && pathname !== articlePath(post)) navigate(articlePath(post) + search + hash, { replace: true });
  }, [post, pathname, search, hash, navigate]);
  return <BlogShell><div className="article-page frame">
    {loading ? <p className="blog-state" role="status">{t.loading}</p> : error ? <div className="blog-state" role="alert"><p>{t.error}</p><button className="text-link" onClick={() => setAttempt(n => n + 1)}>{t.retry}</button></div> : post ? <ArticleReader key={post.id} post={post} /> : <div className="blog-empty"><h1>{t.notFound}</h1><p>{t.notFoundText}</p></div>}
  </div></BlogShell>;
}
