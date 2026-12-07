import React from 'react';

import { CommitField } from './GraphAdjustBox.jsx';
import { EVENT_GROUPS, EVENT_TYPES, EVENT_TYPE_ICONS, eventTypeOf } from '../lib/graphAnnotations.js';
import { formatEventDate } from '../lib/graphTimelineChart.js';

// The Event Frame's box (owner, 2026-12-07; production GB:1160 held a
// label, a moment and six event types), opened by a click on the frame:
// its title and its type (one, among many in groups). When it starts and
// ends, whom it involves and its details are in the frame's popup
// (GraphEventPopup.jsx), which "Full Informations" opens, as a double-click
// on the frame does.
// On the graph a frame with a type is drawn as that type's pill; on the
// timeline chart (lib/graphTimelineChart.js) it stands at its moment, with a
// band to its end, through the lines of the entities it involves.
//
// values from annotationBoxValues (kind 'event'); onChange(field, value);
// onMore(): open the popup.

const Section = ({ title, children }) => (
  <div className="graph_event_section" role="group" aria-label={title}>
    <span className="graph_event_section_title">{title}</span>
    {children}
  </div>
);
const Field = ({ label, children }) => (
  <label className="graph_adjust_field">
    <span>{label}</span>
    {children}
  </label>
);

// An event type's small picture, the one its pill carries on the graph.
export const EventTypeIcon = ({ type }) => (
  <svg className="graph_event_icon" viewBox="-7 -7 14 14" aria-hidden="true" focusable="false">
    <path d={EVENT_TYPE_ICONS[type] || EVENT_TYPE_ICONS['']} />
  </svg>
);

export default function GraphEventFields({ values, onChange, onMore }) {
  // One type to an event (owner, 2026-12-07): another event is another
  // frame. A frame made with several shows the one it is drawn as.
  const chosen = eventTypeOf({ eventTypes: values.types })?.value || '';
  // What the popup holds of it, in a few words.
  const details = [values.place, values.source, values.description].filter(Boolean).length + (values.status === 'confirmed' ? 0 : 1);
  const more = [values.datetime ? formatEventDate(new Date(values.datetime).getTime()) : 'No date', values.entities.length ? `${values.entities.length} involved` : '', details ? `${details} filled` : ''].filter(Boolean).join(' · ');
  return (
    <>
      <Section title="What">
        <Field label="Title"><CommitField aria-label="Event frame label" placeholder="What happened" value={values.label} onCommit={(value) => onChange('label', value)} /></Field>
        <div className="graph_event_groups" role="group" aria-label="Event type (one)">
          {EVENT_GROUPS.map((group) => (
            <div key={group.id} className={`graph_event_group is-${group.id}`} role="group" aria-label={group.label}>
              <span className="graph_event_group_name">{group.label}</span>
              <div className="graph_event_types">
                {EVENT_TYPES.filter((type) => type.group === group.id).map((type) => (
                  <label key={type.value} className="graph_event_type">
                    {/* Choosing one lets go of the other; choosing it again lets go of it. */}
                    <input type="checkbox" checked={chosen === type.value} onChange={(event) => onChange('eventTypes', event.target.checked ? [type.value] : [])} />
                    <EventTypeIcon type={type.value} />
                    {type.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <button type="button" className="graph_window_button is-compact graph_event_more" title="When it starts and ends, whom it involves, where, how sure, its source and a description (also: double-click the frame)" onClick={onMore}>
        <svg className="graph_event_more_icon" viewBox="0 0 4 12" aria-hidden="true" focusable="false">
          <circle cx="2" cy="2" r="1.5" />
          <circle cx="2" cy="6" r="1.5" />
          <circle cx="2" cy="10" r="1.5" />
        </svg>
        <span>Full Informations</span>
        <span className="graph_event_more_summary">{more}</span>
      </button>
    </>
  );
}
