// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  PRESENTATION_BOARDS_INDEX_KEY, PRESENTATION_BOARDS_MAX, readPresentationBoard, savePresentationBoard,
} from './presentationBoards.js';
import { gridSizeLabel } from './presentationPanes.js';

const draft = (name) => ({ id: 'board-1', name, preset: 0, tracks: {}, slots: [], windows: [] });
const boardKeys = () => Object.keys(localStorage).filter((key) => key.startsWith('linkx.presentation.v1.'));

describe('presentation boards in this browser (2026-12-26)', () => {
  afterEach(() => { vi.useRealTimers(); localStorage.clear(); });

  it('keeps one board per account and domain, the newest few only', () => {
    vi.useFakeTimers();
    localStorage.setItem('linkx.other.v1|1|someone', 'kept');
    for (let index = 0; index < PRESENTATION_BOARDS_MAX + 3; index += 1) {
      vi.setSystemTime(1000 + index);
      expect(savePresentationBoard(`1|user${index}`, 'bank', draft(`Board ${index}`))).toMatchObject({ name: `Board ${index}` });
    }
    expect(boardKeys()).toHaveLength(PRESENTATION_BOARDS_MAX);
    expect(readPresentationBoard('1|user0', 'bank')).toBeNull(); // oldest went
    expect(readPresentationBoard(`1|user${PRESENTATION_BOARDS_MAX + 2}`, 'bank')).toMatchObject({ name: `Board ${PRESENTATION_BOARDS_MAX + 2}` });
    expect(Object.keys(JSON.parse(localStorage.getItem(PRESENTATION_BOARDS_INDEX_KEY)))).toHaveLength(PRESENTATION_BOARDS_MAX);
    expect(localStorage.getItem('linkx.other.v1|1|someone')).toBe('kept'); // nothing else is touched
  });

  it('a board opened again counts as recent; boards from before the index go first', () => {
    vi.useFakeTimers();
    localStorage.setItem('linkx.presentation.v1.1%7Cold.bank', JSON.stringify(draft('Old')));
    vi.setSystemTime(1000);
    savePresentationBoard('1|first', 'bank', draft('First'));
    for (let index = 0; index < PRESENTATION_BOARDS_MAX - 2; index += 1) {
      vi.setSystemTime(2000 + index);
      savePresentationBoard(`1|user${index}`, 'bank', draft(`Board ${index}`));
    }
    vi.setSystemTime(5000);
    expect(readPresentationBoard('1|first', 'bank')).toMatchObject({ name: 'First' });
    vi.setSystemTime(6000);
    savePresentationBoard('1|late', 'bank', draft('Late')); // one over the cap
    expect(boardKeys()).toHaveLength(PRESENTATION_BOARDS_MAX);
    expect(localStorage.getItem('linkx.presentation.v1.1%7Cold.bank')).toBeNull();
    expect(readPresentationBoard('1|first', 'bank')).toMatchObject({ name: 'First' });
  });
});

describe('grid size label', () => {
  it('is singular for one', () => {
    expect(gridSizeLabel(2, 1)).toBe('2 columns × 1 row');
    expect(gridSizeLabel(3, 3)).toBe('3 columns × 3 rows');
    expect(gridSizeLabel(1, 2)).toBe('1 column × 2 rows');
  });
});
