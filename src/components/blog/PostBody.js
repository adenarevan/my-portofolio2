import PropTypes from 'prop-types';
import { createElement as h, useMemo } from 'react';
import { richDocument } from '../../lib/richText.js';
import { coverIndex } from '../../lib/articleReading.js';
import ArticleImage from './ArticleImage.js';

const inlineTags = { bold: 'strong', italic: 'em', underline: 'u', strike: 's', code: 'code' };

function renderNode(node, key, anchors) {
  if (node.type === 'text') return (node.marks || []).reduce((text, mark, index) => {
    const props = { key: `${key}-${index}` };
    if (inlineTags[mark.type]) return h(inlineTags[mark.type], props, text);
    if (mark.type === 'textStyle') return h('span', { ...props, style: { fontSize: mark.attrs.fontSize } }, text);
    if (mark.type === 'link') return h('a', { ...props, href: mark.attrs.href, target: '_blank', rel: 'noopener noreferrer' }, text);
    return text;
  }, node.text);
  const children = (node.content || []).map((child, index) => renderNode(child, `${key}-${index}`, anchors));
  const style = node.attrs?.textAlign ? { textAlign: node.attrs.textAlign } : undefined;
  switch (node.type) {
    case 'paragraph': return h('p', { key, style }, children.length ? children : h('br'));
    case 'heading': return h(`h${node.attrs.level}`, { key, id: anchors ? `article-section-${key}` : undefined, 'data-article-heading': anchors || undefined, style }, children);
    case 'image': return h(ArticleImage, { key, image: node.attrs });
    case 'bulletList': return h('ul', { key }, children);
    case 'orderedList': return h('ol', { key, start: node.attrs?.start }, children);
    case 'listItem': return h('li', { key }, children);
    case 'blockquote': return h('blockquote', { key }, children);
    case 'codeBlock': return h('pre', { key }, h('code', null, children));
    case 'hardBreak': return h('br', { key });
    case 'horizontalRule': return h('hr', { key });
    default: return children;
  }
}

export default function PostBody({ body, omitCover = false, anchors = false }) {
  const document = useMemo(() => richDocument(body), [body]);
  const cover = omitCover ? coverIndex(document) : -1;
  if (document) return h('div', { className: 'post-body rich-content' }, (document.content || []).map((node, index) => index === cover ? null : renderNode(node, String(index), anchors)));
  return h('div', { className: 'post-body' }, body.split(/\n\s*\n/).filter(Boolean).map((paragraph, key) => h('p', { key }, paragraph)));
}
PostBody.propTypes = { body: PropTypes.string.isRequired, omitCover: PropTypes.bool, anchors: PropTypes.bool };
