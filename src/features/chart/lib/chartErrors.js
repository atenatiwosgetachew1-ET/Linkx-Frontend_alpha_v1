// A chart card's error as the analyst reads it (owner, 2026-12-25): the
// measures' own refusals (chartMetrics.js) as they are; a crash of the
// background worker (its bare "Layout worker failed.", or the browser's
// "Uncaught …") in plain words.
export const CHART_FAILED = 'The chart could not be computed.';

export const chartErrorText = (error) => {
  const message = String(error?.message || error || '').trim();
  return !message || message === 'Layout worker failed.' || /^Uncaught\b/.test(message) ? CHART_FAILED : message;
};
