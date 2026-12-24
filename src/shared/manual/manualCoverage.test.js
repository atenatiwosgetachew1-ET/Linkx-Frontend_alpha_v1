import { describe, expect, it } from 'vitest';

import { HELP_CHAPTERS } from '../../workspace/lib/helpChapters.js';
import { readChapters } from '../markdown/markdown.js';
import { MANUAL_KNOWN_GAPS, MANUAL_SURFACES, checkManualCoverage } from './manualCoverage.js';

describe('every window and tab has a home in the manual (2026-12-24)', () => {
  const result = checkManualCoverage(HELP_CHAPTERS);

  it('names every window, Settings, Configuration and right-panel tab in a chapter', () => {
    expect(result.missing.filter((surface) => !MANUAL_KNOWN_GAPS.includes(surface))).toEqual([]);
  });

  it('keeps the known-gaps list honest', () => {
    expect(MANUAL_KNOWN_GAPS.filter((surface) => !result.missing.includes(surface))).toEqual([]);
  });

  it('names only surfaces that exist', () => {
    expect(result.unknown).toEqual([]);
  });

  it('asks only for permissions that exist, and keeps section ids unique', () => {
    expect(result.badRequires).toEqual([]);
    expect(result.duplicateSections).toEqual([]);
  });

  it('finds a new tab with no chapter, a misspelt permission and a repeated section id', () => {
    const chapters = readChapters(['---\nid: x\ntitle: X\nwindows: window/graph, window/nope\nrequires: users:manag\n---\n## A {#a}\n\n## B {#a requires=nope:read}']);
    const found = checkManualCoverage(chapters, { surfaces: ['window/graph', 'settings/new'], permissions: ['users:manage'] });
    expect(found.missing).toEqual(['settings/new']);
    expect(found.unknown).toEqual(['window/nope']);
    expect(found.badRequires).toEqual([{ chapter: 'x', section: '', permission: 'users:manag' }, { chapter: 'x', section: 'a', permission: 'nope:read' }]);
    expect(found.duplicateSections).toEqual([{ chapter: 'x', section: 'a' }]);
  });

  it('reads every surface from the code', () => {
    expect(MANUAL_SURFACES).toContain('window/graph');
    expect(MANUAL_SURFACES).toContain('settings/users');
    expect(MANUAL_SURFACES).toContain('configuration/system');
    expect(MANUAL_SURFACES).toContain('right/assistant');
  });
});
