import React from 'react';

function WarningIcon() {
  return (
    <svg viewBox="0 0 24 24" focusable="false">
      <path className="graph_card_row_sign" d="M10.3 3.9a2 2 0 0 1 3.4 0l8 13.8a2 2 0 0 1-1.7 3H4a2 2 0 0 1-1.7-3Z" />
      <path className="graph_card_row_bang" d="M12 9v4.5" />
      <circle className="graph_card_row_dot" cx="12" cy="16.8" r="1.1" />
    </svg>
  );
}

export default function GraphAlertRow({ severity, edge, style, title, onClick, disabled, name, category, summary, note, metric, action }) {
  const rowClass = `graph_card_row is-${severity}${edge ? ' is-edge' : ''}`;
  const body = (
    <>
      <span className="graph_card_row_mark" aria-hidden="true"><WarningIcon /></span>
      <span className="graph_card_row_body">
        <strong className="graph_card_row_name">{name}</strong>
        <span className="graph_card_row_line">
          <span className="graph_card_row_category">{category}</span>
          <span className="graph_card_row_detail">{summary}</span>
        </span>
        {note ? <span className="graph_overlay_note">{note}</span> : null}
      </span>
      {metric ? (
        <span className="graph_card_row_metric">
          <b>{metric.value}</b>
          <small>{metric.unit}</small>
        </span>
      ) : null}
    </>
  );
  const button = (className, buttonStyle) => (
    <button type="button" className={className} style={buttonStyle} title={title} disabled={disabled} onClick={onClick}>
      {body}
    </button>
  );
  return action ? (
    <div className={`${rowClass} has-action`} style={style}>
      {button('graph_card_row_main')}
      <span className="graph_card_row_actions">{action}</span>
    </div>
  ) : button(rowClass, style);
}
