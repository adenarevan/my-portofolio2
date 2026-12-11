import { lazy, Suspense, useEffect } from 'react';
import { createBrowserRouter, Link, Outlet, RouterProvider, useLocation } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import PageLoading from './components/PageLoading';
import { usePageMeta } from './hooks/usePageMeta';
import './blog.css';
import './info.css';

const BlogPage = lazy(() => import('./pages/BlogPage'));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const TrendingBotPage = lazy(() => import('./pages/TrendingBotPage'));
const InfoPage = lazy(() => import('./pages/InfoPage'));

function RouteError() {
  usePageMeta('Halaman tidak tersedia', 'Halaman yang Anda cari tidak tersedia. Kembali ke portofolio Adena Reis Vanrika.', true);
  return <div className="route-error frame"><h1>Halaman tidak tersedia</h1><Link className="text-link" to="/">Kembali ke portofolio</Link></div>;
}

function Layout() {
  const location = useLocation();
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
      else window.scrollTo({ top: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
  return <Suspense fallback={<PageLoading />}><Outlet /></Suspense>;
}

const router = createBrowserRouter([{
  element: <Layout />,
  errorElement: <RouteError />,
  children: [
    { path: '/', element: <LandingPage /> },
    { path: '/blog', element: <BlogPage /> },
    { path: '/blog/:articleKey', element: <BlogPostPage /> },
    { path: '/about', element: <InfoPage kind="about" /> },
    { path: '/contact', element: <InfoPage kind="contact" /> },
    { path: '/login', element: <LoginPage /> },
    { path: '/admin', element: <AdminPage /> },
    { path: '/admin/bot', element: <TrendingBotPage /> },
  ],
}]);

function App() {
  return <RouterProvider router={router} />;
}

export default App
