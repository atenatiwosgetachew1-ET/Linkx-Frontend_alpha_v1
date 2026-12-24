import React from 'react';

import { imageFileName } from './markdown.js';

// Blocks from shared/markdown/markdown.js drawn as React (the in-app Help).
// imageSrc(src): the image's URL, '' when it is not taken yet (a marked slot
// shows instead). onLink(id): a [text](#chapter-id) link was followed.
const Spans = ({ spans, onLink }) => spans.map((span, index) => {
  const key = `${span.type}-${index}`;
  if (span.type === 'bold') return <strong key={key}>{span.text}</strong>;
  if (span.type === 'italic') return <em key={key}>{span.text}</em>;
  if (span.type === 'code') return <code key={key}>{span.text}</code>;
  if (span.type === 'key') {
    const keys = span.text.split('+');
    return <span key={key} className="md_keys">{keys.map((part, at) => <React.Fragment key={part + at}>{at ? '+' : null}<kbd>{part}</kbd></React.Fragment>)}</span>;
  }
  if (span.type === 'link') {
    const internal = span.href.startsWith('#');
    return internal
      ? <button key={key} type="button" className="md_link" onClick={() => onLink?.(span.href.slice(1))}>{span.text}</button>
      : <a key={key} href={span.href} target="_blank" rel="noopener noreferrer">{span.text}</a>;
  }
  return <React.Fragment key={key}>{span.text}</React.Fragment>;
});

export default function MarkdownView({ blocks, imageSrc = () => '', imageSize = () => null, onLink }) {
  return (
    <div className="md_view">
      {blocks.map((block, index) => {
        const key = `${block.type}-${index}`;
        if (block.type === 'heading') {
          const Tag = `h${Math.min(6, block.level + 2)}`;
          return <Tag key={key} data-section={block.id || undefined}><Spans spans={block.spans} onLink={onLink} /></Tag>;
        }
        if (block.type === 'paragraph') return <p key={key}><Spans spans={block.spans} onLink={onLink} /></p>;
        if (block.type === 'list') {
          const Tag = block.ordered ? 'ol' : 'ul';
          return <Tag key={key}>{block.items.map((item, at) => <li key={at}><Spans spans={item} onLink={onLink} /></li>)}</Tag>;
        }
        if (block.type === 'note') return <aside key={key} className={`md_note is-${block.kind}`}><Spans spans={block.spans} onLink={onLink} /></aside>;
        if (block.type === 'table') {
          return (
            <table key={key} className="md_table">
              <thead><tr>{block.head.map((cell, at) => <th key={at}><Spans spans={cell} onLink={onLink} /></th>)}</tr></thead>
              <tbody>{block.rows.map((row, at) => <tr key={at}>{row.map((cell, col) => <td key={col}><Spans spans={cell} onLink={onLink} /></td>)}</tr>)}</tbody>
            </table>
          );
        }
        if (block.type === 'image') {
          const src = imageSrc(block.src);
          const size = src ? imageSize(block.src) : null;
          return (
            <figure key={key} className={'md_figure' + (src ? '' : ' is-missing')}>
              {src ? <img src={src} alt={block.alt} loading="lazy" width={size?.[0]} height={size?.[1]} /> : (
                <div className="md_shot_to_come" role="img" aria-label={`Image to place: images/${imageFileName(block.src)}. ${block.alt}`}>
                  <strong>Image to place</strong>
                  <code>images/{imageFileName(block.src)}</code>
                  <span>{block.alt}</span>
                </div>
              )}
              {block.caption ? <figcaption>{block.caption}</figcaption> : null}
            </figure>
          );
        }
        return null;
      })}
    </div>
  );
}
