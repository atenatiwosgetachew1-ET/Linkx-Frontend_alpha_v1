import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { AuthContext } from '../../auth/authContext.js';

import { SettingsPopup } from '../../features/settings/components/SettingsPage.jsx';
import StrokeIcon from '../../shared/icons/StrokeIcon.jsx';
import MarkdownView from '../../shared/markdown/MarkdownView.jsx';
import { PARTS } from '../../shared/markdown/markdown.js';
import { FOOTER_ICONS } from '../lib/footerDocuments.js';
import { requestWalkthrough } from '../lib/walkthrough.js';
import { downloadManual } from '../lib/manualDownload.js';
import { PARTNERS, partnerLogo } from '../../shared/brand/partners.js';
import { useNotifications } from '../../shared/notifications/useNotifications.js';
import { HELP_CHAPTERS, HELP_PULL, helpImageSrc, helpImageSize } from '../lib/helpChapters.js';

// The in-app Help (owner, 2026-12-01): the manual's own chapters, one source
// for both. Topics by part on the left, with a search; the chosen chapter
// on the right. A link to another chapter opens it here.
// Scrolling on past a topic's end opens the next topic, and past its top the
// one before, which opens at its end (owner, 2026-12-01). One continuous
// scroll: at the edge a bar shows, scrolling on fills it (after a moment's
// cushion, so a fast scroll stops at the edge first), and it drains back
// smoothly when you stop.
// An icon for each part in the topic list (owner, 2026-12-01).
const PART_ICONS = {
  General: ['M3 11l9-7 9 7', 'M5 10v10h14V10', 'M10 20v-6h4v6'],
  Analysts: ['M6 6m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0', 'M18 8m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0', 'M10 18m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0', 'M8.2 7.2l7.4 0.6', 'M7 8.3l2.2 7.4', 'M16.4 10l-4.6 6'],
  Managers: ['M9 8m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0', 'M3 20v-1a6 6 0 0 1 12 0v1', 'M16 5.5a3 3 0 0 1 0 5.5', 'M18 14a5 5 0 0 1 3 4.5V20'],
  Administrators: ['M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z', 'M9 12l2 2 4-4'],
  Appendix: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12h7', 'M9 16h7'],
};
const LINE_PX = 16;
const wheelPixels = (event) => (event.deltaMode === 1 ? event.deltaY * LINE_PX : event.deltaMode === 2 ? event.deltaY * 400 : event.deltaY);

// startSection: a heading in the start chapter to scroll to (Open in Help).
export default function HelpPopup({ onClose, chapters = HELP_CHAPTERS, startId = '', startSection = '' }) {
  const [query, setQuery] = useState('');
  // Download manual: built here for the signed-in user (manualDownload.js).
  const auth = useContext(AuthContext);
  const { notify } = useNotifications();
  const [preparing, setPreparing] = useState(false);
  const download = async () => {
    setPreparing(true);
    try {
      await downloadManual({ who: auth?.user?.display_name || auth?.user?.username || '' });
    } catch {
      notify({ title: 'Manual not downloaded', message: 'The manual could not be prepared. Try again.', level: 'error', source: 'Help' });
    } finally {
      setPreparing(false);
    }
  };
  const [currentId, setCurrentId] = useState(() => (chapters.some((item) => item.id === startId) ? startId : chapters[0]?.id || ''));
  const bodyRef = useRef(null);
  // The topic area appears once the popup is placed: listen from then on.
  const [bodyNode, setBodyNode] = useState(null);
  const placeBody = (node) => { bodyRef.current = node; setBodyNode(node); };
  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return chapters;
    return chapters.filter((item) => words.every((word) => `${item.title} ${item.summary} ${item.text}`.toLowerCase().includes(word)));
  }, [chapters, query]);
  const current = chapters.find((item) => item.id === currentId) || null;
  // Topics in the order the list shows them (the search narrows it).
  const order = shown.some((item) => item.id === currentId) ? shown : chapters;
  const at = order.findIndex((item) => item.id === currentId);
  const previous = at > 0 ? order[at - 1] : null;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  // Where a newly opened topic starts: its top, or its end when reached by
  // scrolling up from the topic after it.
  const landing = useRef('top');
  const open = (id, { at: where = 'top' } = {}) => {
    landing.current = where;
    setCurrentId(id);
  };
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (landing.current === 'end') body.scrollTop = body.scrollHeight;
    else body.scrollTop = 0;
    landing.current = 'top';
    // Keep the chosen topic in sight in the list.
    body.closest('.help_popup')?.querySelector('.help_part button.is-current')?.scrollIntoView?.({ block: 'nearest' });
  }, [currentId]);

  // Opened at a section (the co-analyst's Open in Help): scroll to its heading.
  useEffect(() => {
    if (!bodyNode || !startSection) return;
    const target = [...bodyNode.querySelectorAll('h3, h4, h5')].find((node) => node.textContent.trim() === startSection.trim());
    if (target) bodyNode.scrollTop = Math.max(0, target.offsetTop - bodyNode.offsetTop - 12);
  }, [bodyNode, startSection]);

  // At an edge: { way: 'next' | 'previous', amount 0..1 }; amount 0 says the
  // edge is reached and a second scroll will go on.
  const [pull, setPull] = useState(null);
  const pullRef = useRef({ lastWheelAt: 0, way: null, arrivedAt: 0, swallow: false, distance: 0, drainTimer: 0, drainFrame: 0 });
  const nav = useRef({ next, previous, open });
  nav.current = { next, previous, open };
  useEffect(() => {
    const body = bodyNode;
    if (!body) return undefined;
    const state = pullRef.current;
    const show = (value) => setPull((before) => (before?.way === value?.way && before?.amount === value?.amount ? before : value));
    const edgeOf = (down) => {
      const { next: after, previous: before } = nav.current;
      const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
      const atTop = body.scrollTop <= 2;
      if (down && atEnd && after) return 'next';
      if (!down && atTop && before) return 'previous';
      return null;
    };
    const stopDrain = () => {
      clearTimeout(state.drainTimer);
      cancelAnimationFrame(state.drainFrame);
    };
    // Stopped scrolling: the bar empties back smoothly; the edge stays marked.
    const drain = () => {
      const way = state.way;
      const perMs = HELP_PULL.distance / HELP_PULL.drainMs;
      let last = performance.now();
      const step = (time) => {
        state.distance = Math.max(0, state.distance - (time - last) * perMs);
        last = time;
        if (state.way !== way) return;
        show({ way, amount: state.distance / HELP_PULL.distance });
        if (state.distance > 0) state.drainFrame = requestAnimationFrame(step);
      };
      state.drainFrame = requestAnimationFrame(step);
    };
    const leaveEdge = () => {
      stopDrain();
      state.way = null;
      state.distance = 0;
      show(null);
    };
    const onWheel = (event) => {
      if (event.ctrlKey || !event.deltaY) return;
      const now = Date.now();
      const gap = now - state.lastWheelAt;
      state.lastWheelAt = now;
      // The rest of the scroll that opened a topic does not move the new one.
      if (state.swallow) {
        if (gap <= HELP_PULL.gestureGapMs) { event.preventDefault(); return; }
        state.swallow = false;
      }
      const edge = edgeOf(event.deltaY > 0);
      if (!edge) { if (state.way) leaveEdge(); return; }
      stopDrain();
      event.preventDefault();
      if (state.way !== edge) {
        // The edge is reached: stop here and say what comes next.
        state.way = edge;
        state.arrivedAt = now;
        state.distance = 0;
        show({ way: edge, amount: 0 });
        return;
      }
      // A moment's cushion, so a fast scroll's momentum stops at the edge.
      if (now - state.arrivedAt >= HELP_PULL.arrivalHoldMs) {
        state.distance += Math.min(HELP_PULL.stepCap, Math.abs(wheelPixels(event)));
      }
      if (state.distance >= HELP_PULL.distance) {
        leaveEdge();
        state.swallow = true;
        const { next: after, previous: before, open: go } = nav.current;
        if (edge === 'next') go(after.id); else go(before.id, { at: 'end' });
        return;
      }
      show({ way: edge, amount: state.distance / HELP_PULL.distance });
      state.drainTimer = setTimeout(drain, HELP_PULL.drainDelayMs);
    };
    // Scrolled away by other means (scrollbar, keys): the bar goes.
    const onScroll = () => {
      if (!state.way) return;
      const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
      const atTop = body.scrollTop <= 2;
      if ((state.way === 'next' && !atEnd) || (state.way === 'previous' && !atTop)) leaveEdge();
    };
    // Not passive: the page stays still while the bar fills.
    body.addEventListener('wheel', onWheel, { passive: false });
    body.addEventListener('scroll', onScroll);
    return () => {
      body.removeEventListener('wheel', onWheel);
      body.removeEventListener('scroll', onScroll);
      stopDrain();
    };
  }, [bodyNode]);
  useEffect(() => {
    const state = pullRef.current;
    clearTimeout(state.drainTimer);
    cancelAnimationFrame(state.drainFrame);
    state.way = null;
    state.distance = 0;
    setPull(null);
  }, [currentId]);
  const pullTarget = pull?.way === 'next' ? next : pull?.way === 'previous' ? previous : null;
  const pullHint = pullTarget ? (
    <div className={`help_pull is-${pull.way}`} role="status">
      <span>
        {pull.amount ? (pull.way === 'next' ? 'Keep scrolling for' : 'Keep scrolling up for') : (pull.way === 'next' ? 'End of this topic. Keep scrolling for' : 'Top of this topic. Keep scrolling up for')}
        {' '}<strong>{pullTarget.title}</strong>
      </span>
      <span className="help_pull_track" aria-hidden="true"><span style={{ width: `${Math.round(pull.amount * 100)}%` }} /></span>
    </div>
  ) : null;

  return (
    <SettingsPopup
      wide
      title="Help"
      subtitle={current ? current.title : 'Using Linkx'}
      icon={<StrokeIcon d={FOOTER_ICONS.help} />}
      hint="The same text as the Linkx user manual."
      hostSelector=".workspace_home"
      backdropClassName="footer_document_backdrop"
      onClose={onClose}
      footer={(
        <>
          {/* The guided tour from Help too (owner, 2026-12-02): Help closes,
              then the tour starts with the windows out of its way. */}
          <button type="button" className="graph_customize_button" onClick={onClose}>Close</button>
          <button type="button" className="graph_customize_button" disabled={preparing} onClick={download}>{preparing ? 'Preparing…' : 'Download manual'}</button>
          <button type="button" className="graph_customize_button is-primary" onClick={() => { onClose(); requestWalkthrough(); }}>Take the tour</button>
        </>
      )}
    >
      <div className="help_popup">
        <nav className="help_topics" aria-label="Help topics">
          <input
            type="search"
            className="graph_customize_input"
            aria-label="Search the help"
            placeholder="Search the help"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {chapters.length === 0 ? <p className="help_empty">The help is being written.</p> : null}
          {PARTS.map((part) => {
            const items = shown.filter((item) => item.part === part);
            if (!items.length) return null;
            return (
              <section key={part} className="help_part" aria-label={part}>
                <h5>{PART_ICONS[part] ? <StrokeIcon d={PART_ICONS[part]} className="help_part_icon" /> : null}{part}</h5>
                <ul>
                  {items.map((item) => (
                    <li key={item.id}>
                      <button type="button" aria-current={item.id === currentId ? 'page' : undefined} className={item.id === currentId ? 'is-current' : ''} onClick={() => open(item.id)} title={item.summary || item.title}>
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
          {chapters.length && !shown.length ? <p className="help_empty">Nothing matches “{query.trim()}”.</p> : null}
        </nav>
        {/* The bar sits over space the topic always keeps at its top and foot
            (owner, 2026-12-01): drawn inside the text, it changed the page's
            height, so a fast scroll flickered between "at the end" and not. */}
        <div className="help_chapter_wrap">
        <article ref={placeBody} className="help_chapter" aria-label={current?.title || 'Help'}>
          {current ? (
            <>
              {/* The institutions behind Linkx, above the title (owner, 2026-12-02). */}
              {current.partners ? (
                <div className="help_chapter_partners">
                  {PARTNERS.map((partner) => {
                    const logo = partnerLogo(partner, 'mark');
                    return logo.letters
                      ? <span key={partner.id} className={`help_chapter_partner is-letters is-${partner.id} linkx_tooltip_anchor`} role="img" aria-label={partner.description} data-tooltip={partner.description} data-tooltip-placement="bottom">{logo.letters}</span>
                      : <img key={partner.id} className={`help_chapter_partner is-${partner.id} linkx_tooltip_anchor`} src={logo.src} alt={partner.description} data-tooltip={partner.description} data-tooltip-placement="bottom" />;
                  })}
                </div>
              ) : null}
              <h3>{current.title}</h3>
              {current.summary ? <p className="help_summary">{current.summary}</p> : null}
              <MarkdownView blocks={current.blocks} imageSrc={helpImageSrc} imageSize={helpImageSize} onLink={(id) => (chapters.some((item) => item.id === id) ? open(id) : null)} />
            </>
          ) : <p className="help_empty">Choose a topic.</p>}
        </article>
        {pullHint}
        </div>
      </div>
    </SettingsPopup>
  );
}
