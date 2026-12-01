import { useEffect, useRef } from 'react';

import { closeSourceWindow, readSessionStatus, windowNumberOf } from '../../services/sourceApi.js';
import { getTasksSnapshot } from '../../features/tasks/lib/taskRegistry.js';

// Source windows nobody shows any more (B-54 round 4 §4, owner 2026-11-30).
// The page no longer closes its Source windows when it is left, so a reload
// can attach them again. What no page shows after the load (a tab closed for
// good, a restore declined) is closed here, once per main session, after the
// restore offer is answered or when there was none:
//   GET /session/<main>/status, then /close_source_window for each Source
//   session that no window, task or kept offer holds and whose run is "none".
// Two tabs of a browser share the main session: before closing, the other
// tabs are asked which they show (or may still restore), so one tab never
// closes another's windows. A window with a live run is left to the Service.
const CHANNEL = 'linkx.source-windows';
const ANSWER_WAIT_MS = 300;

const idsOf = (list) => list.map((value) => String(value || '').trim()).filter(Boolean);

// held(): the Source session ids this tab shows or may still restore.
export function useSourceWindowSweep({ apiFetch, mainSessionId, enabled, held }) {
  const heldRef = useRef(held);
  heldRef.current = held;
  const apiFetchRef = useRef(apiFetch);
  apiFetchRef.current = apiFetch;
  const sweptRef = useRef(new Set());

  // Answers the other tabs' question.
  useEffect(() => {
    if (typeof BroadcastChannel !== 'function') return undefined;
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = ({ data }) => {
      if (data?.type !== 'ask' || !data.main) return;
      channel.postMessage({ type: 'shown', main: data.main, asker: data.asker, ids: idsOf(heldRef.current() || []) });
    };
    return () => channel.close();
  }, []);

  useEffect(() => {
    const main = String(mainSessionId || '').trim();
    if (!enabled || !main || sweptRef.current.has(main)) return undefined;
    sweptRef.current.add(main);
    let cancelled = false;
    const others = new Set();
    let channel = null;
    const asker = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    if (typeof BroadcastChannel === 'function') {
      channel = new BroadcastChannel(CHANNEL);
      channel.onmessage = ({ data }) => {
        if (data?.type === 'shown' && data.main === main && data.asker === asker) idsOf(data.ids || []).forEach((id) => others.add(id));
      };
      channel.postMessage({ type: 'ask', main, asker });
    }
    const timer = setTimeout(async () => {
      channel?.close();
      if (cancelled) return;
      const status = await readSessionStatus(apiFetchRef.current, main).catch(() => null);
      if (cancelled || !status || !status.exists || status.ended) return;
      const kept = new Set([
        ...idsOf(heldRef.current() || []),
        ...others,
        // Runs and finished runs this page still follows hold theirs.
        ...idsOf(getTasksSnapshot().tasks.map((task) => task.sourceSessionId)),
      ]);
      status.sourceSessions
        .filter((session) => session.run === 'none' && (!session.status || session.status === 'active') && !kept.has(session.id))
        .forEach((session) => {
          const windowId = windowNumberOf(session.id, main);
          if (windowId) closeSourceWindow(apiFetchRef.current, { sessionId: main, windowId, reason: 'not_shown' }).catch(() => null);
        });
    }, typeof BroadcastChannel === 'function' ? ANSWER_WAIT_MS : 0);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      channel?.close();
    };
  }, [enabled, mainSessionId]);
}
