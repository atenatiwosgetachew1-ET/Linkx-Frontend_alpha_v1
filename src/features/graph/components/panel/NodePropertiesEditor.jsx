import React, { useEffect, useState } from 'react';

import { formatPropertyKeyLabel } from '../../lib/graphFormat.js';
import { KEPT_PROPERTIES, PROPERTY_TYPES, nodeInfoProperties, propertyFieldText, propertyTypeOf, propertyValueAs } from '../../lib/graphModel.js';
import PropertyValueInput from '../PropertyValueInput.jsx';

// Info ▸ Node properties for an entity made by hand (lib/graphModel.js
// isHandMade): each property's value is written in place, in a field that
// suits what it is (text, a number, a date, a date and time, yes / no;
// read from the value), kept on Enter or when the field is left, Escape
// puts it back; × takes it away (not its name or its type). + Add property
// opens the Graph window's Add property popup (GraphPropertyPopup.jsx).
//
// node: the entity's attributes; isCdr: the CDR wording of known names;
// onChange(key, value): a value written; onRemove(key): a property taken
// away (each one undo step); onAdd(): open the Add property popup.

// The entity's id first, then its name and type, then the rest as they came.
const orderedRows = (node) => {
  const rows = Object.entries(nodeInfoProperties(node));
  const rank = (key) => (key === 'id' ? 0 : key === 'label' ? 1 : key === 'node_identity' ? 2 : 3);
  return rows.sort(([a], [b]) => rank(a) - rank(b));
};
const textOf = (value) => (value == null ? '' : typeof value === 'object' ? JSON.stringify(value) : String(value));
function ValueField({ name, label, value, onCommit }) {
  const type = propertyTypeOf(value);
  const [draft, setDraft] = useState(propertyFieldText(type, value));
  // Another change (undo, the Customize box) shows here too.
  useEffect(() => setDraft(propertyFieldText(type, value)), [type, value]);
  const commit = (text = draft) => {
    const next = propertyValueAs(type, text);
    // Not one of its kind (an emptied number or date): put back.
    if (next === undefined || textOf(next) === textOf(value)) {
      setDraft(propertyFieldText(type, value));
      return;
    }
    onCommit(next);
  };
  return (
    <span className="right_property_field" title={`${name} · ${PROPERTY_TYPES.find((entry) => entry.value === type)?.label}`}>
      <PropertyValueInput
        type={type}
        className={`settings_input right_property_value is-${type}`}
        label={`${label} value`}
        value={draft}
        onChange={setDraft}
        onCommit={commit}
        onEscape={() => setDraft(propertyFieldText(type, value))}
      />
    </span>
  );
}

export default function NodePropertiesEditor({ node, isCdr = false, onChange, onRemove, onAdd }) {
  return (
    <div className="right_properties">
      <ul className="right_property_rows" aria-label="Selected node properties">
        {orderedRows(node).map(([key, current]) => {
          const label = formatPropertyKeyLabel(key, isCdr);
          return (
            <li key={key} className="right_property_row">
              <span className="right_property_name" title={key}>{label}</span>
              {key === 'id' || (current != null && typeof current === 'object') ? (
                <span className="right_property_fixed" title={key === 'id' ? 'Given by Linkx; not changed' : textOf(current)}>{textOf(current)}</span>
              ) : (
                <ValueField name={key} label={label} value={current} onCommit={(next) => onChange(key, next)} />
              )}
              {key === 'id' || KEPT_PROPERTIES.has(key) ? <span className="right_property_spacer" aria-hidden="true" /> : (
                <button type="button" className="right_property_remove" aria-label={`Remove ${label}`} title="Remove this property" onClick={() => onRemove(key)}>×</button>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" className="right_property_more" title="Opens the Add property popup in the Graph window" onClick={onAdd}>
        <span aria-hidden="true">+</span> Add property
      </button>
    </div>
  );
}
