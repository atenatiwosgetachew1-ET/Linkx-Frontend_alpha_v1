import React, { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { AuthContext } from '../../auth/authContext.js';

import { SettingsPopup } from '../../features/settings/components/SettingsPage.jsx';
import StrokeIcon from '../../shared/icons/StrokeIcon.jsx';
import MarkdownView from '../../shared/markdown/MarkdownView.jsx';
import { PARTS, parseManualLink } from '../../shared/markdown/markdown.js';
import { FOOTER_ICONS } from '../lib/footerDocuments.js';
import { requestWalkthrough } from '../lib/walkthrough.js';
import { getTourWindow, requestWindowTour } from '../lib/windowTours.js';
import { downloadManual } from '../lib/manualDownload.js';
import { PARTNERS, partnerLogo } from '../../shared/brand/partners.js';
import { useNotifications } from '../../shared/notifications/useNotifications.js';
import { HELP_CHAPTERS, HELP_PULL, helpImageSrc, helpImageSize } from '../lib/helpChapters.js';
import { useHelpChapters } from '../lib/useHelpChapters.js';
import { readHelpView, saveHelpView } from '../lib/helpView.js';

// A pin, for the topics kept at the top of the list, and the chevron that
// opens a topic's sections in the list (owner, 2026-12-24).
const PIN_ICON = ['M12 17v5', 'M9 3h6l-1 6 3 3H7l3-3z'];
const CHEVRON_ICON = 'M9 6l6 6-6 6';
// A topic's sections, for the list: its ## headings.
const sectionsOf = (chapter) => chapter.blocks
  .filter((block) => block.type === 'heading' && block.level === 2)
  .map((block) => ({ id: block.id || '', title: block.spans.map((span) => span.text).join('') }));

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

// startSection: a heading in the start chapter to scroll to (Open in Help),
// by its text or its id. overWindows: opened from a window's Help button, so
// it shows over the windows instead of on the central panel behind them
// (owner, 2026-12-24).
// Only the chapters and sections this account may read (owner, 2026-12-24:
// strict, no "show all"), for the list, the search and the download.
export default function HelpPopup({ onClose, chapters: source = HELP_CHAPTERS, startId = '', startSection = '', overWindows = false }) {
  const chapters = useHelpChapters(source);
  // Opened from a window's Help button: that window's tour, when it has one.
  const [tourWindow] = useState(() => (overWindows ? getTourWindow() : null));
  const [query, setQuery] = useState('');
  // Download manual: built here for the signed-in user (manualDownload.js).
  const auth = useContext(AuthContext);
  const { notify } = useNotifications();
  const [preparing, setPreparing] = useState(false);
  const download = async () => {
    setPreparing(true);
    try {
      await downloadManual({ who: auth?.user?.display_name || auth?.user?.username || '', chapters });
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
  // Pinned topics on top, kept per user in this browser (helpView.js;
  // owner, 2026-12-24), under the account's own key; the old value kept by
  // user name is taken over once (2026-12-26).
  const legacyName = auth?.user?.username || auth?.user?.id || '';
  const [view, setView] = useState(() => readHelpView(legacyName));
  const changeView = (change) => setView((before) => {
    const next = { ...before, ...change };
    saveHelpView(next);
    return next;
  });
  const togglePin = (id) => changeView({ pinned: view.pinned.includes(id) ? view.pinned.filter((item) => item !== id) : [...view.pinned, id] });
  // Topics opened in the list to show their sections (this visit only).
  // Opened at a section (a window's ?, Open in Help): its topic starts open,
  // so the section being read shows in the list (owner, 2026-12-25).
  const [expanded, setExpanded] = useState(() => new Set(startSection && startId ? [startId] : []));
  const toggleExpanded = (id) => setExpanded((before) => {
    const next = new Set(before);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return chapters;
    return chapters.filter((item) => words.every((word) => `${item.title} ${item.summary} ${item.text}`.toLowerCase().includes(word)));
  }, [chapters, query]);
  const pinnedShown = view.pinned.map((id) => shown.find((item) => item.id === id)).filter(Boolean);
  // Each topic's sections, worked out once per manual, not on every render.
  const sectionsById = useMemo(() => new Map(chapters.map((item) => [item.id, sectionsOf(item)])), [chapters]);
  const sectionsRef = useRef(sectionsById);
  sectionsRef.current = sectionsById;
  const current = chapters.find((item) => item.id === currentId) || null;
  // Topics in the order the list shows them (the search narrows it).
  const order = shown.some((item) => item.id === currentId) ? shown : chapters;
  const at = order.findIndex((item) => item.id === currentId);
  const previous = at > 0 ? order[at - 1] : null;
  const next = at >= 0 && at < order.length - 1 ? order[at + 1] : null;
  // Where a newly opened topic starts: its top, or its end when reached by
  // scrolling up from the topic after it.
  const landing = useRef('top');
  // A section to scroll to once its topic shows: { section, seq }.
  const [jump, setJump] = useState(() => (startSection ? { section: startSection, seq: 0 } : null));
  // The section being read in the open topic (id, else heading text): its
  // line in the list is highlighted (owner, 2026-12-24).
  const [activeSection, setActiveSection] = useState(startSection);
  const open = (id, { at: where = 'top', section = '' } = {}) => {
    landing.current = where;
    setCurrentId(id);
    setActiveSection(section);
    if (section) setJump((before) => ({ section, seq: (before?.seq || 0) + 1 }));
  };
  // Follows the reading: the last section heading above the top of the view.
  useEffect(() => {
    const body = bodyNode;
    if (!body) return undefined;
    let frame = 0;
    const track = () => {
      frame = 0;
      const box = body.getBoundingClientRect();
      const top = box.top + 24;
      const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2;
      // The topic's own sections, as the list names them.
      const refs = new Set((sectionsRef.current.get(currentId) || []).map((section) => section.id || section.title));
      const refOf = (node) => node.getAttribute('data-section') || node.textContent.trim();
      let seen = '';
      const inView = new Set();
      body.querySelectorAll('h4').forEach((node) => {
        const ref = refOf(node);
        if (!refs.has(ref)) return;
        const at = node.getBoundingClientRect().top;
        if (at <= top) seen = ref;
        else if (at < box.bottom) inView.add(ref);
      });
      // At the end of a topic, its last sections cannot reach the top: one
      // chosen there stays marked while its heading is in sight.
      setActiveSection((before) => (atEnd && inView.has(before) ? before : seen));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(track); };
    body.addEventListener('scroll', onScroll, { passive: true });
    return () => { body.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [bodyNode, currentId]);
  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    if (landing.current === 'end') body.scrollTop = body.scrollHeight;
    else body.scrollTop = 0;
    landing.current = 'top';
  }, [currentId]);

  // The list follows: the topic being read, else its section being read,
  // is brought into view in the topic list when it is out of sight, without
  // moving anything outside the list (owner, 2026-12-25). Only when the topic
  // or section changes (chosen, or opened from a link): opening or closing a
  // topic's sections with its arrow leaves the list where it is (2026-12-27).
  // A callback ref: the list mounts after the first render (the popup's host).
  const [topicList, setTopicList] = useState(null);
  useEffect(() => {
    const list = topicList;
    if (!list) return undefined;
    const frame = requestAnimationFrame(() => {
      const target = list.querySelector('.help_topic.is-current .is-reading') || list.querySelector('.help_topic.is-current > .help_topic_row');
      if (!target) return;
      // The nearest box that really scrolls (overflow auto or scroll), up to
      // the list itself.
      const scrolls = (el) => /(auto|scroll)/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 1;
      let box = target.parentElement;
      while (box && box !== list && !scrolls(box)) box = box.parentElement;
      if (!box || !scrolls(box)) return;
      const at = target.getBoundingClientRect();
      const view = box.getBoundingClientRect();
      if (at.top >= view.top && at.bottom <= view.bottom) return;
      box.scrollTop += at.top - view.top - (view.height - at.height) / 2;
    });
    return () => cancelAnimationFrame(frame);
    // Not on expanded or chapters: see above.
  }, [topicList, currentId, activeSection]);

  // Opened at a section (Open in Help, a window's Help button, a section in
  // the list): scroll to it, by its id, else by its heading.
  // Measured on screen (not offsetTop, which counts from whichever parent is
  // positioned), and again while pictures above it load and push it down,
  // until the reader scrolls (owner, 2026-12-25: the heading comes to the top).
  useEffect(() => {
    if (!bodyNode || !jump?.section) return undefined;
    const wanted = jump.section.trim();
    const find = () => [...bodyNode.querySelectorAll('[data-section]')].find((node) => node.getAttribute('data-section') === wanted)
      || [...bodyNode.querySelectorAll('h2, h3, h4, h5')].find((node) => node.textContent.trim() === wanted);
    let placed = -1;
    const place = () => {
      const target = find();
      if (!target) return;
      const top = Math.max(0, bodyNode.scrollTop + target.getBoundingClientRect().top - bodyNode.getBoundingClientRect().top - 12);
      placed = top;
      bodyNode.scrollTop = top;
    };
    place();
    const frame = requestAnimationFrame(place);
    const images = [...bodyNode.querySelectorAll('img')].filter((img) => !img.complete);
    // The reader moved away: stop following the pictures.
    const left = () => placed >= 0 && Math.abs(bodyNode.scrollTop - placed) > 4;
    const onLoad = () => { if (!left()) place(); };
    images.forEach((img) => img.addEventListener('load', onLoad));
    return () => {
      cancelAnimationFrame(frame);
      images.forEach((img) => img.removeEventListener('load', onLoad));
    };
  }, [bodyNode, jump, currentId]);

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
  // One topic in the list: its title, its pin, and at the right end the
  // chevron that shows its sections under it (owner, 2026-12-24).
  const topicRow = (item, place = '') => {
    const pinned = view.pinned.includes(item.id);
    const sections = sectionsById.get(item.id) || [];
    const key = `${place}${item.id}`;
    const isOpen = expanded.has(key);
    const isCurrent = item.id === currentId;
    // The chosen topic's row (with its pin and arrow) is highlighted, and of
    // its sections only the one being read, without the accent border
    // (owner, 2026-12-24).
    return (
      <li key={item.id} className={`help_topic${isCurrent ? ' is-current' : ''}`}>
        <div className="help_topic_row">
          <button type="button" aria-current={isCurrent ? 'page' : undefined} onClick={() => open(item.id)} title={item.summary || item.title}>
            {item.title}
          </button>
          <button type="button" className={`help_pin${pinned ? ' is-pinned' : ''}`} aria-pressed={pinned} aria-label={`${pinned ? 'Unpin' : 'Pin'} ${item.title}`} title={pinned ? 'Unpin this topic' : 'Pin this topic to the top'} onClick={() => togglePin(item.id)}>
            <StrokeIcon d={PIN_ICON} />
          </button>
          {sections.length ? (
            <button type="button" className="help_expand" aria-expanded={isOpen} aria-label={`${isOpen ? 'Hide' : 'Show'} the sections of ${item.title}`} title={isOpen ? 'Hide its sections' : 'Show its sections'} onClick={() => toggleExpanded(key)}>
              <StrokeIcon d={CHEVRON_ICON} />
            </button>
          ) : null}
        </div>
        {isOpen ? (
          <ul className="help_sections" aria-label={`Sections of ${item.title}`}>
            {sections.map((section) => {
              const ref = section.id || section.title;
              const reading = isCurrent && ref === activeSection;
              return (
              <li key={ref}>
                <button type="button" className={reading ? 'is-reading' : undefined} aria-current={reading ? 'location' : undefined} onClick={() => open(item.id, { section: ref })}>{section.title}</button>
              </li>
              );
            })}
          </ul>
        ) : null}
      </li>
    );
  };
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
      hostSelector={overWindows ? '.workspace_canvas' : '.workspace_home'}
      backdropClassName={overWindows ? 'footer_document_backdrop is-over-windows' : 'footer_document_backdrop'}
      onClose={onClose}
      footer={(
        <>
          {/* The guided tour from Help too (owner, 2026-12-02): Help closes,
              then the tour starts with the windows out of its way. */}
          <button type="button" className="graph_customize_button" onClick={onClose}>Close</button>
          <button type="button" className="graph_customize_button" disabled={preparing} onClick={download}>{preparing ? 'Preparing…' : 'Download manual'}</button>
          {tourWindow ? <button type="button" className="graph_customize_button" onClick={() => { onClose(); requestWindowTour(); }}>Tour this window</button> : null}
          <button type="button" className="graph_customize_button is-primary" onClick={() => { onClose(); requestWalkthrough(); }}>Take the tour</button>
        </>
      )}
    >
      <div className="help_popup">
        <nav className="help_topics" aria-label="Help topics" ref={setTopicList}>
          <input
            type="search"
            className="graph_customize_input"
            aria-label="Search the help"
            placeholder="Search the help"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {chapters.length === 0 ? <p className="help_empty">The help is being written.</p> : null}
          {pinnedShown.length ? (
            <section className="help_part is-pinned" aria-label="Pinned">
              <h5><StrokeIcon d={PIN_ICON} className="help_part_icon" />Pinned</h5>
              <ul>{pinnedShown.map((item) => topicRow(item, 'pinned:'))}</ul>
            </section>
          ) : null}
          {PARTS.map((name) => {
            const items = shown.filter((item) => item.part === name);
            if (!items.length) return null;
            return (
              <section key={name} className="help_part" aria-label={name}>
                <h5>{PART_ICONS[name] ? <StrokeIcon d={PART_ICONS[name]} className="help_part_icon" /> : null}{name}</h5>
                <ul>{items.map((item) => topicRow(item))}</ul>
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
              <MarkdownView blocks={current.blocks} imageSrc={helpImageSrc} imageSize={helpImageSize} onLink={(href) => {
                const { chapter, section } = parseManualLink(href);
                if (chapters.some((item) => item.id === chapter)) open(chapter, { section });
              }} />
            </>
          ) : <p className="help_empty">Choose a topic.</p>}
        </article>
        {pullHint}
        </div>
      </div>
    </SettingsPopup>
  );
}
