// Lets any part of the workspace open Help at a topic (the co-analyst's
// "Open in Help", 2026-12-01; a window's Help button, 2026-12-24). The
// central panel, which shows Help, listens.
const listeners = new Set();

// heading: the section to scroll to in that chapter ('' = its top), by its
// text or id. overWindows: Help shows over the windows, which stay as they
// are (a window's Help button, owner 2026-12-24); otherwise the windows step
// aside first.
export const requestHelpTopic = (chapterId = '', heading = '', { overWindows = false } = {}) => {
  listeners.forEach((listener) => listener(String(chapterId || ''), String(heading || ''), { overWindows: Boolean(overWindows) }));
};

export const subscribeHelpRequests = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
