import { useEffect, useMemo, useState } from 'react';

import { useCan } from '../../auth/useCan.js';

// Help for the window in front (owner, 2026-12-24): each window's Help
// button opens the chapter that is the home of that window, or of the tab it
// shows (front matter `windows:`), at the tab's section when the chapter
// has one with the tab's id. Only chapters this account may read count
// (manualAccess.js, strict): no chapter, no button.
// The manual is loaded on first use, as Help itself is, so it stays out of
// the first screen's code.
let loading = null;
const loadManual = () => {
  loading ||= Promise.all([import('./helpChapters.js'), import('../../shared/manual/manualAccess.js')])
    .then(([{ HELP_CHAPTERS }, { visibleManual }]) => ({ HELP_CHAPTERS, visibleManual }));
  return loading;
};

const visibleByCan = new WeakMap();

// -> { chapterId, section } for a surface ("window/graph", "settings/users"),
// or null when no chapter the account may read is its home.
export const findHelpTopic = (chapters, surface) => {
  const chapter = chapters.find((item) => item.windows?.includes(surface));
  if (!chapter) return null;
  const [area, tab] = String(surface).split('/');
  const section = area !== 'window' && chapter.blocks.find((block) => block.type === 'heading' && block.id === tab);
  return { chapterId: chapter.id, section: section ? section.id : '' };
};

// -> null while the manual loads, then topicFor(surface).
export function useHelpTopics() {
  const can = useCan();
  const [chapters, setChapters] = useState(() => visibleByCan.get(can) || null);
  useEffect(() => {
    let live = true;
    loadManual().then(({ HELP_CHAPTERS, visibleManual }) => {
      if (!visibleByCan.has(can)) visibleByCan.set(can, visibleManual(HELP_CHAPTERS, can));
      if (live) setChapters(visibleByCan.get(can));
    }).catch(() => { /* No manual: no Help buttons. */ });
    return () => { live = false; };
  }, [can]);
  return useMemo(() => (chapters ? (surface) => findHelpTopic(chapters, surface) : null), [chapters]);
}
