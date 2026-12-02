// Lets any part of the workspace open Help at a topic (the co-analyst's
// "Open in Help", 2026-12-01). The central panel, which shows Help, listens.
const listeners = new Set();

// heading: the section to scroll to in that chapter ('' = its top).
export const requestHelpTopic = (chapterId = '', heading = '') => {
  listeners.forEach((listener) => listener(String(chapterId || ''), String(heading || '')));
};

export const subscribeHelpRequests = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
