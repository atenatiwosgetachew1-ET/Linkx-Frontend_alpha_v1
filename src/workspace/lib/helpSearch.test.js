import { describe, expect, it } from 'vitest';

import { readChapters } from '../../shared/markdown/markdown.js';
import { answerFromManual, buildHelpSections, wordsOf } from './helpSearch.js';

const chapters = readChapters([
  `---\nid: source-window\ntitle: The Source window\npart: Analysts\norder: 10\n---\n## Step 4: run it\n\nPress the run button in the footer.\n\n| Footer | What it does |\n| --- | --- |\n| **Restart** | Runs a terminated stream again, on the same dataframe. |\n| **Back** | Returns to the dataframe. |\n\nWhile a run is going, only the stream page can be reached.`,
  `---\nid: analyst-note\ntitle: Your analyst note\npart: Analysts\norder: 26\n---\n## Limits\n\n| Limit | Value |\n| --- | --- |\n| Kept for | 30 days after its last change. |\n\n## To open the note\n\n1. Choose **Analyst note** at the foot of the launcher.\n2. The note opens at the top right.`,
  `---\nid: co-analyst\ntitle: The co-analyst\npart: Analysts\norder: 23\n---\n## Suggested prompts\n\n- Identify critical nodes\n- Analyze this graph`,
]);
const sections = buildHelpSections(chapters);

describe('the co-analyst reads only what the account may (2026-12-24)', () => {
  it('builds its sections from the allowed chapters only, and answers nothing without them', async () => {
    const { sectionsFor, answerFromManual: answer } = await import('./helpSearch.js');
    const viewer = (key) => ['graph:read', 'reports:read_system', 'reports:read_evidence', 'config:read'].includes(key);
    const admin = () => true;
    const chaptersOf = (sections) => new Set(sections.map((section) => section.chapterId));
    expect(chaptersOf(sectionsFor(viewer)).has('users')).toBe(false);
    expect(chaptersOf(sectionsFor(viewer)).has('source-window')).toBe(false);
    expect(chaptersOf(sectionsFor(viewer)).has('graph')).toBe(true);
    expect(chaptersOf(sectionsFor(admin)).has('users')).toBe(true);
    expect(sectionsFor(viewer).some((section) => section.chapterId === 'configuration' && section.heading.startsWith('Tools'))).toBe(false);
    expect(answer('How do I create a user account?', [])).toBeNull();
    expect(sectionsFor(undefined)).toEqual([]);
  });
});

describe('the co-analyst answers from the manual (owner, 2026-12-01)', () => {
  it('reads words as the manual does: no filler, one spelling, a rough stem', () => {
    expect(wordsOf('How do I restart the streams?')).toEqual(['restart', 'stream']);
    expect(wordsOf('what colour')).toEqual(['color']);
  });

  it('answers with the line that matches, and stays in it: one table row', () => {
    const answer = answerFromManual('How do I restart a stream?', sections);
    expect(answer).toMatchObject({ chapterId: 'source-window', heading: 'Step 4: run it' });
    expect(answer.text).toBe('Restart: Runs a terminated stream again, on the same dataframe.');
  });

  it('"how long" finds the limit; "how do I" finds the steps, whole', () => {
    expect(answerFromManual('How long is the analyst note kept?', sections).text).toBe('Kept for: 30 days after its last change.');
    const steps = answerFromManual('How do I open the analyst note?', sections);
    expect(steps.heading).toBe('To open the note');
    expect(steps.text).toBe('1. Choose Analyst note at the foot of the launcher.\n2. The note opens at the top right.');
  });

  it('has no answer for what the manual does not cover, nor from the co-analyst’s own chapter', () => {
    expect(answerFromManual('hello', sections)).toBeNull();
    expect(answerFromManual('what is the weather today', sections)).toBeNull();
    expect(answerFromManual('Identify critical nodes', sections)).toBeNull();
  });
});
