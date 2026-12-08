import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { EVENT_STATUSES, eventDurationText, eventTypeOf, fromDateTimeLocalValue } from '../lib/graphAnnotations.js';
import { formatEventDate } from '../lib/graphTimelineChart.js';
import { EventTypeIcon } from './GraphEventBox.jsx';
import { Field, Section } from './GraphCustomizeBox.jsx';
import { LiveColor, Swatches } from './GraphAdjustBox.jsx';

// The Event Frame's own popup (owner, 2026-12-07), in the Customize popup's
// look, as shapes and images have theirs: what an event holds beyond what
// its click box changes (title and type; GraphEventBox.jsx).
// Along the top the frame as it is drawn and what is known of it at a
// glance; under it when it starts and ends; where and from where beside how
// sure; its own colour beside what is attached to it (a link, a file);
// whom it involves; the description. Whom it involves is clicked on
// the graph itself ("Pick on the graph": the popup steps aside and comes
// back with them), found by name, or written as the analyst knows them
// (someone who is not an entity of the graph). Nothing changes on
// the graph until Apply,
// which applies only what was changed, as one undo step.
//
// values: annotationBoxValues (kind 'event'); entities: [{ id, label }] the
// graph's entities, to choose from; startDraft: the fields as they were
// when the popup stepped aside; onPick(draft): step aside to pick on the
// graph; onOpen(): open what is attached now; onSubmit(changes) with the changed of
// eventDateTime, eventEndDateTime, eventColour, attachment*, eventEntities, eventPlace, eventStatus, eventSource, eventDescription;
// onCancel(). Enter in a one-line field applies, Escape or a click outside
// cancels.

const MATCHES = 8; // entities offered for what is typed, at most
const same = (a, b) => a.length === b.length && a.every((value, index) => value === b[index]);

// A moment as a day and a time of day, each in a field of its own (one
// field for both is too wide to sit beside another). value / onChange: a
// "YYYY-MM-DDTHH:MM" text, '' for none. A day with no time yet is its
// midnight; with the day emptied there is no moment.
function Moment({ name, label, value, min, onChange }) {
  const day = value.slice(0, 10);
  const time = value.slice(11, 16);
  return (
    <div className="graph_event_moment" role="group" aria-label={label}>
      <span className="graph_customize_field_label">{label}</span>
      <div className="graph_event_moment_fields">
        <input type="date" className="graph_customize_input" aria-label={`${name} date`} value={day} min={min || undefined} onChange={(event) => onChange(event.target.value ? `${event.target.value}T${time || '00:00'}` : '')} />
        <input type="time" className="graph_customize_input" aria-label={`${name} time`} value={time} disabled={!day} onChange={(event) => onChange(`${day}T${event.target.value || '00:00'}`)} />
      </div>
    </div>
  );
}

export default function GraphEventPopup({ values, entities = [], startDraft = null, onPick, onOpen, onSubmit, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  const initial = { datetime: values.datetime, endDatetime: values.endDatetime, entities: values.entities, place: values.place, status: values.status, source: values.source, description: values.description, colour: values.colour, link: values.link, file: null, cleared: false };
  const [draft, setDraft] = useState(startDraft || initial);
  const set = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const [query, setQuery] = useState('');
  useLayoutEffect(() => {
    ref.current?.querySelector('.graph_customize_body input')?.focus();
  }, []);
  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const submit = (event) => {
    event?.preventDefault();
    const changes = {};
    if (draft.datetime !== initial.datetime) changes.eventDateTime = fromDateTimeLocalValue(draft.datetime);
    if (draft.endDatetime !== initial.endDatetime) changes.eventEndDateTime = fromDateTimeLocalValue(draft.endDatetime);
    if (!same(draft.entities, initial.entities)) changes.eventEntities = draft.entities;
    if (draft.place.trim() !== initial.place) changes.eventPlace = draft.place.trim();
    if (draft.status !== initial.status) changes.eventStatus = draft.status;
    if (draft.source.trim() !== initial.source) changes.eventSource = draft.source.trim();
    if (draft.description.trim() !== initial.description) changes.eventDescription = draft.description.trim();
    if (draft.colour !== initial.colour) changes.eventColour = draft.colour;
    // What is attached: taken away, then a link and / or a file given anew.
    if (draft.cleared) Object.assign(changes, { attachmentLink: '', attachmentName: '', attachmentDataUrl: '', attachmentMime: '' });
    const link = draft.link.trim();
    if (link !== (draft.cleared ? '' : initial.link)) {
      changes.attachmentLink = link;
      if (link && !draft.file && (draft.cleared || !values.attachmentName)) changes.attachmentName = link.split('/').pop() || link;
    }
    if (draft.file) Object.assign(changes, { attachmentDataUrl: draft.file.dataUrl, attachmentName: draft.file.name, attachmentMime: draft.file.mime });
    onSubmit(changes);
  };

  const type = eventTypeOf({ eventTypes: values.types });
  const nameOf = new Map(entities.map((entity) => [String(entity.id), entity.label]));
  const picked = new Set(draft.entities);
  const wanted = query.trim().toLowerCase();
  const matches = wanted
    ? entities.filter((entity) => !picked.has(String(entity.id)) && `${entity.label} ${entity.id}`.toLowerCase().includes(wanted)).slice(0, MATCHES)
    : [];
  const add = (id) => {
    set('entities', [...draft.entities, String(id)]);
    setQuery('');
  };
  const duration = eventDurationText(draft.datetime, draft.endDatetime);
  const endsFirst = Boolean(draft.datetime && draft.endDatetime && draft.endDatetime < draft.datetime);
  const status = EVENT_STATUSES.find((entry) => entry.value === draft.status);
  const pickFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') set('file', { dataUrl: reader.result, name: file.name || 'attachment', mime: file.type || '' });
    };
    reader.readAsDataURL(file);
  };
  // What is attached as it will be after Apply.
  const savedFile = !draft.cleared && values.hasFile;
  const fileName = draft.file ? draft.file.name : savedFile ? values.attachmentName : '';
  const attached = Boolean(fileName || draft.link.trim());
  // What is known of it, beside the preview: only what is filled in.
  const facts = [
    ['Type', type ? type.label : 'None'],
    ['Starts', draft.datetime ? formatEventDate(new Date(draft.datetime).getTime()) : 'No date'],
    ...(duration ? [['Lasts', duration]] : []),
    ...(draft.entities.length ? [['Involves', String(draft.entities.length)]] : []),
    ...(draft.place.trim() ? [['Place', draft.place.trim()]] : []),
    ['How sure', status?.label || ''],
    ...(draft.source.trim() ? [['Source', draft.source.trim()]] : []),
    ...(attached ? [['Attached', fileName || draft.link.trim()]] : []),
  ];

  // The draft as it would be applied (what "Pick on the graph" hands over
  // and gets back).
  const typed = query.trim();
  const addTyped = () => {
    if (!typed) return;
    // The entity of that name, else the name as written (someone or
    // something that is not on the graph).
    const known = matches[0] || entities.find((entity) => entity.label.toLowerCase() === wanted);
    const value = known ? String(known.id) : typed;
    if (!picked.has(value)) set('entities', [...draft.entities, value]);
    setQuery('');
  };

  return (
    <div className="graph_customize_backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section ref={ref} className="graph_customize is-event" role="dialog" aria-modal="true" aria-labelledby={titleId} onContextMenu={(event) => event.preventDefault()}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={titleId}>Event Frame</strong>
            <span>Full informations</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title="Close (Esc)" onClick={onCancel}>×</button>
        </header>
        <form className="graph_customize_body" onSubmit={submit}>
          {/* At a glance: the frame as it is drawn, and what is known of it. */}
          <div className="graph_event_hero">
            <div className="graph_event_stage" role="img" aria-label="Preview">
              <span className={`graph_event_pill${type ? ` graph_event_group is-${type.group}` : ' is-plain'}${draft.status === 'confirmed' ? '' : ' is-unsure'}`} style={type && draft.colour ? { background: draft.colour } : undefined}>
                {type ? <EventTypeIcon type={type.value} /> : null}
                <span>{values.label || 'Event'}</span>
              </span>
            </div>
            <dl className="graph_event_facts">
              {facts.map(([name, value]) => (
                <div key={name} className="graph_event_fact">
                  <dt>{name}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* When, across the popup: a day and a time for its start, then for
              its end, and how long that is. */}
          <Section title="When">
            <div className="graph_event_span">
              <Moment name="Start" label="Starts" value={draft.datetime} onChange={(value) => set('datetime', value)} />
              <span className="graph_event_span_to" aria-hidden="true">→</span>
              <Moment name="End" label="Ends (optional)" value={draft.endDatetime} min={draft.datetime.slice(0, 10)} onChange={(value) => set('endDatetime', value)} />
              <span className={`graph_event_lasts${duration ? ' is-set' : ''}`} role="status">{duration ? `Lasts ${duration}` : endsFirst ? '' : 'A moment'}</span>
            </div>
            {endsFirst ? <p className="graph_customize_hint graph_event_note is-warning" role="alert">It ends before it starts: the end is left out until that is put right.</p> : null}
            {!draft.datetime ? <p className="graph_customize_hint">With a start, the frame takes its place on the timeline chart.</p> : null}
          </Section>

          {/* Side by side: where and from where; how sure. */}
          <div className="graph_event_grid">
            <Section title="Where and from where">
              <Field label="Place">
                <input type="text" className="graph_customize_input" aria-label="Place" placeholder="Where it happened" maxLength={200} value={draft.place} onChange={(event) => set('place', event.target.value)} />
              </Field>
              <Field label="Source or reference">
                <input type="text" className="graph_customize_input" aria-label="Source or reference" placeholder="Document, case, informant" maxLength={200} value={draft.source} onChange={(event) => set('source', event.target.value)} />
              </Field>
            </Section>
            <Section title="How sure">
              <div className="graph_customize_segments" role="radiogroup" aria-label="How sure">
                {EVENT_STATUSES.map((entry) => (
                  <button key={entry.value} type="button" role="radio" aria-checked={draft.status === entry.value} className={`graph_customize_segment${draft.status === entry.value ? ' is-current' : ''}`} onClick={() => set('status', entry.value)}>{entry.label}</button>
                ))}
              </div>
              <p className="graph_customize_hint">{draft.status === 'confirmed' ? 'Drawn with a firm marker on the timeline.' : 'Drawn with a broken marker on the timeline, and said on its flag.'}</p>
            </Section>
          </div>

          {/* Side by side: its colour; what is attached to it. */}
          <div className="graph_event_grid">
            <Section title="Colour">
              <div className="graph_customize_colour">
                <LiveColor label="Event colour" value={draft.colour || '#6b7280'} onPick={(colour) => set('colour', colour)} />
                <Swatches value={draft.colour} onPick={(colour) => set('colour', colour)} />
                <button type="button" className={`graph_customize_chip${draft.colour ? '' : ' is-current'}`} aria-pressed={!draft.colour} title="Use the colour of the event type's group" onClick={() => set('colour', '')}>Group&apos;s</button>
              </div>
              <p className="graph_customize_hint">{draft.colour ? 'Its own colour: on the graph, its ties and the timeline.' : 'The colour of its type\'s group.'}</p>
            </Section>
            <Section title="Attachment">
              <Field label="Link">
                <input type="text" className="graph_customize_input" aria-label="Attached link" placeholder="https://example.com or www.example.com" maxLength={500} value={draft.link} onChange={(event) => set('link', event.target.value)} />
              </Field>
              <div className="graph_event_attach">
                <label className="graph_customize_button graph_event_attach_file">
                  <input type="file" aria-label="Attach file" onChange={pickFile} />
                  <span>{fileName ? 'Replace file' : 'Attach a file'}</span>
                </label>
                <span className="graph_event_attach_name" title={fileName}>{fileName || 'No file'}</span>
                {values.hasFile || values.link ? <button type="button" className="graph_customize_button" title="Open what is attached now (as last applied)" disabled={draft.cleared} onClick={onOpen}>Open</button> : null}
                {attached ? <button type="button" className="graph_customize_button" onClick={() => setDraft((current) => ({ ...current, link: '', file: null, cleared: true }))}>Clear</button> : null}
              </div>
            </Section>
          </div>

          {/* Whom it involves, across the popup: clicked on the graph, found
              by name, or written as the analyst knows them. */}
          <Section title="Involves">
            <div className="graph_event_involve">
              <input
                type="text"
                className="graph_customize_input"
                aria-label="Find or write an entity"
                placeholder="Type a name: an entity of the graph, or anyone else"
                maxLength={120}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  // Enter adds what is typed (and does not apply the popup).
                  if (event.key !== 'Enter' || !typed) return;
                  event.preventDefault();
                  addTyped();
                }}
              />
              <button type="button" className="graph_customize_button" disabled={!typed} onClick={addTyped}>Add</button>
              <button type="button" className="graph_customize_button" title="Click the entities on the graph itself; this popup comes back with them" disabled={!entities.length} onClick={() => onPick(draft)}>Pick on the graph</button>
            </div>
            {wanted && matches.length ? (
              <div className="graph_event_matches" role="listbox" aria-label="Matching entities">
                {matches.map((entity) => <button key={entity.id} type="button" role="option" aria-selected="false" onClick={() => add(entity.id)}>{entity.label}</button>)}
              </div>
            ) : null}
            {wanted && !matches.length ? <p className="graph_customize_hint" role="status">No entity of the graph has that name: Add keeps it as written.</p> : null}
            {draft.entities.length ? (
              <ul className="graph_event_involved" aria-label="Entities involved">
                {draft.entities.map((id) => (
                  <li key={id} className={`graph_event_person${nameOf.has(id) ? '' : ' is-written'}`} title={nameOf.has(id) ? 'An entity of the graph' : 'As written: not an entity of the graph'}>
                    <span>{nameOf.get(id) || id}</span>
                    <button type="button" aria-label={`Remove ${nameOf.get(id) || id}`} title="Remove" onClick={() => set('entities', draft.entities.filter((entry) => entry !== id))}>×</button>
                  </li>
                ))}
              </ul>
            ) : <p className="graph_customize_hint">None chosen: on the timeline its marker crosses every entity&apos;s line.</p>}
          </Section>

          <Section title="Description">
            <textarea className="graph_customize_input" aria-label="Description" placeholder="What is known about it" rows={4} maxLength={2000} value={draft.description} onChange={(event) => set('description', event.target.value)} />
          </Section>
          {/* Enter in a field applies (a form needs a submit control for it). */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint">Title and type are changed in the frame&apos;s own box (click it)</span>
          <button type="button" className="graph_customize_button" onClick={onCancel}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" onClick={submit}>Apply</button>
        </footer>
      </section>
    </div>
  );
}
