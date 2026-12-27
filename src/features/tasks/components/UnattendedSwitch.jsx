import React, { useEffect, useId, useState, useSyncExternalStore } from 'react';

import { useSession } from '../../../shared/session/useSession.js';
import { formatClock } from '../lib/taskFormat.js';
import { getTask, getTasks, getTasksSnapshot, subscribeTasks } from '../lib/taskRegistry.js';
import { getSeats, handleSeatsUpdated, isSeatEverPossible, isTaskUnattended, loadSeats, mayAskForSeat, requestUnattended, seatBlocker, subscribeSeats } from '../lib/unattendedSeats.js';

const REFRESH_MS = 30000;

// What the switch says when nothing went wrong: a refusal is shown only
// while this is unchanged (seats freed, a blocker gone or the switch turned
// clears it; 2026-12-25), so the live hint and seat count come back.
const stateKey = (task, seats, tasks) => {
  const on = isTaskUnattended(task);
  return [on, seats.state, seats.available, seats.total, on ? '' : seatBlocker(task, seats, tasks)].join('|');
};

// "Keep running while I'm away" for one run (lib/unattendedSeats.js). Shown
// while a batch run is going (never for live or quick runs, which cannot
// have a seat); turned on only when the Service has a seat for it.
export default function UnattendedSwitch({ taskId, className = '' }) {
  const { apiFetch, socket } = useSession();
  const { tasks } = useSyncExternalStore(subscribeTasks, getTasksSnapshot);
  const seats = useSyncExternalStore(subscribeSeats, getSeats);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState({ text: '', key: '' });
  const hintId = useId();
  const task = tasks.find((item) => item.id === taskId) || null;
  const shown = mayAskForSeat(task) && isSeatEverPossible(task);

  // How many seats are free, while this is in sight.
  useEffect(() => {
    if (!shown) return undefined;
    loadSeats(apiFetch);
    const timer = setInterval(() => { if (document.visibilityState !== 'hidden') loadSeats(apiFetch); }, REFRESH_MS);
    socket?.on?.('unattended_seats', handleSeatsUpdated);
    return () => {
      clearInterval(timer);
      socket?.off?.('unattended_seats', handleSeatsUpdated);
    };
  }, [apiFetch, shown, socket]);

  if (!shown) return null;
  const on = isTaskUnattended(task);
  const blocker = on ? '' : seatBlocker(task, seats, tasks);
  const message = problem.text && problem.key === stateKey(task, seats, tasks) ? problem.text : '';
  const change = async (event) => {
    const next = event.target.checked;
    setBusy(true);
    setProblem({ text: '', key: '' });
    const result = await requestUnattended(apiFetch, taskId, next);
    setBusy(false);
    // Read now: the refusal may have reloaded the seats.
    if (!result.ok) setProblem({ text: result.message, key: stateKey(getTask(taskId), getSeats(), getTasks()) });
  };
  const hint = message || (busy ? 'Asking the Service…' : on
    ? `It goes on if you leave, sign out or lose the connection${task.unattendedUntil ? `, until ${formatClock(task.unattendedUntil)}` : ''}.`
    : blocker || `Off: it stops about 2 minutes after your last browser is gone. ${seats.available} of ${seats.total} seats free.`);
  return (
    <div className={'tasks_unattended' + (on ? ' is-on' : '') + (className ? ` ${className}` : '')}>
      <label className="settings_switch">
        <input type="checkbox" role="switch" checked={on} disabled={busy || Boolean(blocker)} aria-describedby={hintId} onChange={change} />
        <span>Keep running while I’m away</span>
      </label>
      <small id={hintId} role="status" className={message ? 'is-problem' : undefined}>{hint}</small>
    </div>
  );
}
