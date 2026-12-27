// The one Markdown reader behind the in-app Help and the user manual
// (owner, 2026-12-01: one shared source; manual/). It reads the
// little the chapters use, and turns it into blocks that each output (React
// for the Help popup, HTML for the web manual, jsPDF for the PDF) draws its
// own way. Nothing here runs HTML from the text: everything is escaped.
//
// A chapter:
//   ---
//   id: shortcuts            (stable: the Help and the manual link by it)
//   title: Keyboard shortcuts
//   part: General            (General | Analysts | Managers | Administrators | Appendix)
//   order: 3
//   summary: One line for the list of topics.
//   windows: window/graph, right/info     (what the chapter is the home of:
//                            window/<type>, settings/<tab>, configuration/<tab>,
//                            right/<tab>; checked by manualCoverage.test.js)
//   requires: users:manage   (permissions, any one is enough; none = everyone;
//                            a+b needs both: config:write+users:manage)
//   ---
//   ## Heading {#anchor requires=users:manage}   a heading with a stable id
//                            and, optionally, the permissions its section needs
//   # / ## / ###  headings          - or *  a list item     1.  a numbered item
//   ![Alt text](images/name.png "Caption")   an image on its own line
//   > **Note:** text                 a note (Tip:, Warning: work too)
//   | a | b |  rows                  a table (first row the header)
// Inline: **bold**, *italic*, `code`, [[Ctrl+Shift+`]] keys, [text](#chapter-id) links.

const FRONT = /^---\n([\s\S]*?)\n---\n?/;

// -> { meta: { id, title, part, order, summary, ... }, body }
export const readFrontMatter = (text) => {
  const source = String(text || '').replace(/\r\n?/g, '\n');
  const match = source.match(FRONT);
  if (!match) return { meta: {}, body: source };
  const meta = {};
  match[1].split('\n').forEach((line) => {
    const at = line.indexOf(':');
    if (at <= 0) return;
    const key = line.slice(0, at).trim();
    const value = line.slice(at + 1).trim();
    meta[key] = key === 'order' ? Number(value) || 0 : value;
  });
  return { meta, body: source.slice(match[0].length) };
};

// Inline spans: [{ type: 'text'|'bold'|'italic'|'code'|'key'|'link', text, href? }]
export const parseInline = (text) => {
  const spans = [];
  const source = String(text || '');
  const pattern = /\[\[([^\]]+)\]\]|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*\s][^*]*)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let match;
  while ((match = pattern.exec(source))) {
    if (match.index > last) spans.push({ type: 'text', text: source.slice(last, match.index) });
    if (match[1] !== undefined) spans.push({ type: 'key', text: match[1] });
    else if (match[2] !== undefined) spans.push({ type: 'bold', text: match[2] });
    else if (match[3] !== undefined) spans.push({ type: 'code', text: match[3] });
    else if (match[4] !== undefined) spans.push({ type: 'italic', text: match[4] });
    else spans.push({ type: 'link', text: match[5], href: match[6] });
    last = pattern.lastIndex;
  }
  if (last < source.length) spans.push({ type: 'text', text: source.slice(last) });
  return spans;
};

// The text of spans, for search and for outputs without styles.
export const spansText = (spans) => spans.map((span) => span.text).join('');

// "a, b c" -> ['a', 'b', 'c']: front matter and heading lists.
export const readList = (value) => String(value || '').split(/[\s,]+/).map((item) => item.trim()).filter(Boolean);

// A heading's trailing {#anchor key=value ...} (owner, 2026-12-24: stable
// section ids, so a window's Help button and a section's permissions do not
// depend on the heading's wording). -> { text, id, requires }
const ANCHOR = /\s*\{#([a-z0-9][a-z0-9-]*)((?:\s+[a-z]+=[^\s}]+)*)\s*\}\s*$/;
export const readHeading = (text) => {
  const match = String(text).match(ANCHOR);
  if (!match) return { text: String(text), id: '', requires: [] };
  const attrs = Object.fromEntries(match[2].trim().split(/\s+/).filter(Boolean).map((pair) => pair.split('=')));
  return { text: String(text).slice(0, match.index), id: match[1], requires: readList(attrs.requires) };
};

const NOTE = /^\*\*(Note|Tip|Warning):\*\*\s*/i;
const splitRow = (line) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());

// Blocks: heading { level, spans } | paragraph { spans } | list { ordered,
// items: [spans] } | image { alt, src, caption } | note { kind, spans } |
// table { head: [spans], rows: [[spans]] }
export const parseBlocks = (body) => {
  const lines = String(body || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let paragraph = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: 'paragraph', spans: parseInline(paragraph.join(' ')) });
    paragraph = [];
  };
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const trimmed = line.trim();
    if (!trimmed) { flush(); continue; }
    const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flush();
      const { text, id, requires } = readHeading(heading[2]);
      blocks.push({ type: 'heading', level: heading[1].length, spans: parseInline(text), ...(id ? { id } : {}), ...(requires.length ? { requires } : {}) });
      continue;
    }
    const image = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)$/);
    if (image) { flush(); blocks.push({ type: 'image', alt: image[1], src: image[2], caption: image[3] || '' }); continue; }
    if (trimmed.startsWith('>')) {
      flush();
      const quoted = [];
      while (index < lines.length && lines[index].trim().startsWith('>')) {
        quoted.push(lines[index].trim().replace(/^>\s?/, ''));
        index += 1;
      }
      index -= 1;
      const textOf = quoted.join(' ');
      const kind = (textOf.match(NOTE)?.[1] || 'note').toLowerCase();
      blocks.push({ type: 'note', kind, spans: parseInline(textOf.replace(NOTE, '')) });
      continue;
    }
    if (trimmed.startsWith('|')) {
      flush();
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith('|')) {
        const row = lines[index].trim();
        if (!/^\|?\s*:?-{2,}/.test(row)) rows.push(splitRow(row).map(parseInline));
        index += 1;
      }
      index -= 1;
      if (rows.length) blocks.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    const bullet = trimmed.match(/^([-*]|\d+\.)\s+(.*)$/);
    if (bullet) {
      flush();
      const ordered = /\d/.test(bullet[1]);
      const items = [];
      while (index < lines.length) {
        const item = lines[index].trim().match(/^([-*]|\d+\.)\s+(.*)$/);
        if (!item || /\d/.test(item[1]) !== ordered) break;
        items.push(parseInline(item[2]));
        index += 1;
      }
      index -= 1;
      blocks.push({ type: 'list', ordered, items });
      continue;
    }
    paragraph.push(trimmed);
  }
  flush();
  return blocks;
};

// The file an image block names (images/x.png -> x.png). An image whose file
// is not there yet shows as a template that names it (owner, 2026-12-01), so
// it can be dropped into manual/images/ by hand later.
export const imageFileName = (src) => String(src || '').split('/').pop();

export const PARTS = ['General', 'Analysts', 'Managers', 'Administrators', 'Appendix'];

// The searchable text of a chapter's blocks (Help's search).
export const chapterText = (blocks) => blocks.map((block) => (block.spans ? spansText(block.spans) : block.items ? block.items.map(spansText).join(' ') : block.alt || '')).join(' ');

// Every span of a chapter's blocks (paragraphs, lists, notes, tables, headings).
export const forEachSpan = (blocks, visit) => blocks.forEach((block) => {
  if (block.spans) block.spans.forEach(visit);
  if (block.items) block.items.forEach((item) => item.forEach(visit));
  if (block.type === 'table') {
    block.head.forEach((cell) => cell.forEach(visit));
    block.rows.forEach((row) => row.forEach((cell) => cell.forEach(visit)));
  }
});

// Links inside the manual (2026-12-24): [text](#chapter), [text](#section)
// for a section of the same chapter, or [text](#chapter/section). A chapter
// id wins over a section of the same name. -> { chapter, section } from an
// href in its full form ('#chapter' or '#chapter/section', '#' optional).
export const parseManualLink = (href) => {
  const [chapter = '', section = ''] = String(href || '').replace(/^#/, '').split('/');
  return { chapter, section };
};

// Rewrites each internal link to its full form; one that names no chapter or
// section keeps its text and is marked broken (manual:check fails on it).
const resolveLinks = (chapters) => {
  const sections = new Map(chapters.map((chapter) => [chapter.id, new Set(chapter.blocks.filter((block) => block.type === 'heading' && block.id).map((block) => block.id))]));
  chapters.forEach((chapter) => forEachSpan(chapter.blocks, (span) => {
    if (span.type !== 'link' || !String(span.href).startsWith('#')) return;
    const target = span.href.slice(1);
    const { chapter: named, section } = target.includes('/') ? parseManualLink(target)
      : sections.has(target) ? { chapter: target, section: '' } : { chapter: chapter.id, section: target };
    if (sections.has(named) && (!section || sections.get(named).has(section))) span.href = `#${named}${section ? `/${section}` : ''}`;
    else span.broken = true;
  }));
  return chapters;
};

// Chapters from their files' texts, in reading order (part, then order).
// -> [{ id, title, part, order, summary, blocks, text }]
export const readChapters = (texts) => resolveLinks(texts
  .map((text) => {
    const { meta, body } = readFrontMatter(text);
    const blocks = parseBlocks(body);
    return {
      id: String(meta.id || '').trim(),
      title: String(meta.title || meta.id || '').trim(),
      part: PARTS.includes(meta.part) ? meta.part : 'Appendix',
      order: Number(meta.order) || 0,
      summary: String(meta.summary || '').trim(),
      // `partners: true`: Help shows the institutions' logos above the title.
      partners: String(meta.partners || '').trim() === 'true',
      // What the chapter is the home of, and who may read it (2026-12-24).
      windows: readList(meta.windows),
      requires: readList(meta.requires),
      blocks,
      text: chapterText(blocks),
    };
  })
  .filter((chapter) => chapter.id)
  .sort((a, b) => PARTS.indexOf(a.part) - PARTS.indexOf(b.part) || a.order - b.order));

/* ── HTML (the web manual) ─────────────────────────────────────────────── */

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export const spansToHtml = (spans) => spans.map((span) => {
  const text = escape(span.text);
  if (span.type === 'bold') return `<strong>${text}</strong>`;
  if (span.type === 'italic') return `<em>${text}</em>`;
  if (span.type === 'code') return `<code>${text}</code>`;
  if (span.type === 'key') return span.text.split('+').map((key) => `<kbd>${escape(key)}</kbd>`).join('+');
  // A section's anchor in the web manual is chapter--section.
  if (span.type === 'link') return `<a href="${escape(String(span.href).startsWith('#') ? String(span.href).replace('/', '--') : span.href)}">${text}</a>`;
  return text;
}).join('');

// imageSrc(src): where an image is served from; '' when it is not there yet.
// chapterId: gives each section heading its anchor (chapter--section).
export const blocksToHtml = (blocks, { imageSrc = (src) => src, imageSize = () => null, chapterId = '' } = {}) => blocks.map((block) => {
  if (block.type === 'heading') return `<h${block.level + 1}${block.id ? `${chapterId ? ` id="${escape(`${chapterId}--${block.id}`)}"` : ''} data-section="${escape(block.id)}"` : ''}>${spansToHtml(block.spans)}</h${block.level + 1}>`;
  if (block.type === 'paragraph') return `<p>${spansToHtml(block.spans)}</p>`;
  if (block.type === 'list') {
    const tag = block.ordered ? 'ol' : 'ul';
    return `<${tag}>${block.items.map((item) => `<li>${spansToHtml(item)}</li>`).join('')}</${tag}>`;
  }
  if (block.type === 'note') return `<aside class="note is-${escape(block.kind)}">${spansToHtml(block.spans)}</aside>`;
  if (block.type === 'table') {
    return `<table><thead><tr>${block.head.map((cell) => `<th>${spansToHtml(cell)}</th>`).join('')}</tr></thead><tbody>${block.rows.map((row) => `<tr>${row.map((cell) => `<td>${spansToHtml(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }
  if (block.type === 'image') {
    const src = imageSrc(block.src);
    const size = src ? imageSize(block.src) : null;
    const dims = size ? ` width="${Number(size[0])}" height="${Number(size[1])}"` : '';
    const caption = block.caption ? `<figcaption>${escape(block.caption)}</figcaption>` : '';
    return src
      ? `<figure><img src="${escape(src)}" alt="${escape(block.alt)}"${dims} loading="lazy">${caption}</figure>`
      : `<figure class="is-missing"><div class="shot-to-come"><strong>Image to place</strong><code>images/${escape(imageFileName(block.src))}</code><span>${escape(block.alt)}</span></div>${caption}</figure>`;
  }
  return '';
}).join('\n');
