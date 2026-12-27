import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ConfirmTitle from '../components/ConfirmTitle.jsx';

import { NoticeHistoryContext, NotificationContext } from './notificationContext.js';
import { userPreference } from '../session/preferenceOwner.js';
import { isWorkspaceLocked, useWorkspaceLockState } from '../session/workspaceLock.js';

const NOTICE_LEVELS = new Set(['success', 'warning', 'error', 'info']);

// Time on screen follows importance: errors and warnings stay twice as long
// as routine success/info notices. A caller's explicit durationMs still wins.
const NOTICE_DURATIONS_MS = { error: 8000, warning: 8000, success: 4000, info: 4000 };

// The notification list (owner, 2026-12-26): the notices and messages shown
// in this tab, newest first, at most this many. Kept in memory only, never in
// browser storage (they can hold names and reference numbers); the workspace
// clears it on sign-out and for another account.
const NOTICE_HISTORY_LIMIT = 50;

// Settings ▸ Preferences ▸ Enable notifications (the key is settingsModel's
// routineNoticesPreference). Off hides routine notices (success, info);
// warnings and errors always show, as they must not be missed (2026-12-01).
// Kept per account since 2026-12-25 (settings-A G5; preferenceOwner.js).
const routineNotices = userPreference('linkx.notices.routine.v1', 'linkx_settings_enable_notifications');
const routineNoticesOff = () => routineNotices.read() === 'false';

const NOTICE_ICONS = {
  success: <polyline points="5 12.5 10 17 19 7" />,
  warning: <><path d="M12 8v5" /><path d="M12 16.5v.01" /></>,
  error: <><path d="M8 8l8 8" /><path d="M16 8l-8 8" /></>,
  info: <><path d="M12 11v5" /><path d="M12 7.5v.01" /></>,
};

const stringifyNoticeValue = (value) => {
  if (typeof value === 'string') return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value ?? '');
  }
};

const stripControlCharacters = (value) => Array.from(String(value ?? ''))
  .filter((character) => {
    const code = character.charCodeAt(0);
    return code > 31 && code !== 127;
  })
  .join('');

const sanitizeNoticeText = (value, { maxLength = 500 } = {}) => {
  let text = stripControlCharacters(value).trim();
  if (!text) return '';
  text = text.replace(/[<>]/g, '');
  text = text.replace(/\s+/g, ' ');
  text = text.replace(/^\s*(message(?:\s+alert)?|alert|warning|notice|message\s*box)\s*[:-]\s*/i, '');
  text = text.replace(/^\s*message\s*box\s*/i, '');
  return text.trim().slice(0, maxLength);
};

function NoticeStack({ items, onDismiss, onPause, onResume }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  if (typeof document === 'undefined' || !document.body) return null;

  return createPortal(
    <div className="linkx_notice_stack" role="region" aria-label="Notifications">
      {items.map((item) => (
        <article
          key={item.id}
          className={'linkx_notice linkx_notice_' + item.level + (item.durationMs > 0 ? ' is-timed' : ' is-sticky')}
          role={item.level === 'error' ? 'alert' : 'status'}
          style={item.durationMs > 0 ? { '--notice-duration': item.durationMs + 'ms' } : undefined}
          onMouseEnter={() => onPause(item.id)}
          onMouseLeave={() => onResume(item.id)}
          onFocus={() => onPause(item.id)}
          onBlur={() => onResume(item.id)}
        >
          <div className="linkx_notice_head">
            <span className="linkx_notice_icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" focusable="false">{NOTICE_ICONS[item.level]}</svg>
            </span>
            <span className="linkx_notice_title">{item.title}</span>
            <button
              className="linkx_notice_close linkx_tooltip_anchor"
              type="button"
              data-tooltip="Dismiss notification"
              onClick={() => onDismiss(item.id)}
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
          <div className="linkx_notice_body">{item.message}</div>
          <div className="linkx_notice_meta">
            <span>{item.source}</span>
            {item.action ? (
              <button
                type="button"
                className="linkx_notice_action"
                onClick={() => {
                  onDismiss(item.id);
                  item.action.onClick();
                }}
              >
                {item.action.label}
              </button>
            ) : null}
          </div>
          {item.durationMs > 0 ? <span className="linkx_notice_timer" aria-hidden="true" /> : null}
        </article>
      ))}
    </div>,
    document.body
  );
}

function MessageDialog({ item, onResolve }) {
  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape' && event.key !== 'Enter') return;
      event.preventDefault();
      onResolve(item.id);
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [item, onResolve]);

  if (!item) return null;
  if (typeof document === 'undefined' || !document.body) return null;

  return createPortal(
    <div
      className="linkx_message_overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onResolve(item.id);
      }}
    >
      <section
        className={'linkx_message_box linkx_message_' + item.level}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="linkx-message-title"
        aria-describedby="linkx-message-body"
      >
        <div className="linkx_message_accent" aria-hidden="true" />
        <div className="linkx_message_content">
          <div className="linkx_message_header">
            <span id="linkx-message-title" className="linkx_message_title">{item.title}</span>
            <button
              className="linkx_message_close linkx_tooltip_anchor"
              type="button"
              data-tooltip="Close message"
              onClick={() => onResolve(item.id)}
              aria-label="Close message"
            >
              ✕
            </button>
          </div>
          <div id="linkx-message-body" className="linkx_message_body">{item.message}</div>
          <div className="linkx_message_footer">
            <span>{item.source}</span>
            <button type="button" onClick={() => onResolve(item.id)} autoFocus>{item.confirmText}</button>
          </div>
        </div>
      </section>
    </div>,
    document.body
  );
}

function ConfirmationDialog({ item, onResolve }) {
  const boxRef = useRef(null);
  useEffect(() => {
    if (!item) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onResolve(item.id, false);
        return;
      }
      if (event.key === 'Enter') {
        event.preventDefault();
        // Enter presses the focused button (Cancel stays Cancel, owner
        // 2026-12-26); with the focus on no button of the dialog, it
        // confirms, as before.
        const focused = event.target;
        if (focused instanceof HTMLElement && focused.tagName === 'BUTTON' && boxRef.current?.contains(focused)) {
          focused.click();
          return;
        }
        onResolve(item.id, true);
      }
    };

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [item, onResolve]);

  if (!item) return null;
  if (typeof document === 'undefined' || !document.body) return null;

  return createPortal(
    <div
      className="linkx_confirm_overlay"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onResolve(item.id, false);
      }}
    >
      <section
        ref={boxRef}
        className="linkx_confirm_box"
        role="dialog"
        aria-modal="true"
        aria-labelledby="linkx-confirm-title"
        aria-describedby="linkx-confirm-body"
      >
        <div className="linkx_confirm_header">
          <ConfirmTitle id="linkx-confirm-title" icon={item.icon}>{item.title}</ConfirmTitle>
          <button
            className="linkx_confirm_close linkx_tooltip_anchor"
            type="button"
            data-tooltip="Cancel"
            onClick={() => onResolve(item.id, false)}
            aria-label="Cancel"
          >
            ✕
          </button>
        </div>
        <div id="linkx-confirm-body" className="linkx_confirm_body">
          {item.message}
        </div>
        <div className="linkx_confirm_footer">
          <button
            type="button"
            className="linkx_confirm_btn_cancel"
            onClick={() => onResolve(item.id, false)}
          >
            {item.cancelText}
          </button>
          <button
            type="button"
            className="linkx_confirm_btn_ok"
            autoFocus
            onClick={() => onResolve(item.id, true)}
          >
            {item.confirmText}
          </button>
        </div>
      </section>
    </div>,
    document.body
  );
}

export function NotificationProvider({ children }) {
  const [notices, setNotices] = useState([]);
  const [messages, setMessages] = useState([]);
  const [confirmations, setConfirmations] = useState([]);
  // While the lock screen is up, notices, messages and confirmations are
  // held: not shown, their time not running, and back on unlock (owner,
  // 2026-12-26: the lock screen lets nothing else be used).
  const { locked } = useWorkspaceLockState();
  const noticeSeqRef = useRef(1);
  const messageSeqRef = useRef(1);
  const confirmSeqRef = useRef(1);
  const noticeTimersRef = useRef({});
  const nativeAlertRef = useRef(null);
  const [history, setHistory] = useState([]);
  const [seenSeq, setSeenSeq] = useState(0);
  const historySeqRef = useRef(0);

  const remember = useCallback((entry) => {
    historySeqRef.current += 1;
    const seq = historySeqRef.current;
    setHistory((current) => [{ ...entry, seq, at: Date.now() }, ...current].slice(0, NOTICE_HISTORY_LIMIT));
  }, []);

  const clearNoticeTimer = useCallback((id) => {
    const timer = noticeTimersRef.current[id];
    if (timer) clearTimeout(timer.handle);
    delete noticeTimersRef.current[id];
  }, []);

  const dismissNotice = useCallback((id) => {
    setNotices((current) => current.filter((item) => item.id !== id));
    clearNoticeTimer(id);
  }, [clearNoticeTimer]);

  const startNoticeTimer = useCallback((id, remaining) => {
    clearNoticeTimer(id);
    noticeTimersRef.current[id] = {
      remaining,
      startedAt: Date.now(),
      pausedRemaining: null,
      handle: setTimeout(() => dismissNotice(id), remaining),
    };
  }, [clearNoticeTimer, dismissNotice]);

  const notify = useCallback((payload = {}) => {
    const levelCandidate = String(payload.level || payload.severity || 'info').toLowerCase();
    const level = NOTICE_LEVELS.has(levelCandidate) ? levelCandidate : 'info';
    const rawMessage = payload.message ?? payload.text ?? payload.detail ?? '';
    const message = sanitizeNoticeText(stringifyNoticeValue(rawMessage), { maxLength: 500 });
    if (!message) return null;
    // routine: false marks a success the user must see (an account created,
    // 2026-12-26): it shows even with routine notices off.
    if ((level === 'success' || level === 'info') && payload.routine !== false && routineNoticesOff()) return null;

    const id = 'notice_' + Date.now() + '_' + noticeSeqRef.current++;
    const fallbackTitle = level === 'error' ? 'Error' : level === 'warning' ? 'Warning' : level === 'success' ? 'Success' : 'Notice';
    const rawTitle = sanitizeNoticeText(payload.title || '', { maxLength: 80 });
    const title = rawTitle && !/^(alert|message|message alert)$/i.test(rawTitle) ? rawTitle : fallbackTitle;
    const source = sanitizeNoticeText(payload.source || 'Linkx', { maxLength: 80 }) || 'Linkx';
    const durationMs = Number.isFinite(payload.durationMs) ? Number(payload.durationMs) : NOTICE_DURATIONS_MS[level];
    // Optional shortcut, e.g. { label: 'View task', onClick }.
    const actionLabel = sanitizeNoticeText(payload.action?.label || '', { maxLength: 24 });
    const action = actionLabel && typeof payload.action?.onClick === 'function'
      ? { label: actionLabel, onClick: payload.action.onClick }
      : null;

    remember({ id, kind: 'notice', title, message, source, level });
    setNotices((current) => {
      const next = [...current, { id, title, message, source, level, durationMs, action }];
      // Max 5 on screen; drop the oldest (and its timer).
      next.slice(0, Math.max(0, next.length - 5)).forEach((item) => clearNoticeTimer(item.id));
      return next.slice(-5);
    });
    if (durationMs > 0) {
      // Sent while locked: its time starts once the lock screen has gone.
      if (isWorkspaceLocked()) noticeTimersRef.current[id] = { remaining: durationMs, startedAt: Date.now(), pausedRemaining: durationMs, handle: null };
      else startNoticeTimer(id, durationMs);
    }
    return id;
  }, [clearNoticeTimer, remember, startNoticeTimer]);

  // Hover/focus pauses the countdown (and its progress bar, via CSS); leaving
  // resumes it with the time that was left.
  const pauseNotice = useCallback((id) => {
    const timer = noticeTimersRef.current[id];
    if (!timer || timer.pausedRemaining != null) return;
    clearTimeout(timer.handle);
    timer.pausedRemaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
  }, []);

  const resumeNotice = useCallback((id) => {
    const timer = noticeTimersRef.current[id];
    if (!timer || timer.pausedRemaining == null) return;
    startNoticeTimer(id, Math.max(800, timer.pausedRemaining));
  }, [startNoticeTimer]);

  const showMessage = useCallback((payload = {}) => {
    const levelCandidate = String(payload.level || payload.severity || 'warning').toLowerCase();
    const level = NOTICE_LEVELS.has(levelCandidate) ? levelCandidate : 'warning';
    const message = sanitizeNoticeText(payload.message ?? payload.text ?? payload.detail ?? '', { maxLength: 1200 });
    if (!message) return null;

    const id = 'message_' + Date.now() + '_' + messageSeqRef.current++;
    const fallbackTitle = level === 'error' ? 'Error' : level === 'success' ? 'Success' : level === 'info' ? 'Notice' : 'Message';
    const title = sanitizeNoticeText(payload.title || '', { maxLength: 80 }) || fallbackTitle;
    const source = sanitizeNoticeText(payload.source || 'Linkx', { maxLength: 80 }) || 'Linkx';
    const confirmText = sanitizeNoticeText(payload.confirmText || 'OK', { maxLength: 24 }) || 'OK';
    remember({ id, kind: 'message', title, message, source, level });
    setMessages((current) => [...current, { id, title, message, source, level, confirmText }].slice(-3));
    return id;
  }, [remember]);

  const dismissMessage = useCallback((id) => {
    setMessages((current) => current.filter((item) => item.id !== id));
  }, []);

  const requestConfirmation = useCallback((payload = {}) => {
    return new Promise((resolve) => {
      const id = 'confirm_' + Date.now() + '_' + confirmSeqRef.current++;
      const message = sanitizeNoticeText(payload.message ?? payload.text ?? payload.detail ?? '', { maxLength: 1200 });
      const title = sanitizeNoticeText(payload.title || '', { maxLength: 80 }) || 'Confirm Action';
      const confirmText = sanitizeNoticeText(payload.confirmText || 'Continue', { maxLength: 24 }) || 'Continue';
      const cancelText = sanitizeNoticeText(payload.cancelText || 'Cancel', { maxLength: 24 }) || 'Cancel';

      setConfirmations((current) => [
        ...current,
        { id, title, message, confirmText, cancelText, icon: payload.icon, resolve },
      ]);
    });
  }, []);

  const resolveConfirmation = useCallback((id, result) => {
    setConfirmations((current) => {
      const target = current.find((item) => item.id === id);
      if (target?.resolve) {
        target.resolve(Boolean(result));
      }
      return current.filter((item) => item.id !== id);
    });
  }, []);

  useEffect(() => {
    nativeAlertRef.current = window.alert;

    window.alert = (message) => {
      showMessage({ title: 'Notice', message: String(message ?? ''), source: 'Linkx', level: 'warning' });
    };

    // window.confirm is deliberately NOT overridden: it must answer
    // synchronously, which an in-app dialog cannot. Use
    // `await requestConfirmation({...})` from useNotifications() instead.

    return () => {
      if (nativeAlertRef.current) window.alert = nativeAlertRef.current;
      Object.values(noticeTimersRef.current).forEach((timer) => clearTimeout(timer?.handle));
      noticeTimersRef.current = {};
    };
  }, [showMessage]);

  // The lock comes: every notice's time stops. It goes: they run on.
  useEffect(() => {
    const ids = Object.keys(noticeTimersRef.current);
    ids.forEach((id) => (locked ? pauseNotice(id) : resumeNotice(id)));
  }, [locked, pauseNotice, resumeNotice]);

  // The notification list: what was shown, what is new since it was last
  // opened, and taking entries out.
  const markSeen = useCallback(() => setSeenSeq(historySeqRef.current), []);
  const removeFromHistory = useCallback((id) => setHistory((current) => current.filter((entry) => entry.id !== id)), []);
  const clearHistory = useCallback(() => {
    setHistory([]);
    setSeenSeq(historySeqRef.current);
  }, []);
  const historyValue = useMemo(() => ({
    entries: history,
    unseen: history.filter((entry) => entry.seq > seenSeq).length,
    seenSeq,
    markSeen,
    remove: removeFromHistory,
    clear: clearHistory,
  }), [history, seenSeq, markSeen, removeFromHistory, clearHistory]);

  const value = useMemo(
    () => ({ notify, showMessage, requestConfirmation, dismissNotice, dismissMessage }),
    [notify, showMessage, requestConfirmation, dismissNotice, dismissMessage]
  );

  const activeMessage = locked ? null : messages[0] || null;
  const activeConfirmation = locked ? null : confirmations[0] || null;

  return (
    <NotificationContext.Provider value={value}>
      <NoticeHistoryContext.Provider value={historyValue}>
      {children}
      </NoticeHistoryContext.Provider>
      <NoticeStack items={locked ? [] : notices} onDismiss={dismissNotice} onPause={pauseNotice} onResume={resumeNotice} />
      <MessageDialog item={activeMessage} onResolve={dismissMessage} />
      <ConfirmationDialog item={activeConfirmation} onResolve={resolveConfirmation} />
    </NotificationContext.Provider>
  );
}
