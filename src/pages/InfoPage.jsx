import PropTypes from 'prop-types';
import { useLanguage } from '../contexts/useLanguage';
import { usePageMeta } from '../hooks/usePageMeta';
import { sitePage } from '../lib/sitePages';
import { profile } from '../components/portfolioContent';
import SitePage from '../components/SitePage';

export default function InfoPage({ kind }) {
  const { language, setLanguage } = useLanguage();
  const page = sitePage(kind, language);
  usePageMeta(page.title, page.description);
  function compose(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = encodeURIComponent(String(data.get('subject')));
    const body = encodeURIComponent(String(data.get('body')));
    window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
  }
  return <SitePage kind={kind} language={language} onLanguageChange={setLanguage} onContactSubmit={compose} />;
}
InfoPage.propTypes = { kind: PropTypes.oneOf(['about', 'contact']).isRequired };
