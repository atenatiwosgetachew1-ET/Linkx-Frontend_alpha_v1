import React from 'react';

import { PROPERTY_LIMITS } from '../lib/graphModel.js';

// A property value's field, as suits its kind (lib/graphModel.js
// PROPERTY_TYPES): a Yes / No choice, or an input for text, a number, a
// date, a date and time. Used by Info ▸ Node properties (each row) and the
// Add property popup.
//
// value: the field's text ("yes" / "no" for Yes / No); onChange(text);
// onCommit(text?): the row keeps it (on leaving the field, on Enter, on a
// Yes / No choice); onEscape(): Escape in the field.
const INPUT_TYPES = { text: 'text', number: 'number', date: 'date', datetime: 'datetime-local' };

export default function PropertyValueInput({ type, value, onChange, onCommit, onEscape, className, label, placeholder }) {
  if (type === 'yesno') {
    return (
      <select className={className} aria-label={label} value={value} onChange={(event) => { onChange(event.target.value); onCommit?.(event.target.value); }}>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    );
  }
  return (
    <input
      type={INPUT_TYPES[type] || 'text'}
      step={type === 'number' ? 'any' : undefined}
      className={className}
      aria-label={label}
      placeholder={placeholder}
      maxLength={type === 'text' ? PROPERTY_LIMITS.value : undefined}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onCommit ? () => onCommit() : undefined}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && onCommit) {
          event.preventDefault();
          event.currentTarget.blur();
        } else if (event.key === 'Escape' && onEscape) {
          event.stopPropagation();
          onEscape();
        }
      }}
    />
  );
}
