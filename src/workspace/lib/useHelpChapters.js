import { useMemo } from 'react';

import { useCan } from '../../auth/useCan.js';
import { visibleManual } from '../../shared/manual/manualAccess.js';
import { HELP_CHAPTERS } from './helpChapters.js';

// The manual's chapters this account may read (owner, 2026-12-24, strict):
// what Help lists and searches and what Download manual prints.
export function useHelpChapters(chapters = HELP_CHAPTERS) {
  const can = useCan();
  return useMemo(() => visibleManual(chapters, can), [chapters, can]);
}
