import React, { useState } from 'react';

import { sanitizeText } from '../../../utils/inputSecurity.js';
import { earliestExpiry, effectivePermissions, grantChoices, grantLock, latestExpiry, unmetRequirements } from '../lib/userGrants.js';

// Privileges by hand on top of the role (B-57): what was added, what was
// taken away, each with its reason; new ones are typed here, saved ones are
// shown as recorded. Only what this actor may give or take is offered
// (owner's rule 2026-11-29: hidden, and disabled where shown).
//
// Laid out (2026-11-30) as a sum: what the level gives, + added, − taken
// away, = what the account holds; then a card for each side, its rows with
// the key, its words, a New / Recorded tag, the end date and the reason.
//
// children: the overview of what the account ends up with (the picker).

const ICONS = {
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  close: 'M18 6L6 18M6 6l12 12',
  undo: 'M3 7v6h6M3.5 13a9 9 0 1 0 2.1-8.4L3 7',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2',
  warn: 'M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01',
  quote: 'M7 7h4v4c0 3-2 5-4 5M14 7h4v4c0 3-2 5-4 5',
  chevron: 'M6 9l6 6 6-6',
};
const Glyph = ({ d, size = 13 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

// "batch:upload" -> "Batch · upload".
const keyWords = (permission) => {
  const [area, action] = String(permission).split(':');
  const word = (text) => String(text || '').replace(/_/g, ' ');
  if (!action) return word(area);
  return `${word(area).charAt(0).toUpperCase()}${word(area).slice(1)} · ${word(action)}`;
};
const dayText = (day) => {
  const date = new Date(`${String(day).slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? String(day) : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

export default function UserGrantsEditor({
  policy,
  rolePermissions,
  roleLabel = 'the role',
  grants,
  savedGrants,
  onChange,
  actorPermissions = [],
  self = false,
  catalog = [],
  history = null,
  // A failed read of the history (said, with Retry; 2026-12-25).
  historyError = '',
  onRetryHistory,
  disabled = false,
  children,
}) {
  const [toAdd, setToAdd] = useState('');
  const [toRemove, setToRemove] = useState('');
  // Each card folds (2026-11-30): Added and Taken away start open, History folded.
  const [open, setOpen] = useState({ added: true, removed: true, history: false });
  const toggle = (key) => setOpen((current) => ({ ...current, [key]: !current[key] }));
  const { addable, removable } = grantChoices({ policy, rolePermissions, grants, actorPermissions, self, catalog });
  const isSaved = (item) => [...savedGrants.added, ...savedGrants.removed].some((other) => other.permission === item.permission && other.reason === item.reason);
  const canChange = (permission) => !disabled && !grantLock(permission, { policy, actorPermissions, self });
  const effective = effectivePermissions(rolePermissions, grants);
  const needs = new Map(unmetRequirements(policy, effective, grants).map((item) => [item.permission, item.needs]));
  const maxDate = latestExpiry(policy);
  // End dates are counted in UTC (the Service's expiry_time_zone).
  const minDate = earliestExpiry();
  const { min, max } = policy.reason;

  const update = (list, permission, patch) => onChange({
    ...grants,
    [list]: grants[list].map((item) => (item.permission === permission ? { ...item, ...patch } : item)),
  });
  const drop = (list, permission) => onChange({ ...grants, [list]: grants[list].filter((item) => item.permission !== permission) });
  const add = () => {
    if (!toAdd || !addable.includes(toAdd)) return;
    onChange({ ...grants, added: [...grants.added, { permission: toAdd, reason: '', expiresAt: '' }] });
    setToAdd('');
  };
  const takeAway = () => {
    if (!toRemove || !removable.includes(toRemove)) return;
    onChange({ ...grants, removed: [...grants.removed, { permission: toRemove, reason: '' }] });
    setToRemove('');
  };
  const recorded = (item) => [item.grantedBy && `by ${item.grantedBy}`, item.grantedAt && `on ${dayText(item.grantedAt)}`].filter(Boolean).join(' ');

  const reasonField = (list, item) => {
    if (isSaved(item)) {
      return (
        <blockquote className="users_grant_quote">
          <Glyph d={ICONS.quote} size={12} />
          <span>{item.reason || 'No reason recorded.'}</span>
          {recorded(item) ? <small>{recorded(item)}</small> : null}
        </blockquote>
      );
    }
    const length = item.reason.trim().length;
    return (
      <label className="users_grant_field is-reason">
        <span className="users_grant_field_name">Reason <small className={length && length < min ? 'is-short' : undefined}>{length}/{max}</small></span>
        <span className="users_input_wrap">
          <input
            className="graph_customize_input"
            aria-label={`Reason, ${item.permission}`}
            value={item.reason}
            maxLength={max}
            disabled={disabled || self}
            title={self ? 'You cannot change your own privileges.' : undefined}
            placeholder={`Why, at least ${min} characters`}
            onChange={(event) => update(list, item.permission, { reason: sanitizeText(event.target.value, { maxLength: max }) })}
          />
        </span>
      </label>
    );
  };

  const row = (list, item) => {
    const saved = isSaved(item);
    const changeable = canChange(item.permission);
    // A row this account may not change says why (2026-12-25).
    const lock = disabled ? '' : grantLock(item.permission, { policy, actorPermissions, self });
    const missing = list === 'added' ? needs.get(item.permission) : null;
    const undo = list === 'added' ? { label: 'Withdraw', icon: ICONS.close } : { label: 'Give back', icon: ICONS.undo };
    return (
      <li key={item.permission} className={`users_grant_row${saved ? '' : ' is-new'}`}>
        <div className="users_grant_row_top">
          <span className="users_grant_mark" aria-hidden="true"><Glyph d={list === 'added' ? ICONS.plus : ICONS.minus} size={11} /></span>
          <span className="users_grant_name">
            <code className="users_grant_key">{item.permission}</code>
            <small>{keyWords(item.permission)}</small>
          </span>
          <span className={`users_grant_tag${saved ? '' : ' is-new'}`}>{saved ? 'Recorded' : 'New'}</span>
          {list === 'added' && item.expiresAt ? (
            <span className="users_grant_tag is-time" title={`Ends at 00:00 ${policy.timeZone} on ${item.expiresAt.slice(0, 10)}`}>
              <Glyph d={ICONS.clock} size={11} />until {dayText(item.expiresAt)}
            </span>
          ) : null}
          {/* (For one's own account the line under the cards says it once.) */}
          {lock && !self ? <small className="users_grant_lock">{lock}</small> : null}
          {changeable ? (
            <button type="button" className="users_grant_undo" disabled={!changeable} aria-label={`${undo.label} ${item.permission}`} onClick={() => drop(list, item.permission)}>
              <Glyph d={undo.icon} size={12} />{undo.label}
            </button>
          ) : null}
        </div>
        {missing?.length ? (
          <p className="users_grant_needs" role="alert"><Glyph d={ICONS.warn} size={12} />Needs {missing.join(', ')}, which the account would not hold: without it, this does nothing.</p>
        ) : null}
        <div className={`users_grant_row_fields${list === 'added' ? ' has-date' : ''}`}>
          {reasonField(list, item)}
          {list === 'added' ? (
            <label className="users_grant_field is-date">
              <span className="users_grant_field_name">Until <small>optional</small></span>
              <span className="users_input_wrap">
                <input
                  type="date"
                  className="graph_customize_input"
                  aria-label={`Until, ${item.permission}`}
                  value={(item.expiresAt || '').slice(0, 10)}
                  min={minDate}
                  max={maxDate || undefined}
                  disabled={!changeable}
                  title={lock || undefined}
                  onChange={(event) => update('added', item.permission, { expiresAt: event.target.value })}
                />
              </span>
            </label>
          ) : null}
        </div>
      </li>
    );
  };

  // A card's head folds and unfolds it; the count stays in view.
  const head = (key, { icon, title, note, count, countLabel }) => (
    <button type="button" className="users_grant_card_head" aria-expanded={open[key]} onClick={() => toggle(key)}>
      <span className="users_grant_card_icon" aria-hidden="true"><Glyph d={icon} size={12} /></span>
      <span className="users_grant_card_title">
        <strong>{title}</strong>
        {open[key] ? <small>{note}</small> : null}
      </span>
      <span className="users_grant_count" aria-label={countLabel}>{count}</span>
      <span className={`users_grant_chevron${open[key] ? ' is-open' : ''}`} aria-hidden="true"><Glyph d={ICONS.chevron} size={12} /></span>
    </button>
  );

  const card = ({ list, label, title, note, empty, pick }) => (
    <section className={`users_grant_card is-${list}`} aria-label={label}>
      {head(list, { icon: list === 'added' ? ICONS.plus : ICONS.minus, title, note, count: grants[list].length, countLabel: `${grants[list].length} ${list === 'added' ? 'added' : 'taken away'}` })}
      {open[list] ? (
        <div className="users_grant_card_body">
          {grants[list].length ? (
            <ul className="users_grant_list">{grants[list].map((item) => row(list, item))}</ul>
          ) : <p className="users_grant_empty">{empty}</p>}
          {pick}
        </div>
      ) : null}
    </section>
  );

  const picker = ({ label, value, setValue, options, button, onPick }) => (options.length && !self ? (
    <div className="users_grant_pick">
      <span className="users_input_wrap">
        <select className="graph_customize_input" aria-label={label} value={value} disabled={disabled} onChange={(event) => setValue(event.target.value)}>
          <option value="">{label}…</option>
          {options.map((key) => <option key={key} value={key}>{key} · {keyWords(key)}</option>)}
        </select>
      </span>
      <button type="button" className="graph_customize_button" disabled={disabled || !value} onClick={onPick}>{button}</button>
    </div>
  ) : null);

  return (
    <div className="users_grants">
      {children}

      {/* The sum: the level's, + added, − taken away, = held. */}
      <div className="users_grant_sum" role="group" aria-label="Privileges in sum">
        <span><b>{(rolePermissions || []).length}</b><small>from {roleLabel}</small></span>
        <i aria-hidden="true">+</i>
        <span className="is-added"><b>{grants.added.length}</b><small>added</small></span>
        <i aria-hidden="true">−</i>
        <span className="is-removed"><b>{grants.removed.length}</b><small>taken away</small></span>
        <i aria-hidden="true">=</i>
        <span className="is-total"><b>{effective.length}</b><small>held</small></span>
      </div>

      <div className="users_grant_cards">
        {card({
          list: 'added',
          label: 'Added for this account',
          title: 'Added for this account',
          note: `Privileges ${roleLabel} does not give.`,
          empty: `Nothing beyond what ${roleLabel} gives.`,
          pick: picker({ label: 'Privilege to add', value: toAdd, setValue: setToAdd, options: addable, button: 'Add', onPick: add }),
        })}
        {card({
          list: 'removed',
          label: 'Taken away from the role',
          title: `Taken away from ${roleLabel}`,
          note: `Privileges ${roleLabel} gives that this account does not get.`,
          empty: `Everything ${roleLabel} gives is kept.`,
          pick: picker({ label: 'Privilege to take away', value: toRemove, setValue: setToRemove, options: removable, button: 'Take away', onPick: takeAway }),
        })}
      </div>

      <p className="users_grant_footnote">
        Each change needs a reason of {min} to {max} characters and is recorded.
        {policy.maxDays ? ` An addition may end on a date, at most ${policy.maxDays} days ahead;` : ' An addition may end on a date;'} it ends at 00:00 {policy.timeZone} that day.
      </p>
      {self ? <p className="users_empty" role="status">You cannot change your own privileges.</p> : null}

      {history ? (
        <section className="users_grant_card is-history" aria-label="Privilege history">
          {head('history', { icon: ICONS.clock, title: 'History', note: 'Every change by hand, newest first.', count: history.length, countLabel: `${history.length} changes` })}
          {!open.history ? null : history.length ? (
            <ol className="users_grant_history">
              {history.map((item, index) => (
                <li key={`${item.at}-${item.permission}-${index}`}>
                  <time>{item.at.slice(0, 16).replace('T', ' ')}</time>
                  <strong>{item.action} <code className="users_grant_key">{item.permission}</code></strong>
                  <small>{[item.by, item.reason, item.expiresAt && `until ${item.expiresAt.slice(0, 10)}`].filter(Boolean).join(' · ')}</small>
                </li>
              ))}
            </ol>
          ) : <p className="users_grant_empty">No changes by hand yet.</p>}
        </section>
      ) : historyError ? (
        <section className="users_grant_card is-history" aria-label="Privilege history">
          <p className="users_grant_empty" role="alert">
            {historyError}{' '}
            {onRetryHistory ? <button type="button" className="settings_link_button" onClick={onRetryHistory}>Retry</button> : null}
          </p>
        </section>
      ) : null}
    </div>
  );
}
