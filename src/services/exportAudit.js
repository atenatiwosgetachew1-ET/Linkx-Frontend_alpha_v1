// A record of each export, kept by the Service (B-64, live 2026-12-03).
//
// Reports, lists, tables, graph files, snaps and logs are built here in the
// browser, so the Service cannot see them leave. Each export therefore tells
// it: POST /api/v1/audit/exports → 201 { id, recorded_at }, written to the
// activity log with the account, the session and this browser's id.
//
// Agreed with the Service: the export never depends on this call. It is not
// waited for beyond a short moment (to print the record's id on a PDF), and
// a refused or failed call changes nothing for the person exporting. It is a
// trail of honest use, not a control.
import { readClientId } from './sessionApi.js';

export const EXPORT_KINDS = Object.freeze(['evidence_report_pdf', 'reports_list_pdf', 'table_csv', 'table_pdf', 'graph_file', 'snap', 'copy_json', 'log']);
const QUIET = { suppressUnauthorizedHandler: true, suppressForbiddenHandler: true, suppressLockedHandler: true, suppressRateLimitedHandler: true };

// The signed-in session's sender (SessionProvider installs it; none before
// sign-in, in tests, or after sign-out).
let sender = null;
export const installExportRecorder = (apiFetch, getSessionId) => {
  const mine = { apiFetch, getSessionId };
  sender = mine;
  return () => {
    if (sender === mine) sender = null;
  };
};

// The Service takes ids as text of 1 to 128 characters, or null.
const idText = (value) => {
  const text = String(value ?? '').trim();
  return text ? text.slice(0, 128) : null;
};

// -> a promise of the record's id ('' when it was not recorded). Never rejects.
export const recordExport = ({ kind, recordId = null, rows = null } = {}) => {
  if (!sender || !EXPORT_KINDS.includes(kind)) return Promise.resolve('');
  try {
    return Promise.resolve(sender.apiFetch('/api/v1/audit/exports', {
      method: 'POST',
      body: {
        kind,
        record_id: idText(recordId),
        session_id: idText(sender.getSessionId?.()),
        client_id: idText(readClientId()),
        rows: Number.isInteger(rows) && rows >= 0 ? rows : null,
      },
      ...QUIET,
    })).then((data) => (typeof data?.id === 'string' ? data.id : ''), () => '');
  } catch {
    return Promise.resolve('');
  }
};

// The id if the Service answered within `ms`, else '': a PDF prints it in
// its footer only when it came in time.
export const EXPORT_ID_WAIT_MS = 600;
export const exportIdWithin = (pending, ms = EXPORT_ID_WAIT_MS) => Promise.race([
  Promise.resolve(pending).catch(() => ''),
  new Promise((resolve) => { setTimeout(() => resolve(''), ms); }),
]);

// The footer line that ties a file back to its record in the activity log.
export const exportRecordLine = (id) => (id ? `Export record ${id}` : '');
