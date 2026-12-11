import React from 'react';

import { EVENT_TYPE_ICONS } from '../../lib/graphAnnotations.js';
import { areaShape } from '../../lib/graphAreas.js';

// One node of Info ▸ Overview as the graph draws it (lib/graphOverview.js
// lookOf): an entity in its own shape (ellipse, box holding its label,
// diamond, triangle, star…) with its icon and colours, an icon alone, words
// alone (a label), a note in its box, an event frame as its type's pill,
// an attached document as its icon, a shape or image of the graph's own.
//
// look: its look; x, y: its middle; small: a neighbour (smaller, its words
// cut shorter); clipId: unique, for its icon's clip.

const SIZES = {
  centre: { r: 26, image: 52, text: 13, line: 10.5, box: 210, boxHeight: 30, area: [190, 140], cut: 30 },
  small: { r: 11, image: 22, text: 9, line: 9, box: 64, boxHeight: 18, area: [34, 24], cut: 12 },
};
// Cytoscape's shape names, as the outlines the graph's own shapes use.
const ENTITY_OUTLINES = { diamond: 'diamond', triangle: 'triangle', vee: 'vee', star: 'star', hexagon: 'hexagon', rectangle: 'square', 'round-rectangle': 'box', barrel: 'box', ellipse: 'ellipse' };

const cut = (text, length) => (text.length > length ? `${text.slice(0, length - 1)}…` : text);

// An outline (lib/graphAreas.js AREA_SHAPES) in the box x, y, w, h.
function Outline({ shape, x, y, w, h, className, style }) {
  const entry = areaShape(shape);
  if (entry.points) {
    const points = entry.points.map(([px, py]) => `${x + px * w},${y + py * h}`).join(' ');
    return <polygon className={className} style={style} points={points} strokeLinejoin={entry.round ? 'round' : 'miter'} />;
  }
  if (entry.value === 'ellipse') return <ellipse className={className} style={style} cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} />;
  return <rect className={className} style={style} x={x} y={y} width={w} height={h} rx={entry.value === 'square' ? 0 : Math.min(w, h) * 0.12} />;
}

const paint = (look) => ({ fill: look.fill || undefined, stroke: look.border || undefined });

export default function OverviewFigure({ look, x, y, small = false, clipId }) {
  const size = SIZES[small ? 'small' : 'centre'];
  const words = cut(look.label, size.cut);
  const below = (offset) => (words ? <text className={`right_overview_name${small ? '' : ' is-centre'}`} x={x} y={y + offset + size.line + 1} textAnchor="middle">{words}</text> : null);

  // Words alone: a label, or an entity drawn as text.
  if (look.figure === 'text') {
    return <text className="right_overview_words" style={{ fill: look.fontColor || undefined, fontSize: size.text }} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{words || '…'}</text>;
  }

  // A note: its words in its box.
  if (look.figure === 'box') {
    const w = Math.min(size.box, Math.max(size.boxHeight * 2, words.length * size.text * 0.6 + 16));
    return (
      <g>
        <rect className="right_overview_note" style={paint(look)} x={x - w / 2} y={y - size.boxHeight / 2} width={w} height={size.boxHeight} rx={3} />
        <text className="right_overview_words" style={{ fill: look.fontColor || undefined, fontSize: size.text * 0.9 }} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{words}</text>
      </g>
    );
  }

  // An event frame: its type's pill (its picture, its title, in its group's
  // colour or its own), or a broken box while it has no type.
  if (look.figure === 'event') {
    const icon = look.eventType ? size.boxHeight * 0.6 : 0;
    const w = Math.min(size.box, Math.max(size.boxHeight * 2, words.length * size.text * 0.58 + icon + 20));
    const left = x - w / 2;
    if (!look.eventType) {
      return (
        <g>
          <rect className="right_overview_event is-plain" x={left} y={y - size.boxHeight / 2} width={w} height={size.boxHeight} rx={4} />
          <text className="right_overview_words" style={{ fontSize: size.text * 0.9 }} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{words}</text>
        </g>
      );
    }
    const colour = look.eventColour || `var(--graph-timeline-event-${look.eventGroup})`;
    return (
      <g>
        <rect className="right_overview_event" style={{ fill: colour }} x={left} y={y - size.boxHeight / 2} width={w} height={size.boxHeight} rx={size.boxHeight / 2} />
        <g transform={`translate(${left + 8 + icon / 2} ${y}) scale(${icon / 14})`}>
          <path className="right_overview_event_icon" d={EVENT_TYPE_ICONS[look.eventType] || EVENT_TYPE_ICONS['']} />
        </g>
        <text className="right_overview_event_text" style={{ fontSize: size.text * 0.9 }} x={left + 12 + icon + (w - 20 - icon) / 2} y={y} textAnchor="middle" dominantBaseline="middle">{words}</text>
      </g>
    );
  }

  // A shape or an image of the graph's own, in its proportions.
  if (look.figure === 'area') {
    const [maxW, maxH] = size.area;
    const ratio = (look.areaWidth || 1) / (look.areaHeight || 1);
    const w = ratio >= maxW / maxH ? maxW : maxH * ratio;
    const h = w / ratio;
    if (look.areaType === 'image') {
      return look.areaSrc
        ? <image href={look.areaSrc} x={x - w / 2} y={y - h / 2} width={w} height={h} opacity={look.areaOpacity ?? 1} preserveAspectRatio="xMidYMid meet" />
        : <rect className="right_overview_note" x={x - w / 2} y={y - h / 2} width={w} height={h} />;
    }
    return (
      <g>
        <Outline className="right_overview_area" style={{ fill: look.fill || undefined, fillOpacity: look.areaOpacity ?? 0 }} shape={look.areaShape} x={x - w / 2} y={y - h / 2} w={w} h={h} />
        <Outline className="right_overview_area_edge" style={{ stroke: look.border || undefined }} shape={look.areaShape} x={x - w / 2} y={y - h / 2} w={w} h={h} />
        {words ? <text className="right_overview_words" style={{ fill: look.fontColor || undefined, fontSize: size.text * 0.9 }} x={x} y={y - h / 2 + size.text + 2} textAnchor="middle">{words}</text> : null}
      </g>
    );
  }

  // An icon alone (an entity drawn as its picture, an attached document).
  if (look.figure === 'image' || look.figure === 'object') {
    const side = look.figure === 'object' ? size.image * 0.8 : size.image;
    return (
      <g>
        {look.image ? <image href={look.image} x={x - side / 2} y={y - side / 2} width={side} height={side} preserveAspectRatio="xMidYMid meet" /> : <rect className="right_overview_note" x={x - side / 2} y={y - side / 2} width={side} height={side} rx={3} />}
        {below(side / 2)}
      </g>
    );
  }

  // An entity: a box holds its label; any other shape has it under, and its
  // icon inside.
  if (look.boxed) {
    const w = Math.min(size.box, Math.max(size.boxHeight * 2, words.length * size.text * 0.6 + 18));
    return (
      <g>
        <rect className="right_overview_shape" style={paint(look)} x={x - w / 2} y={y - size.boxHeight / 2} width={w} height={size.boxHeight} rx={4} />
        <text className="right_overview_words" style={{ fill: look.fontColor || undefined, fontSize: size.text * 0.9 }} x={x} y={y} textAnchor="middle" dominantBaseline="middle">{words}</text>
      </g>
    );
  }
  const r = size.r;
  const outline = ENTITY_OUTLINES[look.shape] || 'ellipse';
  const box = { x: x - r, y: y - r, w: r * 2, h: r * 2 };
  return (
    <g className={look.plain ? 'is-plain' : undefined}>
      <Outline className="right_overview_shape" style={paint(look)} shape={outline} {...box} />
      {look.image ? (
        <>
          <clipPath id={clipId}><Outline shape={outline} {...box} /></clipPath>
          <image href={look.image} x={x - r * 0.7} y={y - r * 0.7} width={r * 1.4} height={r * 1.4} clipPath={`url(#${clipId})`} preserveAspectRatio="xMidYMid meet" />
        </>
      ) : null}
      {below(r)}
    </g>
  );
}
