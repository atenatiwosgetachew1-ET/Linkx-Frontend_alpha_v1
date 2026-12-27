// The manual an account may read (owner, 2026-12-24): strict, as a security
// measure. Help, the co-analyst's manual answers and Help ▸ Download manual
// all take the chapters from here, so none of them shows or prints a chapter
// or section the account cannot use. There is no "show all".
//   chapter front matter   requires: graph:create, reports:read
//   a section's heading    ## My graphs {#my-graphs requires=graph:create}
// Any one listed term is enough; a term joined with + needs all its parts
// (config:write+users:manage). No requires: everyone.
// What is hidden is left out of the blocks themselves (not just not drawn),
// and a link to a hidden chapter or section becomes plain text.
// The Service enforces permissions; the chapters still ship in the app's
// code, so this is not a way to keep text secret (B-72 asks the Service to
// serve the manual by permission).
import { chapterText, parseManualLink } from '../markdown/markdown.js';

// requires: ['a', 'b+c'] -> can(a) || (can(b) && can(c)).
export const allowedBy = (requires, can) => !requires?.length
  || requires.some((term) => term.split('+').every((key) => key && Boolean(can?.(key))));

// Leaves out each heading the account may not read, with everything under
// it up to the next heading at its level or above.
const dropSections = (blocks, can) => {
  const kept = [];
  let hiddenAt = 0;
  blocks.forEach((block) => {
    if (block.type === 'heading') {
      if (hiddenAt && block.level > hiddenAt) return;
      hiddenAt = 0;
      if (!allowedBy(block.requires, can)) { hiddenAt = block.level; return; }
    } else if (hiddenAt) return;
    kept.push(block);
  });
  return kept;
};

// shown: Map chapter id -> the ids of its sections the account may read.
const unlinkSpans = (spans, shown) => spans.map((span) => {
  if (span.type !== 'link' || !String(span.href).startsWith('#')) return span;
  const { chapter, section } = parseManualLink(span.href);
  return shown.has(chapter) && (!section || shown.get(chapter).has(section)) ? span : { type: 'text', text: span.text };
});

const unlinkBlock = (block, shown) => {
  if (block.spans) return { ...block, spans: unlinkSpans(block.spans, shown) };
  if (block.items) return { ...block, items: block.items.map((item) => unlinkSpans(item, shown)) };
  if (block.type === 'table') return { ...block, head: unlinkSpans(block.head, shown), rows: block.rows.map((row) => row.map((cell) => unlinkSpans(cell, shown))) };
  return block;
};

// -> the chapters this account may read, each with only its allowed
// sections, links to hidden chapters made plain, and its search text redone.
export const visibleManual = (chapters, can) => {
  const allowed = chapters
    .filter((chapter) => allowedBy(chapter.requires, can))
    .map((chapter) => ({ chapter, kept: dropSections(chapter.blocks, can) }));
  const shown = new Map(allowed.map(({ chapter, kept }) => [chapter.id, new Set(kept.filter((block) => block.type === 'heading' && block.id).map((block) => block.id))]));
  return allowed.map(({ chapter, kept }) => {
    const blocks = kept.map((block) => unlinkBlock(block, shown));
    return { ...chapter, blocks, text: chapterText(blocks) };
  });
};
