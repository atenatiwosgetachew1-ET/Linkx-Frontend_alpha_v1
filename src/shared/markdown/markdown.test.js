import { describe, expect, it } from 'vitest';

import { parseManualLink, blocksToHtml, parseBlocks, parseInline, readChapters, readFrontMatter } from './markdown.js';

describe('the manual’s Markdown (2026-12-01)', () => {
  it('reads a chapter’s front matter', () => {
    const { meta, body } = readFrontMatter('---\nid: shortcuts\ntitle: Keyboard shortcuts\npart: General\norder: 3\n---\n\nText');
    expect(meta).toEqual({ id: 'shortcuts', title: 'Keyboard shortcuts', part: 'General', order: 3 });
    expect(body.trim()).toBe('Text');
  });

  it('reads inline bold, italic, code, keys and links', () => {
    expect(parseInline('Press [[Ctrl+`]] then **Close all**, *maybe* `code` and [Help](#help).')).toEqual([
      { type: 'text', text: 'Press ' }, { type: 'key', text: 'Ctrl+`' }, { type: 'text', text: ' then ' },
      { type: 'bold', text: 'Close all' }, { type: 'text', text: ', ' }, { type: 'italic', text: 'maybe' },
      { type: 'text', text: ' ' }, { type: 'code', text: 'code' }, { type: 'text', text: ' and ' },
      { type: 'link', text: 'Help', href: '#help' }, { type: 'text', text: '.' },
    ]);
  });

  it('reads headings, paragraphs, lists, notes, tables and images', () => {
    const blocks = parseBlocks('## Title\n\nOne\nline.\n\n- a\n- b\n\n1. first\n\n> **Warning:** careful\n\n| K | V |\n| --- | --- |\n| [[`]] | next |\n\n![Alt](images/x.png "Caption")');
    expect(blocks.map((block) => block.type)).toEqual(['heading', 'paragraph', 'list', 'list', 'note', 'table', 'image']);
    expect(blocks[1].spans[0].text).toBe('One line.');
    expect(blocks[3].ordered).toBe(true);
    expect(blocks[4]).toMatchObject({ kind: 'warning' });
    expect(blocks[5].rows[0][0]).toEqual([{ type: 'key', text: '`' }]);
    expect(blocks[6]).toEqual({ type: 'image', alt: 'Alt', src: 'images/x.png', caption: 'Caption' });
  });

  it('reads heading anchors, section permissions and the windows and requires lists (2026-12-24)', () => {
    const [chapter] = readChapters(['---\nid: users\ntitle: Users\nwindows: settings/users, window/settings\nrequires: users:manage\n---\n## Create a user {#create requires=users:manage,config:write}\n\n## Plain']);
    expect(chapter.windows).toEqual(['settings/users', 'window/settings']);
    expect(chapter.requires).toEqual(['users:manage']);
    const [create, plain] = chapter.blocks;
    expect(create).toMatchObject({ id: 'create', requires: ['users:manage', 'config:write'] });
    expect(create.spans).toEqual([{ type: 'text', text: 'Create a user' }]);
    expect(plain.id).toBeUndefined();
    expect(blocksToHtml([create])).toBe('<h3 data-section="create">Create a user</h3>');
  });

  it('orders chapters by part, then order, and escapes HTML', () => {
    const chapters = readChapters([
      '---\nid: users\ntitle: Users\npart: Administrators\norder: 1\n---\nx',
      '---\nid: welcome\ntitle: Welcome\npart: General\norder: 1\n---\nx',
      '---\ntitle: No id\n---\nx',
    ]);
    expect(chapters.map((chapter) => chapter.id)).toEqual(['welcome', 'users']);
    const html = blocksToHtml(parseBlocks('<script>alert(1)</script> **b**\n\n![Shot](images/missing.png)'), { imageSrc: () => '' });
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('<script>');
    expect(html).toContain('Image to place');
    expect(html).toContain('images/missing.png');
  });
});

describe('links inside the manual (2026-12-24)', () => {
  const [one, two] = readChapters([
    '---\nid: one\ntitle: One\norder: 1\n---\nSee [two](#two), [its part](#two/b), [below](#a) and [nowhere](#zz).\n\n## A {#a}\n\nText.',
    '---\nid: two\ntitle: Two\norder: 2\n---\nSee [one](#one).\n\n## B {#b}\n\nText.',
  ]);
  it('writes each link in full: a chapter, a chapter and section, or a section of the same chapter', () => {
    const links = one.blocks[0].spans.filter((span) => span.type === 'link');
    expect(links.map((span) => span.href)).toEqual(['#two', '#two/b', '#one/a', '#zz']);
    expect(links.map((span) => Boolean(span.broken))).toEqual([false, false, false, true]);
    expect(two.blocks[0].spans.find((span) => span.type === 'link').href).toBe('#one');
    expect(parseManualLink('#two/b')).toEqual({ chapter: 'two', section: 'b' });
    expect(parseManualLink('two')).toEqual({ chapter: 'two', section: '' });
  });
  it('the web manual anchors sections as chapter--section', () => {
    expect(blocksToHtml(one.blocks, { chapterId: 'one' })).toContain('href="#one--a"');
    expect(blocksToHtml(one.blocks, { chapterId: 'one' })).toContain('<h3 id="one--a" data-section="a">A</h3>');
  });
});
