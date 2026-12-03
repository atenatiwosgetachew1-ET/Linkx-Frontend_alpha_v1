// Data files that cannot carry a marking inside them say it in their name
// (owner decision 2026-12-03; quality audit F-013): a banner line in a CSV
// breaks opening it as data, and a graph file or a log has no page to stamp.
// PDFs and pictures carry the marking on the page itself.
export const FILE_MARKING = 'CONFIDENTIAL';

// 'name.csv' -> 'name_CONFIDENTIAL.csv' (once; a name without an extension
// gets it at the end).
export const markedFileName = (name) => {
  const text = String(name || 'export');
  if (text.includes(`_${FILE_MARKING}`)) return text;
  const dot = text.lastIndexOf('.');
  return dot > 0 ? `${text.slice(0, dot)}_${FILE_MARKING}${text.slice(dot)}` : `${text}_${FILE_MARKING}`;
};
