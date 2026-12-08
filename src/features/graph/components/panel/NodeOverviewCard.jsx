import React, { useId, useMemo, useSyncExternalStore } from 'react';

import { PanelBlock, PanelNote } from '../../../../workspace/components/right/PanelParts.jsx';
import { THEMES } from '../../../../shared/theme/themeRegistry.js';
import { overviewOf, overviewPlaces } from '../../lib/graphOverview.js';
import OverviewFigure from './OverviewFigure.jsx';

// Info ▸ Overview (owner, 2026-12-08): the last selected entity close up
// (lib/graphOverview.js), drawn here in the graph's colours: the entity in
// the middle, its neighbours round it (the most linked first, ten at most,
// then "+n more"), a line to each with arrows the ways the links run and
// how many when more than one. A neighbour is clicked to select it in the
// Graph window. Each is drawn as the graph draws it (OverviewFigure.jsx: a
// label as words, a note in its box, an event frame as its pill…), labels,
// notes and event frames with their links too; an event frame's involved
// entities hang from it by broken lines. The view is square.
//
// graph: useActiveGraph's (store, snapshot, settings); icon: the card's.

// Square, as wide as the card (its height follows its width).
const VIEW = { width: 300, height: 300, margin: 34 };
// How far a link stops short of the middle and of a neighbour.
const CENTRE_GAP = 34;
const NEIGHBOUR_GAP = 15;

// Light or dark built-in icons, as the canvas draws them; followed when
// the theme changes.
const subscribeTheme = (listener) => {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
};
const themeMode = () => {
  const id = document.documentElement.getAttribute('data-theme');
  return THEMES.find((theme) => theme.id === id)?.colorScheme === 'dark' ? 'dark' : 'light';
};

const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const KIND_WORDS = { area: 'A shape or image', annotation: 'A label, note, event frame or document' };
// "3 links · 2 neighbours", what an event frame involves, how many more; a
// shape, a note… with none says what it is.
const captionOf = (view) => {
  const shown = view.neighbours.length + view.more;
  if (!view.links && !view.ties) return view.centre.kind === 'entity' ? 'No links' : `${KIND_WORDS[view.centre.kind]}, with no links`;
  return [
    view.links ? `${plural(view.links, 'link', 'links')}` : '',
    view.ties ? `involves ${plural(view.ties, 'entity', 'entities')}` : '',
    plural(shown, 'neighbour', 'neighbours') + (view.more ? ` (+${view.more} more not shown)` : ''),
  ].filter(Boolean).join(' · ');
};

export default function NodeOverviewCard({ graph, icon }) {
  const { store, snapshot, settings } = graph;
  const prefix = useId().replace(/:/g, '');
  const mode = useSyncExternalStore(subscribeTheme, themeMode);
  const focusId = snapshot.selection[snapshot.selection.length - 1];
  const view = useMemo(
    () => overviewOf(store, focusId, { labels: settings.labels, iconMode: mode }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, focusId, settings.labels, mode, snapshot.version],
  );
  const places = view ? overviewPlaces(view.neighbours.length, VIEW) : [];
  const cx = VIEW.width / 2;
  const cy = VIEW.height / 2;
  const select = (id) => store.requestUi({ kind: 'select_node', id });

  return (
    <PanelBlock title="Overview" label="Selected node close up" icon={icon} collapsible>
      <div className="right_card_body">
        {view ? (
          <figure className="right_overview" aria-label={`${view.centre.label || 'Selected'}: ${captionOf(view)}`}>
            <svg className="right_overview_view" viewBox={`0 0 ${VIEW.width} ${VIEW.height}`} role="img" aria-hidden="true">
              <defs>
                <marker id={`${prefix}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path className="right_overview_arrow" d="M0 0 8 4 0 8z" />
                </marker>
              </defs>
              {view.neighbours.map((neighbour, index) => {
                const at = places[index];
                // From the rim of one disc to the rim of the other.
                const dx = at.x - cx;
                const dy = at.y - cy;
                const length = Math.hypot(dx, dy) || 1;
                const from = { x: cx + (dx / length) * CENTRE_GAP, y: cy + (dy / length) * CENTRE_GAP };
                const to = { x: at.x - (dx / length) * NEIGHBOUR_GAP, y: at.y - (dy / length) * NEIGHBOUR_GAP };
                const count = neighbour.out + neighbour.in;
                // Only involved (an event frame's tie, not a link): broken.
                const tieOnly = neighbour.tie && !count;
                return (
                  <g key={neighbour.id}>
                    <line
                      className={`right_overview_link${tieOnly ? ' is-tie' : ''}`}
                      x1={from.x} y1={from.y} x2={to.x} y2={to.y}
                      markerEnd={neighbour.out ? `url(#${prefix}-arrow)` : undefined}
                      markerStart={neighbour.in ? `url(#${prefix}-arrow)` : undefined}
                    />
                    {count > 1 ? (
                      <text className="right_overview_count" x={(from.x + to.x) / 2} y={(from.y + to.y) / 2 - 3} textAnchor="middle">{count}</text>
                    ) : null}
                  </g>
                );
              })}
              <OverviewFigure look={view.centre} x={cx} y={cy} clipId={`${prefix}-c`} />
              {view.neighbours.map((neighbour, index) => {
                const at = places[index];
                return (
                  <g key={neighbour.id} className="right_overview_neighbour">
                    <OverviewFigure look={neighbour} x={at.x} y={at.y} small clipId={`${prefix}-n${index}`} />
                  </g>
                );
              })}
            </svg>
            {/* The neighbours as buttons over their places: clicked, or
                reached by Tab, to select one in the Graph window. */}
            {view.neighbours.map((neighbour, index) => {
              const at = places[index];
              const count = neighbour.out + neighbour.in;
              const ways = !count ? 'involved in this event' : `${count} ${count === 1 ? 'link' : 'links'}, ${neighbour.out && neighbour.in ? 'both ways' : neighbour.out ? 'to it' : 'from it'}${neighbour.tie ? ', and involved' : ''}`;
              return (
                <button
                  key={neighbour.id}
                  type="button"
                  className="right_overview_pick"
                  style={{ left: `${(at.x / VIEW.width) * 100}%`, top: `${(at.y / VIEW.height) * 100}%` }}
                  aria-label={`Select ${neighbour.label || 'unnamed'}`}
                  title={`${neighbour.label || 'Unnamed'}: ${ways}. Click to select it.`}
                  onClick={() => select(neighbour.id)}
                />
              );
            })}
            <figcaption className="right_overview_caption">{captionOf(view)}</figcaption>
          </figure>
        ) : (
          <PanelNote>Select an entity to see it close up.</PanelNote>
        )}
      </div>
    </PanelBlock>
  );
}
