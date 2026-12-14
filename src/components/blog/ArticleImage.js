import { createElement as h, useState } from 'react';
import PropTypes from 'prop-types';
import { normalizeArticleImage } from '../../lib/articleMedia.js';

function ImageContent({ image, cover, compact, fallback }) {
  const [failed, setFailed] = useState(false);
  if (failed) return cover && fallback && fallback.src !== image.src ? h(ArticleImage, { image: fallback, cover: true }) : null;
  const credit = image.creditUrl
    ? h('a', { href: image.creditUrl, target: '_blank', rel: 'noopener noreferrer' }, image.credit)
    : h('span', null, image.credit);
  return h('figure', { className: cover ? 'article-image article-cover' : compact ? 'article-image article-thumbnail' : 'article-image' },
    h('img', { src: image.src, alt: compact ? '' : image.alt, width: 1280, height: 853, loading: cover ? 'eager' : 'lazy', fetchpriority: cover ? 'high' : undefined, decoding: 'async', referrerPolicy: 'no-referrer', onError: () => setFailed(true) }),
    !compact && (image.caption || image.credit) ? h('figcaption', null, image.caption && h('span', null, image.caption), image.credit && credit) : null);
}
ImageContent.propTypes = { image: PropTypes.object.isRequired, cover: PropTypes.bool, compact: PropTypes.bool, fallback: PropTypes.object };

export default function ArticleImage({ image, cover = false, compact = false, fallback }) {
  const safe = normalizeArticleImage(image);
  return safe ? h(ImageContent, { key: safe.src, image: safe, cover, compact, fallback: normalizeArticleImage(fallback) }) : null;
}
ArticleImage.propTypes = { image: PropTypes.object, cover: PropTypes.bool, compact: PropTypes.bool, fallback: PropTypes.object };
