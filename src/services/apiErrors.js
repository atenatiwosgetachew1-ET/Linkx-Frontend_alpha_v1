// User-facing messages for backend failures. Ported from the production app's
// getApiProblem* / get*ErrorMessage helpers so both apps word errors the same.

export const getApiProblemPayload = (input) => {
  if (input?.data && typeof input.data === 'object') return input.data;
  if (input?.jobResponse && typeof input.jobResponse === 'object') return input.jobResponse;
  if (input && typeof input === 'object') return input;
  return {};
};

export const getApiProblemStatus = (input) => {
  const payload = getApiProblemPayload(input);
  const status = Number(input?.status ?? payload?.__httpStatus ?? 0);
  return Number.isFinite(status) ? status : 0;
};

const getApiProblemMessage = (input) => {
  const payload = getApiProblemPayload(input);
  return String(payload?.message ?? payload?.error ?? input?.message ?? '').trim();
};

export const getSharedApiErrorMessage = (input, fallback = 'Something went wrong. Please try again.') => {
  const status = getApiProblemStatus(input);
  const message = getApiProblemMessage(input).toLowerCase();
  if (status === 401 || message === 'unauthorized') return 'Your session expired. Please sign in again.';
  if (status === 403 || message === 'forbidden') return 'You do not have access to do that.';
  if (status === 413 || message === 'payload_too_large') return 'The request was too large. Reduce file size or payload size and try again.';
  return fallback;
};

// Strips internal identifiers/codes out of backend text before showing it.
export const sanitizeBackendUserMessage = (message, fallback = 'Operation failed.') => {
  const normalized = String(message || '').trim();
  if (!normalized) return fallback;
  // HTML pages, stack traces and very long dumps are never user-facing.
  if (/<\/?[a-z][^>]*>/i.test(normalized)) return fallback;
  if (/Traceback \(most recent call last\)|\bat [\w.$]+ \(|Exception:|\.py", line \d+/i.test(normalized)) return fallback;
  if (normalized.length > 300) return fallback;
  if (/tool_credentials/i.test(normalized)) return 'Neo4j connection details are missing for this session.';
  if (/password_ref/i.test(normalized)) return 'Please enter the Neo4j password again.';
  if (/(session_id|source_id|invalid_fields|validation_error|internal_server_error|payload_too_large|not_found)/i.test(normalized)) return fallback;
  if (/^failed!$/i.test(normalized)) return fallback;
  return normalized;
};

// Codes a storage connect answers with (ClickHouse, 2026-12-04): worded
// here, whatever the message beside them.
const CONNECT_CODES = new Set(['connection_failed', 'address_required', 'unsafe_host_address', 'invalid_host_address']);

// B-77 (live 2026-12-27): every refusal of the connection routes
// (connect/disconnect source and tool, close window) carries a code and a
// readable detail (or detail_text beside a slug). Worded from the code,
// never from the HTTP status alone.
const connectionRefusal = (input) => {
  const code = getServiceRefusalCode(input);
  return code && code !== 'failed' ? getServiceRefusalMessage(input) : '';
};

export const getConnectSourceErrorMessage = (input, fallback = 'Connection failed!') => {
  const code = getServiceRefusalCode(input);
  if (CONNECT_CODES.has(code)) return getServiceRefusalMessage(input);
  const coded = connectionRefusal(input);
  if (coded) return coded;
  const payload = getApiProblemPayload(input);
  const candidates = [
    payload?.message,
    payload?.detail,
    payload?.error,
    payload?.results?.message,
    payload?.results?.detail,
    payload?.results?.error,
    typeof payload?.results === 'string' ? payload.results : '',
    input?.message,
    input?.error,
    typeof input === 'string' ? input : '',
  ];
  const directMessage = candidates.map((value) => String(value || '').trim()).find(Boolean);
  if (!directMessage || /^failed!$/i.test(directMessage)) return fallback;
  return sanitizeBackendUserMessage(directMessage, fallback);
};

export const getDisconnectSourceErrorMessage = (input, fallback = 'Could not disconnect source. Try again.') => {
  if (getServiceRefusalCode(input) === 'run_in_progress') return getServiceRefusalMessage(input);
  const detail = String(getApiProblemPayload(input)?.detail || '').trim();
  if (detail === 'session_id_required') return 'Missing session.';
  return connectionRefusal(input) || getSharedApiErrorMessage(input, fallback);
};

export const getConnectToolErrorMessage = (input, fallback = 'Could not connect to Neo4j. Check the connection details and try again.') => {
  const payload = getApiProblemPayload(input);
  const status = getApiProblemStatus(input);
  const message = String(payload?.message || '').trim();
  const detail = String(payload?.detail || '').trim();
  if (status === 400 && message === 'validation_error') {
    if (detail === 'json_body_required') return 'Request body missing.';
    if (detail === 'json_object_required') return 'Connection payload must be an object.';
    if (detail === 'session_id_and_source_id_must_match_for_connect_to_tool') return 'Session mismatch. Refresh and try again.';
    if (detail === 'Neo4j password is masked but no password_ref is available') return 'Please enter the Neo4j password again.';
    if (detail === 'missing_required_connection_fields') return 'Please complete the required connection fields.';
    // H-10: no password typed and none saved for this host.
    if (detail === 'password_required') return 'Enter the Neo4j password: none is saved for this host yet.';
    // A password is saved, but for another host than the one asked for.
    if (detail === 'password_required_for_new_host') return 'Enter the Neo4j password: the saved one is not for this host.';
  }
  // The saved password was tried and the database refused it (B-54 E6).
  if (String(payload?.code || '') === 'saved_password_not_accepted' || detail === 'saved_password_not_accepted') {
    return 'The saved Neo4j password was not accepted. Enter the password.';
  }
  if (String(payload?.status || '').toLowerCase() === 'error' && detail === 'neo4j_credential_persistence_failed') {
    return 'Connected check passed, but the session could not save the connection. Try again.';
  }
  return connectionRefusal(input) || getSharedApiErrorMessage(input, fallback);
};

export const getDisconnectToolErrorMessage = (input, fallback = 'Could not disconnect tool. Try again.') => (
  connectionRefusal(input) || getSharedApiErrorMessage(input, fallback)
);

// The Service's coded refusals (frontend alignment 2026-11-20: H-4, H-5,
// H-6, H-8, H-2) as user-facing text. `detail` is ready to show where the
// Service says so (session_limit, intake_not_complete,
// invalid_dataframe_filter). Returns '' for anything uncoded.
const CODE_MESSAGES = {
  session_ended: 'This session has ended. A new one is being started: close this window and open a new one.',
  not_assignee: 'Only the assignee of this alert (or a supervisor) can do that.',
  intake_not_complete: 'The alert’s data has not fully arrived.',
  analysis_running: 'An analysis of this alert is already running.',
  feedback_already_sent: 'Feedback was already sent for this alert; it stays locked.',
  analysis_start_failed: 'The analysis could not be queued. Try again.',
  too_many_analyses: 'You already have the maximum number of alert analyses running. Wait for one to finish.',
  analysis_capacity_reached: 'The Service is running the maximum number of alert analyses. Try again in a few minutes.',
  alert_too_large: 'The alert has too many records to analyse.',
  reassigned: 'The alert was reassigned; you can no longer send its feedback.',
  stale_task: 'This is not the alert’s latest analysis. Run it again or refresh.',
  not_analysed: 'The alert has not been analysed yet.',
  task_expired: 'The run has expired. Reconfirm it in Tasks first.',
  delivery_in_progress: 'The feedback is already being sent.',
  delivery_failed: 'The parent service could not be reached.',
  image_too_large: 'An image is larger than 3 MB.',
  feedback_not_configured: 'The parent service’s address is not set on the Service.',
  task_not_completed: 'Only a run that finished successfully can be saved.',
  graph_unavailable: 'The run’s graph cannot be reached right now. Retry, or save without the graph.',
  session_limit: 'All analysis sessions are in use.',
  alerts_read_all_required: 'Your account cannot see every alert.',
  session_not_owned: 'This session belongs to another user.',
  empty_selection: 'Nothing is selected to make a dataframe from.',
  source_not_connected: 'The source is not connected (or not at that address). Connect it, then try again.',
  // ClickHouse storage (Service 2026-12-04, commit 33c6e1d).
  connection_failed: 'The storage could not be reached, or it refused the Service’s login. Check the address, or try again later.',
  address_required: 'Enter the storage address.',
  unsafe_host_address: 'This address cannot be used: a local or link-local host is not allowed.',
  invalid_date: 'The date range is not accepted. Use YYYY-MM-DD, with the start on or before the end.',
  run_in_progress: 'An analysis of this Source window is going. Wait for it, or terminate it first.',
  session_id_in_use: 'That window number is still in use on the Service. Try again.',
  task_running: 'The run is still going. Its graph is kept when it ends.',
  graph_not_kept: 'The Service kept no graph of this run (it was stopped, failed, or is older).',
  graph_expired: 'The graph of this run is no longer kept (24 hours). Run it again, or open it from saved evidence.',
  task_not_running: 'Only a run that has started can keep going without you.',
  not_offered: 'The Service offers no seats now: its workers are needed for running work.',
  sensitive_keys: 'Only an administrator can change passwords and the trusted and risk lists.',
  endpoint_admin_only: 'Managed by an administrator.',
  unattended_no_seat: 'No seat is free now. Try again later.',
  unattended_limit: 'You already have a run that keeps going.',
  unattended_not_allowed: 'Only a batch run can keep going without you.',
  quick_limit: 'This is over the limits of a quick analysis.',
  // B-59 (live 2026-12-01): a storage quick batch that cannot keep to the last hour.
  no_time_column: 'This domain’s storage has no date column with a time of day, so it cannot be kept to the last hour. Use a Source window.',
  no_files_in_window: 'No storage file was written in the last hour, so there is nothing to read.',
  storage_unavailable: 'The storage could not be listed or read. Check it in a Source window, or try again later.',
  no_storage: 'This session has no storage address. Set the storage in Configuration first.',
  no_data: 'The source has no data for this run.',
  rule_not_available: 'The rule is not available for this data.',
  required_field_removed: 'The fetch columns no longer hold a field the rules need.',
  version_conflict: 'Someone saved another version meanwhile.',
  feature_disabled: 'This is switched off on the Service.',
  use_end_session: 'A running analysis is stopped with Terminate.',
  domain_inactive: 'This domain is inactive: it takes no new searches, dataframes or runs. Its records stay readable.',
  domain_exists: 'A domain with this id, or with this id as another name, exists already.',
  display_name_exists: 'Another domain has this display name.',
  domain_in_use: 'This domain still has work tied to it, so it cannot be deactivated.',
  unknown_domain: 'There is no such domain.',
  invalid_host_address: 'The address is not valid. Check it for stray characters.',
  // Service answer 2026-12-27 (S-16, B-76, B-74, B-77).
  session_locked: 'The session is locked. Unlock it first.',
  lock_state_check_failed: 'The Service could not check the lock. Try again.',
  log_not_kept: 'The Service kept no log for this run.',
  log_expired: 'This run’s log is no longer kept.',
  health_unavailable: 'The feed’s state could not be read.',
  unattended_run: 'This window’s run keeps going without you. Stop it in Tasks first, or leave the window open.',
  disconnect_failed: 'Disconnecting failed. Try again.',
  cleanup_enqueue_failed: 'The window could not be closed. Try again.',
  rule_name_reserved: 'This rule name belongs to a built-in rule set. Choose another.',
  relationship_name_reserved: 'A relationship in this rule is a built-in pattern. Rename it.',
  field_not_editable: 'This part of a domain’s profile cannot be changed from a screen.',
  // B-61 (live 2026-12-03): the emergency switch for external access.
  external_access_off: 'External access is turned off.',
  users_only: 'Only a person signed in to Linkx can do that, not a service account.',
};
const SHOW_DETAIL = new Set(['session_limit', 'intake_not_complete', 'invalid_dataframe_filter', 'delivery_failed', 'quick_limit']);

export const getServiceRefusalCode = (input) => {
  const payload = getApiProblemPayload(input);
  const code = String(payload?.code || '').trim();
  if (code) return code;
  const message = String(payload?.message || '').trim();
  if (['session_limit', 'invalid_dataframe_filter', 'domain_not_granted', 'endpoint_admin_only', 'version_conflict', 'feature_disabled'].includes(message)) return message;
  const detail = String(payload?.detail || '').trim();
  if (['alerts_read_all_required', 'session_not_owned', 'password_required', 'domain_not_granted', 'feature_disabled'].includes(detail)) return detail;
  if (payload?.permission) return 'permission';
  return '';
};

export const getServiceRefusalMessage = (input) => {
  const payload = getApiProblemPayload(input);
  const code = getServiceRefusalCode(input);
  if (!code) return '';
  // B-61: { code: "forbidden", permission } words the missing permission.
  if (code === 'forbidden' && payload?.permission) return `Your account lacks the “${String(payload.permission).slice(0, 60)}” permission.`;
  if (code === 'permission') return `Your account lacks the “${String(payload.permission).slice(0, 60)}” permission.`;
  const detail = sanitizeBackendUserMessage(payload?.detail, '');
  if (SHOW_DETAIL.has(code) && detail) return detail;
  // R2-18: which settings were refused.
  if (code === 'sensitive_keys' || code === 'endpoint_admin_only') {
    const fields = [payload?.invalid_fields, payload?.fields].find(Array.isArray) || [];
    const named = fields.filter((field) => typeof field === 'string').slice(0, 6).map((field) => field.slice(0, 60)).join(', ');
    return named ? `${CODE_MESSAGES[code]} (${named})` : CODE_MESSAGES[code];
  }
  if (code === 'domain_inactive') {
    const domain = String(payload?.domain || '').slice(0, 40);
    return domain ? `The domain “${domain}” is inactive: it takes no new searches, dataframes or runs. Its records stay readable.` : CODE_MESSAGES[code];
  }
  if (code === 'display_name_exists' && detail) return `${CODE_MESSAGES[code]} ${detail}`;
  if (code === 'rule_name_reserved' || code === 'relationship_name_reserved') {
    const name = String(payload?.name || '').slice(0, 80);
    return name ? `“${name}”: ${CODE_MESSAGES[code]}` : CODE_MESSAGES[code];
  }
  if (code === 'domain_in_use') {
    // used_by: [{ type, name, detail }] (round 4 §3).
    const KINDS = { default_domain: 'it is the default domain (monitoring, and every request that names none)', alert_runs: 'the parent’s alert runs use it', service_account: 'service account' };
    const uses = (Array.isArray(payload?.used_by) ? payload.used_by : []).slice(0, 6).map((use) => {
      const kind = KINDS[use?.type] || String(use?.type || '').slice(0, 40);
      return use?.type === 'service_account' ? `${kind} ${String(use?.name || '').slice(0, 60)}` : kind;
    }).filter(Boolean);
    return uses.length ? `${CODE_MESSAGES[code]} Used by: ${uses.join('; ')}.` : CODE_MESSAGES[code];
  }
  if (code === 'field_not_editable') {
    const fields = [payload?.invalid_fields, payload?.fields].find(Array.isArray) || [];
    const named = fields.filter((field) => typeof field === 'string').slice(0, 6).map((field) => field.slice(0, 60)).join(', ');
    return named ? `${CODE_MESSAGES[code]} (${named})` : CODE_MESSAGES[code];
  }
  if (code === 'rule_not_available') {
    const rule = String(payload?.rule || '').slice(0, 80);
    return rule ? `The rule “${rule}” is not available for this data. Choose another.` : CODE_MESSAGES[code];
  }
  if (code === 'domain_not_granted') {
    const domain = String(payload?.domain || '').slice(0, 40);
    return `You don’t have access to ${domain ? `the domain “${domain}”` : 'this domain'}.`;
  }
  if (code === 'required_field_removed') {
    const fields = (Array.isArray(payload?.fields) ? payload.fields.flat() : []).filter((field) => typeof field === 'string').slice(0, 8);
    return fields.length ? `${CODE_MESSAGES[code]} (${fields.join(', ').slice(0, 200)})` : CODE_MESSAGES[code];
  }
  if (code === 'configuration_changed' && Array.isArray(payload?.changed) && payload.changed.includes('column_mapping')) {
    return 'The domain’s column mapping has changed since the dataframe was made. Create the dataframe again.';
  }
  if (code === 'configuration_changed') {
    const made = String(payload?.dataframe_domain || '').slice(0, 40);
    return `The dataframe was made under ${made || 'another domain'}. Switch back to it, or create the dataframe again.`;
  }
  // B-77: word by code; else the Service's sentence (detail_text, where
  // detail holds a slug), else detail.
  return CODE_MESSAGES[code] || sanitizeBackendUserMessage(payload?.detail_text, '') || detail || '';
};

// Users admin (/auth/admin/users): the Service answers a refused create or
// update with `400 validation_error` and puts the reason in `detail` (a
// code, a sentence, or a list of fields) or `invalid_fields`. Showing only
// "validation_error" hid the reason; this words it.
const USER_DETAIL_MESSAGES = [
  [/^(username_(taken|exists|already_exists|conflict)|user_(exists|already_exists)|duplicate_username)$/, 'That username is already taken.'],
  [/password/, 'The password does not meet the Service’s password rules.'],
  [/^(invalid|unknown|unsupported)_roles?$|^roles?_/, 'A selected role is not accepted by the Service.'],
  [/^(invalid|unknown|unsupported)_permissions?$|^permissions?_/, 'A selected permission is not accepted by the Service.'],
  [/^(invalid_)?username|^username_/, 'The username is not accepted (3 to 120 letters, digits, or . _ @ : -).'],
  [/display_name/, 'The display name is not accepted.'],
  [/^(cannot|forbidden_to)_.*(superuser|privilege|permission)|escalat/, 'Your account cannot grant that role or those permissions.'],
];
const humanizeCode = (code) => {
  const text = String(code).replace(/[_-]+/g, ' ').trim();
  return text ? `${text.charAt(0).toUpperCase()}${text.slice(1)}.` : '';
};
const fieldName = (item) => {
  if (typeof item === 'string') return item;
  if (!item || typeof item !== 'object') return '';
  const loc = Array.isArray(item.loc) ? item.loc.filter((part) => part !== 'body').join('.') : '';
  return String(item.field || item.name || loc || '').trim();
};
const fieldLabel = (name) => String(name).replace(/_/g, ' ');

// The codes of user and service-account administration (Service answer
// 2026-11-25, B-33). { text, detail: the Service's reason is added }
const USER_CODES = {
  missing_field: { text: 'A required field is missing.', detail: true },
  unknown_field: { text: 'The Service does not know a field that was sent.', detail: true },
  invalid_field: { text: 'A field is not accepted.', detail: true },
  invalid_username: { text: 'The username is not accepted: 3 to 120 letters, digits, or . _ @ : -' },
  password_policy: { text: 'The password does not meet the Service’s password rules.', detail: true },
  invalid_roles: { text: 'A selected role is not accepted by the Service.' },
  permissions_not_assignable: { text: 'Privileges come from the role and cannot be given one by one.' },
  unknown_permissions: { text: 'A selected permission is not accepted by the Service.', detail: true },
  weak_secret: { text: 'The client secret is too weak.', detail: true },
  role_scope_exceeded: { text: 'Your account cannot give that role.' },
  cannot_manage_account: { text: 'Your account cannot change this account.' },
  cannot_grant_permissions: { text: 'Your account cannot give those permissions.', detail: true },
  not_found: { text: 'The account no longer exists.' },
  username_taken: { text: 'That username is already taken.' },
  client_id_taken: { text: 'That client ID is already taken.' },
  self_lockout: { text: 'That would lock you out of your own account.' },
  // Privileges by hand (B-57, live 2026-11-30).
  grants_disabled: { text: 'The Service does not allow privileges by hand.' },
  invalid_grants: { text: 'The privileges by hand were not sent in a form the Service accepts.', detail: true },
  grant_not_grantable: { text: 'That privilege cannot be given or taken by hand.', detail: true },
  grant_role_only: { text: 'That privilege comes with a role only.', detail: true },
  grant_not_held: { text: 'Your account cannot give or take a privilege it does not hold.', detail: true },
  grant_self: { text: 'You cannot change your own privileges.' },
  grant_redundant: { text: 'The role already gives that privilege, or does not give the one taken away.', detail: true },
  grant_requires: { text: 'An added privilege needs another one the account would not hold.', detail: true },
  reason_required: { text: 'Each privilege added or taken away needs a reason.', detail: true },
  invalid_expiry: { text: 'The end date is not accepted.', detail: true },
  grants_on_role_change: { text: 'The level changes: say whether to keep or drop the privileges by hand.' },
};

// conflictText: what an uncoded 409 means where it is asked. The Users panel
// keeps the username wording; Service accounts pass the client ID's
// (settings-C G6, 2026-12-25): the Service answers a duplicate client_id with
// 409 (service-response-2026-11-25.md).
export const getUserAdminErrorMessage = (input, fallback = 'The user could not be saved.', { conflictText = 'That username is already taken.' } = {}) => {
  const payload = getApiProblemPayload(input);
  const status = getApiProblemStatus(input);
  const known = USER_CODES[String(payload?.code || '').trim()];
  if (known) {
    const reason = known.detail && typeof payload.detail === 'string' && /\s/.test(payload.detail.trim()) ? sanitizeBackendUserMessage(payload.detail, '') : '';
    return reason ? `${known.text} ${reason}` : known.text;
  }
  const refusal = getServiceRefusalMessage(input);
  if (refusal && status !== 400) return refusal;
  if (status === 409) return conflictText;
  const detail = payload?.detail;
  const lists = [payload?.invalid_fields, payload?.fields, payload?.errors, Array.isArray(detail) ? detail : null].filter(Array.isArray);
  const names = [...new Set(lists.flat().map(fieldName).filter(Boolean))].slice(0, 6);
  if (typeof detail === 'string' && detail.trim()) {
    const text = detail.trim();
    if (/^[a-z][a-z0-9_:.-]*$/i.test(text)) {
      const worded = USER_DETAIL_MESSAGES.find(([pattern]) => pattern.test(text.toLowerCase()));
      if (worded) return worded[1];
      if (text !== 'validation_error') return `The Service refused it: ${humanizeCode(text)}`;
    } else {
      const shown = sanitizeBackendUserMessage(text, '');
      if (shown) return shown;
    }
  }
  if (detail && typeof detail === 'object' && !Array.isArray(detail)) {
    const keys = Object.keys(detail).slice(0, 6);
    if (keys.length) return `The Service refused these fields: ${keys.map(fieldLabel).join(', ')}.`;
  }
  if (names.length) return `The Service refused these fields: ${names.map(fieldLabel).join(', ')}.`;
  if (status === 400) return `${fallback} The Service said the request was invalid but gave no reason.`;
  return getSharedApiErrorMessage(input, fallback);
};
