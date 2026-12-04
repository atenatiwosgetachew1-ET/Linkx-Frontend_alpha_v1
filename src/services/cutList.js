// A list the Service cut at its page size says so (quality audit F-014,
// 2026-12-03): "the latest 50 of 312", never a silent 50.
// loaded: rows received; total: the Service's own count (null: not known).
export const isCutList = ({ loaded, total } = {}) => Number.isInteger(total) && Number.isInteger(loaded) && total > loaded;
export const cutListNote = ({ loaded, total } = {}, noun = 'items') => (isCutList({ loaded, total })
  ? `Showing the latest ${loaded.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} ${noun}.`
  : '');
// For a figure counted from such a list (the dashboard's cards).
export const cutCountNote = ({ loaded, total } = {}, noun = 'items') => (isCutList({ loaded, total })
  ? `Counted from the latest ${loaded.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} ${noun}.`
  : '');
