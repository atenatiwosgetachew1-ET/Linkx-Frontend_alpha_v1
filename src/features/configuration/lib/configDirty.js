// Unsaved Configuration changes, by part: 'window' is the window's own draft
// (System, Connections, Tools, Rules); 'domains:<section>' are the Domains
// tab's unsaved parts. Read by the leave question, Sign out, the window's
// close question, Reload and the footer. Holds flags only, never values.
// Cleared on sign-out with the drafts.

const dirty = new Set();
const listeners = new Set();

const notify = () => {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // a listener's failure must not stop the others
    }
  });
};

export const setConfigDirty = (key, value) => {
  if (!key) return;
  const name = String(key);
  const had = dirty.has(name);
  if (value) dirty.add(name);
  else dirty.delete(name);
  if (had !== dirty.has(name)) notify();
};

// No argument: any part. With a prefix ('domains:'): any part under it.
export const isConfigDirty = (prefix) => {
  if (!prefix) return dirty.size > 0;
  return [...dirty].some((key) => key === prefix || key.startsWith(prefix));
};

export const subscribeConfigDirty = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const resetConfigDirty = () => {
  if (!dirty.size) return;
  dirty.clear();
  notify();
};
