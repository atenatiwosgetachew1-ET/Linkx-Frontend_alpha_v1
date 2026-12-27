import { useContext } from 'react';

import { NoticeHistoryContext } from './notificationContext.js';

const EMPTY = Object.freeze({ entries: [], unseen: 0, seenSeq: 0, markSeen: () => {}, remove: () => {}, clear: () => {} });

// -> { entries, unseen, seenSeq, markSeen, remove, clear }. Outside a
// NotificationProvider: an empty list that does nothing.
export function useNoticeHistory() {
  return useContext(NoticeHistoryContext) || EMPTY;
}
