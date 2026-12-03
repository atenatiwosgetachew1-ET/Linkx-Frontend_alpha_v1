// The manual's chapters (incubation/manual/chapters/*.md), the one source of
// the in-app Help and of the user manual (owner, 2026-12-01). Their images
// are incubation/manual/images/*; a chapter names them as images/<file>.
import { readChapters } from '../../shared/markdown/markdown.js';

const texts = import.meta.glob('../../../manual/chapters/*.md', { query: '?raw', import: 'default', eager: true });
const images = import.meta.glob('../../../manual/images/*.{png,jpg,jpeg,webp}', { query: '?url', import: 'default', eager: true });

export const HELP_CHAPTERS = readChapters(Object.values(texts));

const imageUrls = Object.fromEntries(Object.entries(images).map(([path, url]) => [path.split('/').pop(), url]));
// "images/shortcuts-1.png" -> its URL, '' when the screenshot is not taken yet.
export const helpImageSrc = (src) => imageUrls[String(src || '').split('/').pop()] || '';

// Images taken at double density (sizes.json, written by the shots script):
// [width, height] to show them at, null for the others.
const sizes = Object.values(import.meta.glob('../../../manual/images/sizes.json', { import: 'default', eager: true }))[0] || {};
export const helpImageSize = (src) => {
  const size = sizes[String(src || '').split('/').pop()];
  return Array.isArray(size) && size.length === 2 ? size : null;
};

// Scrolling on to the next Help topic (owner, 2026-12-01): one continuous
// scroll. At a topic's edge the bar shows; scrolling on fills it, and the
// next topic opens when it is full. A fast scroll does not carry over: for a
// moment after the edge is reached the wheel only stops there, and one step
// counts only so much. Stopping drains the bar back, smoothly.
//   arrivalHoldMs  after reaching the edge, the wheel fills nothing for this long
//   distance       how far to scroll on (pixels of wheel movement)
//   stepCap        the most one wheel step counts
//   drainDelayMs   a pause this long starts draining the bar
//   drainMs        how long a full bar takes to drain
//   gestureGapMs   after a topic opens, the rest of that scroll is ignored
//                  until a pause this long
export const HELP_PULL = { arrivalHoldMs: 400, distance: 240, stepCap: 40, drainDelayMs: 220, drainMs: 700, gestureGapMs: 250 };
