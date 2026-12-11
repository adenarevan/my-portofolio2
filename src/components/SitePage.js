import { createElement as h } from 'react';
import PropTypes from 'prop-types';
import { profile, projects } from './portfolioContent.js';
import { sitePage } from '../lib/sitePages.js';

// Shared by the HTML response and React so owner/contact information is visible
// to visitors and crawlers without waiting for JavaScript or Firestore.
export default function SitePage({ kind, language = 'id', onLanguageChange, onContactSubmit }) {
  const page = sitePage(kind, language);
  const about = kind === 'about';
  const nav = [['/', page.portfolio], ['/blog', 'Blog'], ['/about', page.about], ['/contact', page.contact]];
  const channels = [['Email', `mailto:${profile.email}`, profile.email], ['WhatsApp', profile.whatsapp, 'WhatsApp'], ['GitHub', profile.github, 'GitHub'], ['LinkedIn', profile.linkedin, 'LinkedIn']];
  return h('div', { className: 'info-shell' },
    h('a', { className: 'skip-link', href: '#info-main' }, language === 'en' ? 'Skip to content' : 'Langsung ke konten'),
    h('header', { className: 'info-header frame' },
      h('a', { className: 'wordmark', href: '/', 'aria-label': profile.name }, 'arv', h('span', null, '.')),
      h('nav', { 'aria-label': language === 'en' ? 'Main navigation' : 'Navigasi utama' }, nav.map(([href, text]) => h('a', { key: href, href, 'aria-current': href === `/${kind}` ? 'page' : undefined }, text))),
      h('div', { className: 'language-switch', 'aria-label': language === 'en' ? 'Language' : 'Bahasa' }, ['id', 'en'].map(lang => h('button', { key: lang, type: 'button', 'aria-pressed': language === lang, onClick: onLanguageChange ? () => onLanguageChange(lang) : undefined }, lang.toUpperCase())))),
    h('main', { id: 'info-main' },
      h('section', { className: 'info-hero frame', 'aria-labelledby': 'info-title' },
        h('h1', { id: 'info-title' }, page.title),
        h('div', { className: 'info-hero-bottom' }, h('p', null, page.intro), h('a', { className: 'button', href: page.actionUrl }, page.action))),
      h('section', { className: 'info-owner frame', 'aria-labelledby': 'info-owner-title' },
        h('figure', { className: 'info-portrait' }, h('img', { src: '/profile/adena-reis-vanrika.jpeg', alt: page.portraitAlt, width: 863, height: 1083, loading: 'lazy' }), h('figcaption', null, profile.name)),
        h('div', { className: 'info-owner-copy' },
          h('h2', { id: 'info-owner-title' }, page.ownerHeading), h('p', null, page.ownerText), h('p', { className: 'info-location' }, page.location),
          about ? h('a', { className: 'text-link', href: profile.linkedin, target: '_blank', rel: 'noreferrer' }, 'LinkedIn')
            : h('dl', { className: 'info-channels' }, channels.map(([label, href, text]) => h('div', { key: label }, h('dt', null, label), h('dd', null, h('a', { href, ...(label !== 'Email' ? { target: '_blank', rel: 'noreferrer' } : {}) }, text))))))),
      about ? h('section', { className: 'info-note frame', id: 'editorial', 'aria-labelledby': 'info-site-title' }, h('h2', { id: 'info-site-title' }, page.editorialHeading), h('div', null, h('p', null, page.editorialText), h('a', { className: 'text-link', href: '/contact' }, page.contact), h('p', null, h('a', { className: 'text-link', href: profile.privacy }, page.privacy))))
        : h('section', { className: 'info-note frame', 'aria-labelledby': 'info-message-title' }, h('h2', { id: 'info-message-title' }, page.contactHeading),
          h('form', { className: 'info-message', action: `mailto:${profile.email}`, method: 'get', onSubmit: onContactSubmit },
            h('input', { type: 'hidden', name: 'subject', value: 'Pesan dari myadenarevan.site' }),
            h('label', { htmlFor: 'contact-body' }, page.message), h('textarea', { id: 'contact-body', name: 'body', rows: 5, required: true, maxLength: 5000, placeholder: page.placeholder }),
            h('button', { className: 'button', type: 'submit' }, page.submit), h('p', null, page.formNote))),
      h('section', { className: 'info-work frame', 'aria-labelledby': 'info-work-title' }, h('h2', { id: 'info-work-title' }, page.workHeading),
        h('div', { className: 'info-projects' }, projects.slice(0, 3).map(project => h('article', { key: project.id },
          h('a', { href: project.url, target: '_blank', rel: 'noreferrer', 'aria-label': `${page.seeProject}: ${project.title}` }, h('img', { src: `/projects/${project.id}.jpg`, alt: `${project.title} — ${project.category[language]}`, width: 1440, height: 900, loading: 'lazy' })),
          h('h3', null, project.title), h('p', null, project.description[language]), h('a', { className: 'text-link', href: project.url, target: '_blank', rel: 'noreferrer' }, page.seeProject)))))),
    h('footer', { className: 'info-footer frame' }, h('p', null, `© ${new Date().getFullYear()} ${profile.name}`), h('nav', { 'aria-label': language === 'en' ? 'Footer navigation' : 'Navigasi footer' }, [...nav, [profile.privacy, page.privacy]].map(([href, text]) => h('a', { key: href, href }, text)))));
}

SitePage.propTypes = { kind: PropTypes.oneOf(['about', 'contact']).isRequired, language: PropTypes.oneOf(['id', 'en']), onLanguageChange: PropTypes.func, onContactSubmit: PropTypes.func };
