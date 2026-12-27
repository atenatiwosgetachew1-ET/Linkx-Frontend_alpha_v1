import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { requestHelpTopic } from '../state/helpRequests.js';
import { endWalkthrough, stepWalkthrough, useWalkthrough } from '../lib/walkthrough.js';
import { useWorkspaceLockState } from '../../shared/session/workspaceLock.js';

// The guided tour's spotlight and card (lib/walkthrough.js). The page is
// dimmed except the part a step is about; the card sits beside it, where
// there is room. Arrow keys or Enter move on, Esc leaves; Learn more opens
// Help at that section and ends the tour.
const CARD_WIDTH = 320;
const GAP = 14;
const PAD = 6;

// Where the card goes: beside the part, where it fits; in the middle when
// there is no part.
const placeCard = (rect, card, view) => {
  if (!rect) return { left: (view.w - card.w) / 2, top: (view.h - card.h) / 2 };
  const clamp = (value, max) => Math.max(GAP, Math.min(value, max - GAP));
  const options = [
    { side: 'right', fits: rect.right + GAP + card.w <= view.w - GAP, left: rect.right + GAP, top: clamp(rect.top, view.h - card.h) },
    { side: 'below', fits: rect.bottom + GAP + card.h <= view.h - GAP, left: clamp(rect.left, view.w - card.w), top: rect.bottom + GAP },
    { side: 'above', fits: rect.top - GAP - card.h >= GAP, left: clamp(rect.left, view.w - card.w), top: rect.top - GAP - card.h },
    { side: 'left', fits: rect.left - GAP - card.w >= GAP, left: rect.left - GAP - card.w, top: clamp(rect.top, view.h - card.h) },
  ];
  const chosen = options.find((option) => option.fits) || { left: clamp(view.w - card.w - GAP, view.w - card.w), top: clamp(view.h - card.h - GAP, view.h - card.h) };
  return { left: chosen.left, top: chosen.top };
};

export default function Walkthrough() {
  const tour = useWalkthrough();
  // Held while the lock screen is up (owner, 2026-12-26): not shown and its
  // keys do nothing; it goes on at the same step after the unlock.
  const { locked } = useWorkspaceLockState();
  const step = tour && !locked ? tour.steps[tour.index] : null;
  const cardRef = useRef(null);
  const [rect, setRect] = useState(null);
  const [place, setPlace] = useState({ left: -9999, top: -9999 });

  // Measure the part (and keep measuring while the page moves under it).
  useLayoutEffect(() => {
    if (!step) return undefined;
    const target = step.target ? step.target() : null;
    target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    const measure = () => {
      const box = target && target.isConnected ? target.getBoundingClientRect() : null;
      const next = box && box.width && box.height
        ? { left: box.left - PAD, top: box.top - PAD, width: box.width + PAD * 2, height: box.height + PAD * 2, right: box.right + PAD, bottom: box.bottom + PAD }
        : null;
      setRect(next);
      const card = cardRef.current;
      const size = { w: card?.offsetWidth || CARD_WIDTH, h: card?.offsetHeight || 180 };
      setPlace(placeCard(next, size, { w: window.innerWidth, h: window.innerHeight }));
    };
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);
    const settle = window.setTimeout(measure, 250);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
      window.clearTimeout(settle);
    };
  }, [step]);

  // The card takes the focus, so the keys reach it.
  useEffect(() => {
    if (step) cardRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (!step) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') { event.preventDefault(); endWalkthrough(); }
      else if (event.key === 'ArrowRight' || (event.key === 'Enter' && event.target === cardRef.current)) { event.preventDefault(); stepWalkthrough(1); }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); stepWalkthrough(-1); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [step]);

  if (!step || typeof document === 'undefined') return null;
  const first = tour.index === 0;
  const last = tour.index === tour.steps.length - 1;
  const learnMore = () => {
    const [chapter, heading] = step.help || [];
    endWalkthrough();
    if (chapter) requestHelpTopic(chapter, heading, { overWindows: Boolean(step.overWindows) });
  };

  return createPortal(
    <div className="walkthrough" role="presentation">
      {/* Catches clicks, so the tour is not lost under them. */}
      <div className={`walkthrough_veil${rect ? '' : ' is-dim'}`} aria-hidden="true" />
      {rect ? <div className="walkthrough_spot" style={{ left: rect.left, top: rect.top, width: rect.width, height: rect.height }} aria-hidden="true" /> : null}
      <section
        ref={cardRef}
        className="walkthrough_card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="walkthrough-title"
        aria-describedby="walkthrough-body"
        tabIndex={-1}
        style={{ left: place.left, top: place.top, width: CARD_WIDTH }}
      >
        <header className="walkthrough_head">
          <span className="walkthrough_count">{tour.index + 1} of {tour.steps.length}</span>
          <button type="button" className="walkthrough_skip" onClick={endWalkthrough}>{last ? 'Close' : 'Skip tour'}</button>
        </header>
        <h4 id="walkthrough-title">{step.title}</h4>
        <p id="walkthrough-body">{step.body}</p>
        <div className="walkthrough_progress" aria-hidden="true">
          {tour.steps.map((item, index) => <span key={item.id} className={index === tour.index ? 'is-on' : index < tour.index ? 'is-done' : ''} />)}
        </div>
        <footer className="walkthrough_actions">
          {step.help?.[0] ? <button type="button" className="walkthrough_link" onClick={learnMore}>Learn more</button> : <span />}
          <span className="walkthrough_nav">
            {first ? null : <button type="button" className="walkthrough_button" onClick={() => stepWalkthrough(-1)}>Back</button>}
            <button type="button" className="walkthrough_button is-primary" onClick={() => stepWalkthrough(1)}>{last ? 'Finish' : first ? 'Start' : 'Next'}</button>
          </span>
        </footer>
      </section>
    </div>,
    document.body,
  );
}
