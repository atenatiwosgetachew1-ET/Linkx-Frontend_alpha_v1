// The co-analyst answers questions about Linkx from the manual (owner,
// 2026-12-01): the same chapters as Help, cut into their sections (a
// chapter's opening and each ## or ### heading). A question is matched by its
// words against each section; the best section, when it matches well
// enough, is the answer, with its place in the manual so Help can open it.
// Plain text only: nothing here is invented, it is the manual's own words.
import { spansText } from '../../shared/markdown/markdown.js';
import { HELP_CHAPTERS } from './helpChapters.js';
import { visibleManual } from '../../shared/manual/manualAccess.js';

// Words that say nothing about the subject.
const STOP_WORDS = new Set(`a an and are as at be by can could do does for from how i if in into is it its me my of on or
please show tell that the their them then there this to up use using want was what when where which who why will with
would you your about after before get got go going have has had help need make made way linkx mean means meaning
explain does did doing`.split(/\s+/));

// One spelling for the words written two ways.
const SPELLINGS = { colour: 'color', colours: 'colors', organisation: 'organization', analyse: 'analyze', analysed: 'analyzed', analysing: 'analyzing', grey: 'gray' };

// A rough stem, so "restarting", "restarted" and "restarts" meet "restart".
const stem = (word) => word
  .replace(/(?:ing|ed|es|s)$/, '')
  .replace(/(.)\1$/, '$1');

export const wordsOf = (text) => String(text || '')
  .toLowerCase()
  .replace(/[^a-z0-9\s]/g, ' ')
  .split(/\s+/)
  .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
  .map((word) => stem(SPELLINGS[word] || word));

const blockText = (block) => {
  if (block.spans) return spansText(block.spans);
  if (block.items) return block.items.map(spansText).join(' ');
  if (block.type === 'table') return [block.head, ...block.rows].map((row) => row.map(spansText).join(' ')).join(' ');
  return '';
};

// A section's lines to read out, in order: paragraphs, notes, list items
// and table rows ("Term: what it says"). Images are left to Help.
// -> [{ text, list: index of the list's first line, or -1 }]
const readable = (blocks) => {
  const lines = [];
  blocks.forEach((block, blockIndex) => {
    // A paragraph by its sentences, so an answer can begin where it matters.
    if (block.type === 'paragraph' || block.type === 'note') {
      const paragraph = lines.length;
      spansText(block.spans).split(/(?<=[.!?])\s+(?=[A-Z*"(])/).forEach((sentence) => lines.push({ text: sentence, list: -1, paragraph, block: blockIndex }));
    }
    else if (block.type === 'list') {
      const first = lines.length;
      block.items.forEach((item, index) => lines.push({ text: `${block.ordered ? `${index + 1}.` : '•'} ${spansText(item)}`, list: first, block: blockIndex }));
    } else if (block.type === 'table') {
      block.rows.forEach((row) => {
        const [term, ...rest] = row.map(spansText);
        lines.push({ text: rest.length ? `${term}: ${rest.join(' — ')}` : term, list: -1, term, block: blockIndex, row: true });
      });
    }
  });
  // A term is a short first cell (a glossary word, a button's name), not a
  // troubleshooting symptom or a message.
  const isTerm = (term) => Boolean(term) && term.split(/\s+/).length <= 4;
  return lines.map((line) => ({ ...line, words: new Set(wordsOf(line.text)), termWords: new Set(isTerm(line.term) ? wordsOf(line.term) : []) }));
};

// Chapters that do not answer questions about the system: the co-analyst's
// own (it would only list its prompts back).
const NOT_SOURCES = new Set(['co-analyst']);

// -> [{ chapterId, chapterTitle, heading, words: Map, titleWords: Set, termWords: Set, lines }]
export const buildHelpSections = (chapters = HELP_CHAPTERS) => chapters.filter((chapter) => !NOT_SOURCES.has(chapter.id)).flatMap((chapter) => {
  const sections = [];
  let current = { heading: '', blocks: [] };
  const close = () => { if (current.blocks.length) sections.push(current); };
  chapter.blocks.forEach((block) => {
    if (block.type === 'heading' && block.level <= 3) {
      close();
      current = { heading: spansText(block.spans), blocks: [] };
    } else {
      current.blocks.push(block);
    }
  });
  close();
  return sections.map(({ heading, blocks }) => {
    const words = new Map();
    wordsOf(blocks.map(blockText).join(' ')).forEach((word) => words.set(word, (words.get(word) || 0) + 1));
    const lines = readable(blocks);
    return {
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      heading,
      words,
      titleWords: new Set(wordsOf(`${chapter.title} ${heading} ${heading ? '' : chapter.summary}`)),
      // Terms a table defines (its first column) count like a heading.
      termWords: new Set(lines.flatMap((line) => [...line.termWords])),
      lines,
    };
  });
});

// The sections an account may read (owner, 2026-12-24, strict): the
// co-analyst answers only from what Help shows that account. Kept per
// permission check (useCan's, stable while the sign-in lasts).
const sectionsByCan = new WeakMap();
export const sectionsFor = (can) => {
  if (typeof can !== 'function') return [];
  if (!sectionsByCan.has(can)) sectionsByCan.set(can, buildHelpSections(visibleManual(HELP_CHAPTERS, can)));
  return sectionsByCan.get(can);
};

// How well a section answers: a word in its title, heading or a term its
// table defines counts most; a word in its text counts once, a little more
// if it comes again. Weighed by how many of the question's words it has.
const scoreOf = (section, words) => {
  let score = 0;
  let found = 0;
  words.forEach((word) => {
    const inTitle = section.titleWords.has(word) || section.termWords.has(word);
    const inText = section.words.get(word) || 0;
    if (inTitle || inText) found += 1;
    score += (inTitle ? 3 : 0) + (inText ? 1 + Math.min(inText - 1, 3) * 0.25 : 0);
  });
  const coverage = words.length ? found / words.length : 0;
  return coverage >= 0.5 ? score * Math.sqrt(coverage) : 0;
};

// How well one line answers (to lead with it).
const lineScoreOf = (line, words) => words.reduce((sum, word) => sum + (line.termWords.has(word) ? 3 : line.words.has(word) ? 1 : 0), 0);

// Sections that answer only when nothing plainer does: symptoms, messages
// and reference lists say how a thing fails or what it is called, not how
// it is done.
const SIDE_HEADING = /^(troubleshooting|related|limits?|limits and rules)$/i;
const SIDE_CHAPTERS = new Set(['messages', 'reference']);
const weightOf = (section, howTo, howMuch) => {
  let weight = 1;
  // "How long / how many": the limits are the answer, not a side.
  const side = SIDE_HEADING.test(section.heading) && !(howMuch && /^limits/i.test(section.heading));
  if (side || SIDE_CHAPTERS.has(section.chapterId)) weight *= 0.6;
  if (howMuch && /^limits/i.test(section.heading)) weight *= 1.3;
  // "How do I…": the steps (a "To …" section) first.
  if (howTo && /^to\s/i.test(section.heading)) weight *= 1.3;
  return weight;
};

// The least a match must score to be given as the answer.
export const HELP_MATCH_MIN = 2;
const ANSWER_WORDS = 90;

// The manual's answer to a question, or null when it has none good enough.
// -> { chapterId, chapterTitle, heading, text, more: [{ chapterId, chapterTitle, heading }] }
// sections: those the asker may read (sectionsFor); none, no answer.
export const answerFromManual = (question, sections) => {
  const words = [...new Set(wordsOf(question))];
  if (!words.length || !sections?.length) return null;
  // "How do I…" or a plain request ("send the feedback") asks for steps;
  // "how long / how many / what is" asks for a fact.
  const howMuch = /\bhow (long|many|much|big|often)\b|\b(limit|maximum|max|at most|size)\b/i.test(question);
  const howTo = !howMuch && (/\bhow (do|can|to|should|would)\b|\bsteps?\b|\bway to\b/i.test(question)
    || !/^\s*(what|why|when|where|who|which|is|are|was|does|do|can|could)\b/i.test(question));
  const ranked = sections
    .map((section) => ({ section, score: scoreOf(section, words) * weightOf(section, howTo, howMuch) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
  // The first section whose best line answers: it shares a term, or at
  // least two of the question's words (one, for a one-word question).
  const enough = Math.min(2, words.length);
  let best = null;
  let start = 0;
  for (const { section, score } of ranked) {
    if (score < HELP_MATCH_MIN) break;
    let top = 0;
    let at = 0;
    section.lines.forEach((line, index) => {
      const lineScore = lineScoreOf(line, words);
      if (lineScore > top) { top = lineScore; at = index; }
    });
    if (top >= enough) { best = section; start = at; break; }
  }
  if (!best) return null;
  // Lead with the line that answers best: a table row or sentence as it is,
  // a step from the start of its procedure; then what follows, up to a
  // readable length, ending at a whole line.
  if (best.lines[start]?.list >= 0) start = best.lines[start].list;
  // A sentence keeps the one before it in its paragraph when that one is on
  // the subject too (it often names the thing the next one explains).
  const lead = best.lines[start];
  const before = best.lines[start - 1];
  if (lead?.paragraph !== undefined && before?.paragraph === lead.paragraph && lineScoreOf(before, words) >= 1) start -= 1;
  // It stays in the block it begins in: one table row, the rest of a
  // paragraph, or a whole list (a step-by-step); nothing that follows it.
  const first = best.lines[start];
  const lines = [];
  let count = 0;
  for (const line of best.lines.slice(start)) {
    const size = line.text.split(/\s+/).length;
    if (lines.length && (line.block !== first.block || first.row || count + size > ANSWER_WORDS)) break;
    lines.push(line.text);
    count += size;
  }
  const more = ranked
    .filter((item) => item.score >= HELP_MATCH_MIN && item.section !== best)
    .slice(0, 2)
    .map(({ section }) => ({ chapterId: section.chapterId, chapterTitle: section.chapterTitle, heading: section.heading }));
  return {
    chapterId: best.chapterId,
    chapterTitle: best.chapterTitle,
    heading: best.heading,
    text: lines.join('\n'),
    more,
  };
};
