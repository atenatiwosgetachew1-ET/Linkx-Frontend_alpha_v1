import React from 'react';

import StrokeIcon from '../../shared/icons/StrokeIcon.jsx';
import { FOOTER_ICONS } from '../lib/footerDocuments.js';
import { useHelpTopics } from '../lib/helpTopics.js';
import { requestHelpTopic } from '../state/helpRequests.js';

// A window's Help button (owner, 2026-12-24), in the floating window's
// header and on the dock bar. It opens Help at the window's chapter, or at
// the chapter and section of the tab the window shows: a window body marks
// its tab with data-help-surface (Settings, Configuration and Libraries
// do). Shown only
// when the account may read that chapter.
// getRoot: the window's element, to read its current tab from.
export default function WindowHelpButton({ windowItem, getRoot, className = '', onPointerDown }) {
  const topicFor = useHelpTopics();
  const base = topicFor && windowItem ? topicFor(`window/${windowItem.type}`) : null;
  if (!base) return null;
  const open = (event) => {
    event.stopPropagation();
    const surface = getRoot?.()?.querySelector?.('[data-help-surface]')?.getAttribute('data-help-surface');
    const topic = (surface && topicFor(surface)) || base;
    // Over the windows: they stay as they are (owner, 2026-12-24).
    requestHelpTopic(topic.chapterId, topic.section, { overWindows: true });
  };
  return (
    <button
      className={`${className} linkx_tooltip_anchor`.trim()}
      type="button"
      data-tooltip="Help for this window"
      aria-label={`Help for ${windowItem.title}`}
      onPointerDown={onPointerDown}
      onClick={open}
    >
      <StrokeIcon d={FOOTER_ICONS.help} />
    </button>
  );
}
