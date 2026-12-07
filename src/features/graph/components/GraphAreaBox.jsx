import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import { AREA_DEFAULTS, AREA_LIMITS, AREA_SHAPES, AREA_TYPES, areaShape, opacityMin, shapeSize } from '../lib/graphAreas.js';
import { resolveIconUrl } from '../lib/graphIcons.js';
import { LiveColor, Swatches } from './GraphAdjustBox.jsx';
import { Field, Section } from './GraphCustomizeBox.jsx';

// Add Shape, and Customize for shapes and images (lib/graphAreas.js;
// owner, 2026-12-07). They are not entities, so they have a popup of their
// own, in the Customize popup's look and pieces: the choices on the left, a
// live preview of the shape or image itself on the right.
//
// box: { mode: 'add' }                 -> onSubmit({ shape, label })
//      { mode: 'edit', type, count, look, shape, label, image, name, fill, border }
//                                      -> onSubmit(changes): only what was
//        changed, of label, shape, fill, border ('' : the theme's), width,
//        height, opacity (percent).
// A shape: Text (its title), Shape (the outlines as tiles, each with its
// name; when adding, a double-click on one adds it at once), Paint (fill
// and border, each its own colour or the theme's), Size, Fill opacity. An
// image: Size and Opacity. Width and height are tied together while "Keep
// proportions" is on. Enter applies, Escape or a click outside cancels.
const STAGE = { width: 260, height: 230, pad: 26 };

// A shape's outline within the box x, y, w, h.
export function AreaOutline({ shape, x, y, w, h, ...rest }) {
  const entry = areaShape(shape);
  if (entry.points) return <polygon points={entry.points.map(([px, py]) => `${x + px * w},${y + py * h}`).join(' ')} strokeLinejoin={entry.round ? 'round' : 'miter'} {...rest} />;
  if (entry.value === 'ellipse') return <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} {...rest} />;
  return <rect x={x} y={y} width={w} height={h} rx={entry.value === 'square' ? 0 : Math.min(w, h) * 0.08} {...rest} />;
}

const whole = (value, fallback) => {
  const number = value === '' ? NaN : Number(value);
  return Number.isFinite(number) ? number : fallback;
};

// Fill or Border: which one the picker and swatches paint.
function PaintTarget({ target, value, current, onPick }) {
  const fill = target === 'fill';
  return (
    <button type="button" role="radio" aria-checked={current} aria-label={fill ? 'Fill' : 'Border'} className={`graph_customize_paint${current ? ' is-current' : ''}`} onClick={onPick}>
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className="graph_customize_paint_sample">
        {fill
          ? <rect x="3.5" y="5.5" width="17" height="13" rx="2" style={{ fill: value || 'var(--graph-area-fill)', stroke: 'color-mix(in srgb, currentColor 25%, transparent)', strokeWidth: 1 }} />
          : <rect x="4" y="6" width="16" height="12" rx="2" style={{ fill: 'none', stroke: value || 'var(--graph-area-border)', strokeWidth: 2.4 }} />}
      </svg>
      <span className="graph_customize_paint_text">
        <strong>{fill ? 'Fill' : 'Border'}</strong>
        <small>{value ? value.toUpperCase() : 'Theme'}</small>
      </span>
    </button>
  );
}

export default function GraphAreaBox({ box, onSubmit, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  const adding = box.mode === 'add';
  const type = adding ? 'shape' : box.type;
  const isShape = type === 'shape';
  const start = adding ? { width: AREA_DEFAULTS.width, height: AREA_DEFAULTS.height, opacity: AREA_DEFAULTS.shapeOpacity } : box.look;
  const initial = {
    shape: adding ? AREA_SHAPES[0].value : areaShape(box.shape).value,
    label: adding ? '' : box.label || '',
    fill: adding ? '' : box.fill || '',
    border: adding ? '' : box.border || '',
    width: String(start.width),
    height: String(start.height),
    opacity: Math.round(start.opacity * 100),
  };
  const [draft, setDraft] = useState(initial);
  const set = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const [keep, setKeep] = useState(type === 'image');
  const [paintTarget, setPaintTarget] = useState('fill');
  useLayoutEffect(() => {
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

  // With the proportions kept, the side being typed leads the other.
  const ratio = start.width / start.height;
  const typeWidth = (value) => setDraft((current) => ({ ...current, width: value, ...(keep && Number(value) > 0 ? { height: String(Math.round(Number(value) / ratio)) } : {}) }));
  const typeHeight = (value) => setDraft((current) => ({ ...current, height: value, ...(keep && Number(value) > 0 ? { width: String(Math.round(Number(value) * ratio)) } : {}) }));
  // A fill colour given to a shape with no fill: a see-through fill, so it shows.
  const onFill = paintTarget === 'fill';
  const paintWith = (color) => setDraft((current) => ({
    ...current,
    [onFill ? 'fill' : 'border']: color,
    ...(onFill && color && current.opacity === 0 ? { opacity: Math.round(AREA_DEFAULTS.fillOpacity * 100) } : {}),
  }));

  const addWith = (picked) => onSubmit({ shape: picked, label: draft.label.trim() });
  const submit = (event) => {
    event?.preventDefault();
    if (adding) addWith(draft.shape);
    else onSubmit(Object.fromEntries(Object.keys(initial).filter((field) => draft[field] !== initial[field]).map((field) => [field, field === 'label' ? draft.label.trim() : draft[field]])));
  };

  // The preview: the shape or image at its proportions, as large as fits.
  // (A new shape: at the size its outline starts at.)
  const first = adding ? shapeSize(draft.shape) : null;
  const w = first ? first.width : Math.max(1, whole(draft.width, start.width));
  const h = first ? first.height : Math.max(1, whole(draft.height, start.height));
  const fit = Math.min((STAGE.width - STAGE.pad * 2) / w, (STAGE.height - STAGE.pad * 2) / h);
  const frame = { w: w * fit, h: h * fit };
  frame.x = (STAGE.width - frame.w) / 2;
  frame.y = (STAGE.height - frame.h) / 2;
  const picture = type === 'image' ? resolveIconUrl(box.image) : '';
  const title = adding ? 'Add Shape' : `Customize ${AREA_TYPES[type]}`;
  const many = !adding && box.count > 1;
  const subtitle = many ? `${box.count} ${isShape ? 'shapes' : 'images'}` : isShape ? areaShape(draft.shape).label : box.name || AREA_TYPES.image;
  const paintValue = onFill ? draft.fill : draft.border;
  const opacityName = isShape ? 'Fill opacity' : 'Opacity';

  // Size and opacity. Under the preview for a shape (the left side holds
  // its text, outline and colours), the options themselves for an image.
  const sizing = (
    <>
      <Section title="Size">
        <div className="graph_area_size">
          <input type="number" className="graph_customize_input" aria-label="Width" title="Width, in graph units" min={AREA_LIMITS.MIN} max={AREA_LIMITS.MAX} step={1} value={draft.width} onChange={(event) => typeWidth(event.target.value)} />
          <span aria-hidden="true">×</span>
          <input type="number" className="graph_customize_input" aria-label="Height" title="Height, in graph units" min={AREA_LIMITS.MIN} max={AREA_LIMITS.MAX} step={1} value={draft.height} onChange={(event) => typeHeight(event.target.value)} />
        </div>
        <label className="graph_customize_field graph_area_keep">
          <input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} />
          <span>Keep proportions</span>
        </label>
      </Section>
      <Section title={opacityName}>
        <Field label={draft.opacity === 0 ? 'No fill' : `${draft.opacity}%`}>
          <div className="graph_customize_range">
            <input type="range" aria-label={opacityName} min={opacityMin(type) * 100} max={100} step={1} value={draft.opacity} style={{ '--fill': `${draft.opacity}%` }} onChange={(event) => set('opacity', Number(event.target.value))} />
          </div>
        </Field>
      </Section>
    </>
  );


  return (
    <div className="graph_customize_backdrop" onPointerDown={(event) => { if (event.target === event.currentTarget) onCancel(); }}>
      <section ref={ref} className={`graph_customize is-area${!adding && isShape ? ' is-wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby={titleId} onContextMenu={(event) => event.preventDefault()}>
        <header className="graph_customize_header">
          <div className="graph_customize_heading">
            <strong id={titleId}>{title}</strong>
            <span>{subtitle}</span>
          </div>
          <button type="button" className="graph_customize_close" aria-label="Close" title="Close (Esc)" onClick={onCancel}>×</button>
        </header>
        <form className="graph_customize_body" onSubmit={submit}>
          <div className="graph_customize_options">
            {isShape ? (
              <>
                <Section title="Text">
                  <input type="text" className="graph_customize_input" aria-label="Shape title" placeholder="Title (along its top)" maxLength={120} value={draft.label} onChange={(event) => set('label', event.target.value)} />
                </Section>
                <Section title="Shape">
                  <div className="graph_adjust_album has-names graph_area_shapes" role="listbox" aria-label="Shape">
                    {AREA_SHAPES.map((entry) => (
                      <button key={entry.value} type="button" role="option" aria-selected={draft.shape === entry.value} className={`graph_adjust_album_icon${draft.shape === entry.value ? ' is-current' : ''}`} title={entry.label} aria-label={entry.label} onClick={() => set('shape', entry.value)} onDoubleClick={adding ? () => addWith(entry.value) : undefined}>
                        {/* Regular figures as tall as wide, as they are added. */}
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><AreaOutline shape={entry.value} x={entry.wide ? 2 : 4} y={entry.wide ? 5 : 4} w={entry.wide ? 20 : 16} h={entry.wide ? 14 : 16} /></svg>
                        <span className="graph_adjust_album_name" aria-hidden="true">{entry.label}</span>
                      </button>
                    ))}
                  </div>
                </Section>
              </>
            ) : null}
            {isShape && !adding ? (
              <Section title="Paint">
                <div className="graph_customize_paints" role="radiogroup" aria-label="Paint">
                  <PaintTarget target="fill" value={draft.fill} current={onFill} onPick={() => setPaintTarget('fill')} />
                  <PaintTarget target="border" value={draft.border} current={!onFill} onPick={() => setPaintTarget('border')} />
                </div>
                <div className="graph_customize_colour">
                  <LiveColor label={onFill ? 'Fill colour' : 'Border colour'} value={paintValue || '#6b7280'} onPick={paintWith} />
                  <Swatches value={paintValue} onPick={paintWith} />
                  <button type="button" className={`graph_customize_chip${paintValue ? '' : ' is-current'}`} aria-pressed={!paintValue} title={onFill ? "Use the theme's fill colour" : "Use the theme's border, as an entity's"} onClick={() => paintWith('')}>Theme</button>
                </div>
              </Section>
            ) : null}
            {/* An image has nothing else: its size and opacity are its options. */}
            {!adding && !isShape ? sizing : null}
          </div>
          <figure className="graph_customize_preview">
            <div className="graph_customize_stage">
              <svg className="graph_customize_canvas graph_area_preview" viewBox={`0 0 ${STAGE.width} ${STAGE.height}`} role="img" aria-label="Preview">
                {picture ? (
                  <image href={picture} x={frame.x} y={frame.y} width={frame.w} height={frame.h} preserveAspectRatio="none" opacity={draft.opacity / 100} />
                ) : (
                  <>
                    <AreaOutline shape={draft.shape} x={frame.x} y={frame.y} w={frame.w} h={frame.h} className="graph_area_preview_fill" style={{ fillOpacity: draft.opacity / 100, ...(draft.fill ? { fill: draft.fill } : {}) }} />
                    <AreaOutline shape={draft.shape} x={frame.x} y={frame.y} w={frame.w} h={frame.h} className="graph_area_preview_line" style={draft.border ? { stroke: draft.border } : undefined} />
                    {draft.label ? <text x={STAGE.width / 2} y={frame.y + 16} className="graph_area_preview_title">{draft.label}</text> : null}
                  </>
                )}
              </svg>
            </div>
            <figcaption className="graph_customize_hint">{Math.round(w)} × {Math.round(h)} graph units</figcaption>
            {!adding && isShape ? sizing : null}
          </figure>
          {/* Enter in a field applies (a form needs a submit control for it). */}
          <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
        </form>
        <footer className="graph_customize_footer">
          <span className="graph_customize_hint">{adding ? 'Double-click a shape to add it at once' : many ? 'What you change applies to all of them' : 'To resize, you can also drag a corner on the graph'}</span>
          <button type="button" className="graph_customize_button" onClick={onCancel}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" onClick={submit}>{adding ? 'Add' : 'Apply'}</button>
        </footer>
      </section>
    </div>
  );
}
