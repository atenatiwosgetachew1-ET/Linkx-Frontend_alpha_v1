import { describe, expect, it } from 'vitest';

import { readChapters } from '../markdown/markdown.js';
import { allowedBy, visibleManual } from './manualAccess.js';

const canOf = (...keys) => (key) => keys.includes(key);
const chapters = readChapters([
  '---\nid: welcome\ntitle: Welcome\npart: General\n---\nSee [users](#users) and [keys](#keys).\n\n## Open {#open}\n\nFor all.\n\n## Admin only {#admin requires=config:write+users:manage}\n\nSecret steps.\n\n### Deeper\n\nStill secret.\n\n## Back {#back}\n\nFor all again.',
  '---\nid: keys\ntitle: Keys\npart: General\n---\nPress keys.',
  '---\nid: users\ntitle: Users\npart: Administrators\nrequires: users:manage\n---\nCreate accounts.',
]);

describe('the manual an account may read (owner, 2026-12-24: strict)', () => {
  it('any one term is enough; a+b needs both; none is everyone', () => {
    expect(allowedBy([], canOf())).toBe(true);
    expect(allowedBy(['a', 'b'], canOf('b'))).toBe(true);
    expect(allowedBy(['a+b'], canOf('a'))).toBe(false);
    expect(allowedBy(['a+b'], canOf('a', 'b'))).toBe(true);
    expect(allowedBy(['a'], null)).toBe(false);
  });

  it('leaves out chapters, and sections with everything under them, and unlinks hidden chapters', () => {
    const shown = visibleManual(chapters, canOf('users:manage'));
    expect(shown.map((chapter) => chapter.id)).toEqual(['welcome', 'keys', 'users']);
    const reader = visibleManual(chapters, canOf());
    expect(reader.map((chapter) => chapter.id)).toEqual(['welcome', 'keys']);
    const [welcome] = reader;
    expect(welcome.text).toContain('For all again.');
    expect(welcome.text).not.toContain('Secret');
    expect(welcome.text).not.toContain('Still secret');
    expect(welcome.blocks.filter((block) => block.type === 'heading').map((block) => block.id)).toEqual(['open', 'back']);
    const links = welcome.blocks[0].spans;
    expect(links).toContainEqual({ type: 'text', text: 'users' });
    expect(links).toContainEqual({ type: 'link', text: 'keys', href: '#keys' });
  });

  it('shows the section when every part of a + term is held', () => {
    const [welcome] = visibleManual(chapters, canOf('config:write', 'users:manage'));
    expect(welcome.text).toContain('Secret steps.');
    expect(welcome.text).toContain('Still secret.');
  });

  it('nothing permitted (no sign-in): only the open chapters', () => {
    expect(visibleManual(chapters, undefined).map((chapter) => chapter.id)).toEqual(['welcome', 'keys']);
  });

  it('a link to a section the account may not read becomes plain text (2026-12-24)', () => {
    const [chapter] = visibleManual(readChapters([
      '---\nid: c\ntitle: C\n---\nSee [open](#open) and [admin](#admin).\n\n## Open {#open}\n\nA.\n\n## Admin {#admin requires=users:manage}\n\nB.',
    ]), () => false);
    expect(chapter.blocks[0].spans.map((span) => span.type)).toEqual(['text', 'link', 'text', 'text', 'text']);
    expect(chapter.blocks[0].spans[1].href).toBe('#c/open');
  });
});
