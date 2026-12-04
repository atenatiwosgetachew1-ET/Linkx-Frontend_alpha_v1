// JSON.parse that keeps whole numbers too long for a JavaScript number (16
// digits and more: account and record ids) as their text, instead of
// rounding them. Uses the reviver's source text where the browser gives it
// (Chrome 114+, Firefox 135+, Node 21+); elsewhere it reads as before.
// Quality audit F-027, 2026-12-03.
const WHOLE = /^-?\d+$/;

export const parseJsonExact = (text) => JSON.parse(text, (key, value, context) => (
  typeof value === 'number' && !Number.isSafeInteger(value) && typeof context?.source === 'string' && WHOLE.test(context.source)
    ? context.source
    : value
));
