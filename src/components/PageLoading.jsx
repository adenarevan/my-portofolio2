export default function PageLoading() {
  return <div className="page-placeholder" role="status" aria-label="Memuat konten halaman" aria-busy="true">
    <header className="site-header"><a className="wordmark" href="/" aria-label="Kembali ke portofolio">arv<span>.</span></a><a className="text-link" href="/blog">Blog</a></header>
    <div className="placeholder-content frame" aria-hidden="true">
      <div className="placeholder-title" />
      <div className="placeholder-description" />
      <div className="placeholder-description placeholder-short" />
      <div className="placeholder-section" />
      <div className="placeholder-description" />
      <div className="placeholder-description" />
      <div className="placeholder-description placeholder-short" />
    </div>
  </div>;
}
