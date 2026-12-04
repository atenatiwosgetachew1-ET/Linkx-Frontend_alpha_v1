import React from 'react';

// The relationships a Merged & Grouped or Pinned Evidence row belongs to, as
// small chips (owner's request 2026-11-30); the chips say whether the drawn
// tab can show it (no words for it: owner, same day). A click on a row
// outside the tab goes to All.
const SHOWN = 3;
const words = (type) => {
  const text = String(type).replace(/[_-]+/g, ' ').trim().toLowerCase();
  return text ? text[0].toUpperCase() + text.slice(1) : String(type);
};

export default function GraphCardRelationships({ relationships = [], outside = false }) {
  if (!relationships.length) return null;
  const more = relationships.length - SHOWN;
  return (
    <span className="graph_card_relationships" title={outside ? 'Not in the drawn relationship tab: a click shows it under All' : undefined}>
      {relationships.slice(0, SHOWN).map((type) => <span key={type} className="graph_card_relationship" title={type}>{words(type)}</span>)}
      {more > 0 ? <span className="graph_card_relationship is-more" title={relationships.slice(SHOWN).join(', ')}>+{more}</span> : null}
    </span>
  );
}
