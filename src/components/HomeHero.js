import { createElement as h } from 'react';
import PropTypes from 'prop-types';
import { copy, profile } from './portfolioContent.js';

// The server and React render the same first screen, so loading needs no splash screen.
export default function HomeHero({ language = 'id' }) {
  const t = copy[language];
  return h('section', { className: 'hero frame', id: 'home', 'aria-labelledby': 'hero-title' },
    h('h1', { id: 'hero-title', className: 'hero-name' },
      h('span', { className: 'name-mask' }, h('span', null, 'ADENA REIS')),
      h('span', { className: 'name-mask' }, h('span', null, 'VANRIKA'))),
    h('div', { className: 'hero-bottom' },
      h('div', { className: 'hero-intro' },
        h('p', { className: 'hero-role' }, 'Full-stack web developer'),
        h('p', null, t.heroDescription)),
      h('div', { className: 'hero-actions' },
        h('a', { className: 'button', href: '#portfolio' }, t.seeWork, h('span', { 'aria-hidden': true }, '↗')),
        h('a', { className: 'text-link', href: profile.github, target: '_blank', rel: 'noreferrer' }, 'GitHub'))));
}

HomeHero.propTypes = { language: PropTypes.oneOf(['id', 'en']) };
