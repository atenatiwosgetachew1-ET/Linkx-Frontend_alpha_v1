import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { albumIconPath, entityTypeOfIcon } from '../lib/graphEditing.js';
import { PLAIN_ICON } from '../lib/graphElements.js';
import { themeModeOf } from '../lib/graphIcons.js';
import { PLAIN_IDENTITY } from '../lib/graphSettings.js';
import { IconAlbum } from './GraphAdjustBox.jsx';
import { NodePreview, Section } from './GraphCustomizeBox.jsx';

// Add Node (owner, 2026-12-07): the entity is chosen before it is placed.
// The Customize popup's look and pieces. Top: Text (label and entity type)
// with a live preview beside it, as tall as the fields. Below, across the
// popup: Icon, the palette of the icon sets (the same album as Customize ▸
// Icon, here with each icon's name under it and a search by name; the
// plain dot is chosen to begin with). The entity type takes the chosen icon's name until it is
// typed over. Everything can still be changed afterwards in Customize.
//
// onAdd({ label, type, icon }): icon '' for the plain dot. onCancel().
// Enter in a field adds, a double-click on an icon adds with that icon at
// once, Escape or a click outside cancels.
const PLAIN_SRC = albumIconPath(PLAIN_ICON);
// What the preview draws besides the label and the icon: a new node's look.
const LOOK = { fill: '', border: '', shape: 'dot', size: 15, colorBehavior: 'individual' };

export default function GraphAddEntityBox({ onAdd, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  const [icon, setIcon] = useState(PLAIN_SRC);
  const [type, setType] = useState('');
  // Typed by hand: picking another icon no longer renames it.
  const [typed, setTyped] = useState(false);
  const [label, setLabel] = useState('');
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState('light');
  useLayoutEffect(() => {
    setMode(themeModeOf(ref.current));
    ref.current?.querySelector('.graph_customize_options input')?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const pick = (src) => {
    setIcon(src);
    setType(typeFor(src));
  };
  const typeFor = (src) => (typed ? type : src === PLAIN_SRC ? '' : entityTypeOfIcon(src));
  const addWith = (src) => onAdd({ label: label.trim(), type: typeFor(src).trim(), icon: src === PLAIN_SRC ? '' : src });
  const add = (event) => {
    event?.preventDefault();
    addWith(icon);
  };
  const plain = icon === PLAIN_SRC;

  return (
    <div className="graph_customize_backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section ref={ref} className="graph_customize is-add-entity" role="dialog" aria-modal="true" aria-labelledby={titleId} onContextMenu={(event) => event.preventDefault()}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={titleId}>Add Node</strong>
            <span>{type.trim() || PLAIN_IDENTITY}</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title="Close (Esc)" onClick={onCancel}>×</button>
        </header>
        {/* Top: the text fields with the preview beside them, as tall as
            they are. Below, across the whole popup: the icon palette, at a
            fixed height so the popup does not change size while searching. */}
        <form className="graph_customize_body" onSubmit={add}>
          <div className="graph_customize_options">
            <Section title="Text">
              <input type="text" className="graph_customize_input" aria-label="Node label" placeholder="Label" maxLength={120} value={label} onChange={(event) => setLabel(event.target.value)} />
              <input
                type="text"
                className="graph_customize_input"
                aria-label="Entity type"
                placeholder={`Entity type (${PLAIN_IDENTITY} when empty)`}
                maxLength={60}
                value={type}
                onChange={(event) => {
                  setType(event.target.value);
                  setTyped(true);
                }}
              />
            </Section>
          </div>
          <figure className="graph_customize_preview">
            <div className="graph_customize_stage" aria-label={plain ? 'Preview: a plain entity, a dot' : 'Preview'}>
              <NodePreview draft={{ ...LOOK, label, icon }} initial={LOOK} look={null} mode={mode} />
            </div>
          </figure>
          <div className="graph_add_entity_icons">
            <Section title="Icon">
              <input type="search" className="graph_customize_input" aria-label="Search icons" placeholder="Search icons by name" maxLength={60} value={search} onChange={(event) => setSearch(event.target.value)} />
              <IconAlbum mode={mode} value={icon} onPick={pick} onChoose={addWith} names query={search} />
            </Section>
          </div>
          {/* Enter in a field adds (a form needs a submit control for it). */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint">Double-click an icon to add it at once</span>
          <button type="button" className="graph_customize_button" onClick={onCancel}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" onClick={add}>Add</button>
        </footer>
      </section>
    </div>
  );
}
