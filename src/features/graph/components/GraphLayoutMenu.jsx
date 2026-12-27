import React, { useEffect, useId, useRef, useState } from 'react';

import { GRAPH_LIMITS, LAYOUT_LABELS, LAYOUT_TYPES } from '../lib/graphSettings.js';

const splitLabel = (type) => {
  const label = LAYOUT_LABELS[type];
  const parts = label.match(/^(.+) \(([^()]*)\)$/);
  return { title: parts?.[1] ?? label, detail: parts?.[2] };
};

// disabledHint: why it is off, said instead of the usual tooltip (view-only).
export default function GraphLayoutMenu({ icon, current, shownCount, selectionCount, hasActiveSelection, fixedCount, disabled, disabledHint = '', onApply, onFix }) {
  const [open, setOpen] = useState(false);
  const [selectedOnly, setSelectedOnly] = useState(false);
  const id = useId();
  const root = useRef(null);
  const trigger = useRef(null);
  const picker = useRef(null);
  const canApplyToSelection = current !== 'timeline' && selectionCount - fixedCount >= 2;
  const selectionOnly = canApplyToSelection && selectedOnly;
  if (!hasActiveSelection && selectedOnly) setSelectedOnly(false);
  const wholeGraphLayouts = LAYOUT_TYPES.filter((type) => type !== 'hierarchical' || shownCount < GRAPH_LIMITS.PHYSICS_AUTO_OFF_AT);
  const next = wholeGraphLayouts[(wholeGraphLayouts.indexOf(current) + 1) % wholeGraphLayouts.length];

  useEffect(() => {
    if (!open || disabled) return undefined;
    picker.current?.focus({ preventScroll: true });
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key !== 'Escape' || !root.current?.contains(event.target)) return;
      setOpen(false);
      trigger.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open, disabled]);

  const choose = (type) => {
    setOpen(false);
    trigger.current?.focus();
    onApply(type, selectionOnly);
  };
  const fixSelection = (fixed) => {
    picker.current?.focus();
    onFix(fixed);
  };
  const openPicker = (event) => {
    event.preventDefault();
    if (disabled) return;
    setOpen(true);
  };

  return (
    <div ref={root} className="graph_overlay_menu">
      <button ref={trigger} type="button" className="graph_window_icon_button linkx_tooltip_anchor"
        aria-label="Layout" aria-haspopup="dialog" aria-expanded={open && !disabled} aria-controls={open && !disabled ? id : undefined}
        aria-keyshortcuts="Shift+F10" data-tooltip-placement="bottom"
        data-tooltip={disabled && disabledHint ? disabledHint : `Layout: ${splitLabel(current).title}. Click for ${splitLabel(next).title}. Right-click for options.`}
        disabled={disabled} onClick={() => { setOpen(false); onApply(next, false, { cycle: true }); }}
        onContextMenu={openPicker}
        onKeyDown={(event) => { if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) openPicker(event); }}>
        {icon}
      </button>
      {open && !disabled ? (
        <div ref={picker} id={id} role="dialog" aria-label="Graph layout" tabIndex={-1} className="graph_overlay_menu_list graph_layout_picker">
          <strong id={`${id}-scope-label`}>Apply to</strong>
          <div role="radiogroup" aria-labelledby={`${id}-scope-label`}>
            <label className="graph_overlay_menu_item graph_layout_scope_option">
              <input type="radio" name={`${id}-scope`} checked={!selectionOnly} onChange={() => setSelectedOnly(false)} />
              <span className="graph_overlay_menu_check" aria-hidden="true">{!selectionOnly ? '●' : ''}</span>
              Whole graph
            </label>
            <label className="graph_overlay_menu_item graph_layout_scope_option">
              <input type="radio" name={`${id}-scope`} checked={selectionOnly} disabled={!canApplyToSelection} onChange={() => setSelectedOnly(true)} />
              <span className="graph_overlay_menu_check" aria-hidden="true">{selectionOnly ? '●' : ''}</span>
              Selected only
            </label>
          </div>
          <hr className="graph_layout_divider" />
          {LAYOUT_TYPES.map((type) => {
            const { title, detail } = splitLabel(type);
            return (
              <button key={type} type="button" className="graph_overlay_menu_item graph_layout_choice"
                aria-pressed={selectionOnly ? undefined : current === type}
                disabled={(selectionOnly && type === 'timeline') || (type === 'hierarchical' && (selectionOnly ? selectionCount - fixedCount : shownCount) >= GRAPH_LIMITS.PHYSICS_AUTO_OFF_AT)}
                onClick={() => choose(type)}>
                <span className="graph_overlay_menu_check" aria-hidden="true">{!selectionOnly && current === type ? '✓' : ''}</span>
                <span className="graph_layout_item_label">
                  {title}{detail ? <> <small>{detail}</small></> : null}
                </span>
              </button>
            );
          })}
          {current !== 'timeline' && selectionCount > fixedCount ? (
            <button type="button" className="graph_overlay_menu_item is-separated" onClick={() => fixSelection(true)}>Lock selected positions</button>
          ) : null}
          {current !== 'timeline' && fixedCount > 0 ? (
            <button type="button" className="graph_overlay_menu_item is-separated" onClick={() => fixSelection(false)}>Unlock selected positions</button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
