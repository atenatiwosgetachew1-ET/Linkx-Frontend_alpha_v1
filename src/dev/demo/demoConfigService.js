// The demo Service's Configuration routes (development only; 2026-12-25,
// coverage sheet configuration-C and the Configuration tabs): Domain
// profiles, the Activity log, the Domains tab's sections and the
// configuration's own routes, answered as the Service answers them (the
// shapes the frontend's readers take), with the privileges the Service checks
// (service-response-b62-b65-audit-2026-12-03.md, C-6) and kept while the page
// lives, so a save shows. Invented data only.
import { DEMO_DOMAINS, DEMO_MAIN_SESSION } from './demoData.js';
import {
  DEFAULT_BANK_MONEY_THRESHOLDS,
  DEFAULT_BANK_NODE_THRESHOLDS,
  DEFAULT_BANK_THRESHOLDS,
  DEFAULT_BANK_TYPOLOGIES,
  DEFAULT_CDR_DURATION_THRESHOLDS,
  DEFAULT_CDR_NODE_THRESHOLDS,
  DEFAULT_CDR_THRESHOLDS,
  DEFAULT_CDR_TYPOLOGIES,
} from '../../features/configuration/lib/configModel.js';
import { DOMAIN_ALIASES } from '../../features/configuration/lib/domainProfile.js';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const ok = (results = {}, status = 200) => json({ message: 'success', results }, status);
const clone = (value) => JSON.parse(JSON.stringify(value));
const now = () => new Date().toISOString();
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const can = (actor, permission) => (actor?.permissions || []).includes(permission);
const forbidden = (permission, detail) => json({ message: 'forbidden', code: 'forbidden', permission, ...(detail ? { detail } : {}) }, 403);
const invalid = (fields, extra = {}) => json({ message: 'invalid_field', code: 'invalid_field', invalid_fields: fields, ...extra }, 400);
const conflict = (current) => json({ message: 'version_conflict', code: 'version_conflict', current }, 409);
// An old version sent: refused. No version sent: the Service takes the save.
const stale = (body, versionId) => isObject(body) && 'version_id' in body && body.version_id !== versionId;
const limitOf = (query, fallback = 50, max = 100) => Math.max(1, Math.min(max, Number.parseInt(query.get('limit'), 10) || fallback));
const NAME = /^[A-Za-z0-9_]+$/;
const COLUMN = /^[A-Za-z0-9_.-]{1,128}$/;
const ID = /^[A-Za-z0-9_.:-]{1,128}$/;

/* ── Rule sets and domains ────────────────────────────────────────────── */

// Invented rule sets: what each needs (groups of alternatives) and produces.
const RULE_SETS = [
  { name: 'bank transactions', required_fields: [['ACCOUNTNO'], ['BENACCOUNTNO'], ['AMOUNTINBIRR', 'AMOUNT'], ['TRANSACTIONDATE'], ['BENBANKCODE']], relationships: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE', 'CIRCULAR_FLOW'] },
  { name: 'microfinance', required_fields: [['MEMBERID'], ['LOANACCOUNT'], ['AMOUNT'], ['TRANSACTIONDATE']], relationships: ['GROUP_LENDING_LOOP', 'RAPID_REPAYMENT'] },
  { name: 'insurance', required_fields: [['CLAIMANTID'], ['POLICYNO'], ['CLAIMAMOUNT'], ['CLAIMDATE']], relationships: ['SHARED_CLAIMANT', 'REPEAT_CLAIM'] },
  { name: 'call data records', required_fields: [['CALLER'], ['CALLEE'], ['CALLDATE'], ['DURATION', 'DURATION_SECONDS']], relationships: ['STAR_PATTERN', 'CALL_RELAY', 'SIM_BOX_DISTRIBUTION'] },
  { name: 'social media', required_fields: [['ACCOUNT_ID'], ['LINKED_ACCOUNT_ID']], relationships: ['SHARED_DEVICE', 'FOLLOW_RING'] },
];
const CANONICAL_EXTRA = { 'bank transactions': ['CHANNEL'], 'call data records': ['CELLID'] };
const canonicalOf = (set) => [...new Set([...set.required_fields.flat(), ...(CANONICAL_EXTRA[set.name] || [])])];
const ruleSetOf = (name) => RULE_SETS.find((set) => set.name === name) || null;

// How a domain's records become a graph: source, target, link, node, date.
const GRAPH = {
  'bank transactions': ['ACCOUNTNO', 'BENACCOUNTNO', 'TRANSFERRED_TO', 'Account', 'TRANSACTIONDATE'],
  microfinance: ['MEMBERID', 'LOANACCOUNT', 'REPAID_TO', 'Member', 'TRANSACTIONDATE'],
  insurance: ['CLAIMANTID', 'POLICYNO', 'CLAIMED_ON', 'Claimant', 'CLAIMDATE'],
  'call data records': ['CALLER', 'CALLEE', 'CALLED', 'Subscriber', 'CALLDATE'],
  'social media': ['ACCOUNT_ID', 'LINKED_ACCOUNT_ID', 'LINKED_TO', 'Profile', 'CREATED_AT'],
};
const builtInProfile = (domain) => {
  const id = domain.domain_id;
  const [source, target, relationship, label, date] = GRAPH[domain.rule_set] || GRAPH['bank transactions'];
  return {
    display_name: domain.display_name, description: domain.description, rule_set: domain.rule_set,
    default_source_col: source, default_target_col: target, default_relationship: relationship, neo4j_node_label: label, date_column: date,
    storage_databases: [`demo_${id}_db`, `demo_${id}_archive`], active_storage_database: `demo_${id}_db`,
    storage_tables: [`${id}_transactions`, `${id}_daily`], active_storage_tables: [`${id}_transactions`],
    storage_path: `/demo/landing/${id}`,
  };
};
// What may be changed and how (round 4 §3, the types domainProfilesApi reads).
const EDITABLE = () => ({
  display_name: { type: 'text', max_length: 120, required: true },
  description: { type: 'text', max_length: 1000 },
  rule_set: { type: 'text', allowed: RULE_SETS.map((set) => set.name), required: true },
  default_source_col: { type: 'name', required: true },
  default_target_col: { type: 'name', required: true },
  default_relationship: { type: 'name', required: true },
  neo4j_node_label: { type: 'name', required: true },
  date_column: { type: 'name' },
  storage_databases: { type: 'names', max_items: 10 },
  active_storage_database: { type: 'name' },
  storage_tables: { type: 'names', max_items: 20 },
  active_storage_tables: { type: 'names', max_items: 20 },
  storage_path: { type: 'text', max_length: 300 },
});
const NOT_EDITABLE = ['domain_id', 'relationships'];
const COPIED = ['thresholds', 'scoring', 'entity_lists', 'presets', 'columns', 'column_mapping'];

/* ── Thresholds, score lineage and the sections, by kind of domain ─────── */

const kindOfRuleSet = (name) => (name === 'call data records' ? 'cdr' : ['insurance', 'social media'].includes(name) ? 'open' : 'bank');
const OPEN_KEYS = {
  insurance: { claim_min_amount: { type: 'number', min: 0, default: 1000 }, repeat_claim_days: { type: 'integer', min: 1, max: 365, default: 30 } },
  'social media': { shared_device_min_accounts: { type: 'integer', min: 2, max: 100, default: 3 } },
};
const PRESETS = {
  bank: {
    strict: { global_min_anomaly_amount: 50, fund_flow_min_amount: 100, smurfing_min_tx_count: 2, hub_spoke_min_counterparties: 2 },
    balanced: { global_min_anomaly_amount: 100, fund_flow_min_amount: 200, smurfing_min_tx_count: 3, hub_spoke_min_counterparties: 3 },
    lenient: { global_min_anomaly_amount: 500, fund_flow_min_amount: 1000, smurfing_min_tx_count: 5, hub_spoke_min_counterparties: 5 },
  },
  cdr: {
    strict: { frequent_contact_min_calls: 3, fan_out_min_targets: 10, wangiri_min_calls: 2 },
    balanced: { frequent_contact_min_calls: 5, fan_out_min_targets: 15, wangiri_min_calls: 3 },
    lenient: { frequent_contact_min_calls: 8, fan_out_min_targets: 25, wangiri_min_calls: 5 },
  },
  open: {},
};
const PROFILE_COLUMNS = {
  bank: { fetch_columns: ['ACCOUNTNO', 'BENACCOUNTNO', 'AMOUNTINBIRR', 'TRANSACTIONDATE', 'CHANNEL'], search_columns_strict: ['ACCOUNTNO', 'BENACCOUNTNO'], search_columns_fuzzy: ['FULLNAME'] },
  cdr: { fetch_columns: ['CALLER', 'CALLEE', 'CALLDATE', 'DURATION', 'CELLID'], search_columns_strict: ['CALLER', 'CALLEE'], search_columns_fuzzy: [] },
  open: { fetch_columns: ['ACCOUNT_ID', 'LINKED_ACCOUNT_ID', 'CREATED_AT'], search_columns_strict: ['ACCOUNT_ID'], search_columns_fuzzy: [] },
};
const PROFILE_MAPPING = {
  bank: { SENDER_ACCOUNT: 'ACCOUNTNO', RECEIVER_ACCOUNT: 'BENACCOUNTNO', AMOUNT_ETB: 'AMOUNTINBIRR', TX_DATE: 'TRANSACTIONDATE' },
  cdr: { A_NUMBER: 'CALLER', B_NUMBER: 'CALLEE', START_TIME: 'CALLDATE' },
  open: {},
};
const COLUMN_KEYS = ['fetch_columns', 'search_columns_strict', 'search_columns_fuzzy'];

/* ── The page's state ─────────────────────────────────────────────────── */

let state = null;
const S = () => {
  if (state) return state;
  const domains = DEMO_DOMAINS.map((domain) => ({ ...clone(domain), profile_version_id: null }));
  const profiles = new Map(domains.map((domain) => {
    const builtIn = builtInProfile(domain);
    return [domain.domain_id, { builtIn, fields: clone(builtIn), origins: Object.fromEntries(Object.keys(builtIn).map((key) => [key, 'file'])), version_id: null, updated_by: '', updated_at: '', history: [] }];
  }));
  // Bank: two versions a superuser saved, so the masthead, the origin badges
  // and Back to built in can be shown.
  const bank = profiles.get('bank');
  bank.fields.storage_tables = ['bank_transactions', 'bank_daily', 'bank_branch_extract'];
  bank.fields.description = 'Banking and financial transaction monitoring, demo branches only.';
  Object.assign(bank.origins, { storage_tables: 'superuser', description: 'superuser' });
  Object.assign(bank, { version_id: 2, updated_by: 'demo.super', updated_at: '2026-12-02T10:15:00Z' });
  bank.history = [
    { version_id: 2, updated_by: 'demo.super', created_at: '2026-12-02T10:15:00Z', action: 'changed', changed: { description: [bank.builtIn.description, bank.fields.description] }, reason: null },
    { version_id: 1, updated_by: 'demo.super', created_at: '2026-11-27T15:40:00Z', action: 'changed', changed: { storage_tables: [bank.builtIn.storage_tables, bank.fields.storage_tables] }, reason: null },
  ];
  domains.find((domain) => domain.domain_id === 'bank').profile_version_id = 2;
  state = {
    domains, profiles,
    thresholds: new Map(), lineage: new Map(), sections: new Map(),
    cleanups: demoCleanupRows(), cleanupSeq: 0,
    policy: { idle_warning_ms: 13 * 60000, idle_lock_ms: 15 * 60000, max_idle_timeout_ms: 30 * 60000, lock_requires_reauth: true },
    saved: new Map(), // session id -> configuration values saved while the page lives
  };
  return state;
};
// For tests: everything back as on a fresh page.
export const resetDemoConfigService = () => { state = null; };

const domainOf = (id) => S().domains.find((domain) => domain.domain_id === id) || null;
// A domain the demo knows, created ones too (for the session's domain switch).
export const demoDomainKnown = (id) => Boolean(domainOf(id));
const kindOf = (id) => kindOfRuleSet(domainOf(id)?.rule_set);
const ruleSetsAnswer = () => RULE_SETS.map((set) => ({ ...clone(set), canonical_fields: canonicalOf(set), domains: S().domains.filter((domain) => domain.rule_set === set.name).map((domain) => domain.domain_id) }));
const unknownDomain = (id) => json({ message: 'domain_not_found', code: 'domain_not_found', domain: String(id || '').slice(0, 40) }, 404);

const profileBody = (id) => {
  const domain = domainOf(id);
  const kept = S().profiles.get(id);
  return {
    domain_id: id, active: domain.active, origin: domain.origin, version_id: kept.version_id,
    profile: { ...clone(kept.fields), relationships: ruleSetOf(kept.fields.rule_set)?.relationships || [] },
    editable: EDITABLE(), origins: { ...kept.origins }, not_editable: NOT_EDITABLE,
    updated_by: kept.updated_by, updated_at: kept.updated_at,
  };
};
const domainItem = (id) => clone(domainOf(id));
const syncDomain = (id) => {
  const domain = domainOf(id);
  const { fields, version_id: versionId } = S().profiles.get(id);
  Object.assign(domain, { display_name: fields.display_name, description: fields.description, rule_set: fields.rule_set, profile_version_id: versionId });
};
const record = (kept, actor, entry) => {
  kept.version_id = (Number(kept.version_id) || 0) + 1;
  kept.updated_by = actor.username;
  kept.updated_at = now();
  kept.history.unshift({ version_id: kept.version_id, updated_by: kept.updated_by, created_at: kept.updated_at, reason: null, ...entry });
};

// A profile's values -> the fields refused ([] when fine) and the refusal.
const profileRefusal = (id, changes, after) => {
  const editable = EDITABLE();
  const notEditable = Object.keys(changes).filter((key) => !(key in editable) || NOT_EDITABLE.includes(key));
  if (notEditable.length) return json({ message: 'field_not_editable', code: 'field_not_editable', invalid_fields: notEditable }, 400);
  const bad = Object.keys(changes).filter((key) => {
    const value = after[key];
    const meta = editable[key];
    if (changes[key] === null) return domainOf(id).origin !== 'builtin';
    if (meta.type === 'names') return !Array.isArray(value) || value.length > meta.max_items || value.some((item) => typeof item !== 'string' || !NAME.test(item));
    if (typeof value !== 'string') return true;
    if (meta.required && !value.trim()) return true;
    if (meta.max_length && value.length > meta.max_length) return true;
    if (meta.allowed && !meta.allowed.includes(value)) return true;
    return meta.type === 'name' && value !== '' && !NAME.test(value);
  });
  if (after.active_storage_database && !after.storage_databases.includes(after.active_storage_database)) bad.push('active_storage_database');
  if (after.active_storage_tables.some((table) => !after.storage_tables.includes(table))) bad.push('active_storage_tables');
  if (bad.length) return invalid([...new Set(bad)]);
  const name = String(after.display_name).trim().toLowerCase();
  if ('display_name' in changes && S().domains.some((domain) => domain.domain_id !== id && domain.display_name.trim().toLowerCase() === name)) {
    return json({ message: 'display_name_exists', code: 'display_name_exists', invalid_fields: ['display_name'] }, 409);
  }
  return null;
};

const domainsRoute = (pathname, method, query, body, actor) => {
  if (pathname === '/domains' && method === 'GET') return can(actor, 'config:read') ? ok(S().domains.map(clone)) : forbidden('config:read');
  if (pathname === '/rule-sets') return can(actor, 'config:read') ? ok({ rule_sets: ruleSetsAnswer() }) : forbidden('config:read');
  if (pathname === '/domains' && method === 'POST') return createDomainRoute(body, actor);
  const match = pathname.match(/^\/domains\/([^/]+)\/(profile|profile\/history|activate|deactivate)$/);
  if (!match) return null;
  if (!can(actor, 'domains:manage')) return forbidden('domains:manage', 'Domain profiles are changed by a superuser.');
  const id = decodeURIComponent(match[1]);
  const kept = S().profiles.get(id);
  if (!kept) return unknownDomain(id);
  const part = match[2];
  if (part === 'profile/history') return ok({ history: kept.history.slice(0, limitOf(query)) });
  if (part === 'profile' && method === 'GET') return ok(profileBody(id));
  if (part === 'profile' && method === 'PATCH') {
    if (stale(body, kept.version_id)) return conflict(profileBody(id));
    const { version_id: _version, dry_run: dryRun, ...changes } = isObject(body) ? body : {};
    const after = { ...kept.fields, ...Object.fromEntries(Object.entries(changes).map(([key, value]) => [key, value === null ? kept.builtIn[key] : value])) };
    const refused = profileRefusal(id, changes, after);
    if (refused) return refused;
    const changed = Object.fromEntries(Object.keys(changes).filter((key) => JSON.stringify(after[key]) !== JSON.stringify(kept.fields[key])).map((key) => [key, [kept.fields[key], after[key]]]));
    const warnings = changed.rule_set ? [{ code: 'rule_set_changed', from: changed.rule_set[0], to: changed.rule_set[1] }] : [];
    if (dryRun) return ok({ dry_run: true, changed, warnings });
    if (Object.keys(changed).length) {
      Object.keys(changed).forEach((key) => {
        kept.fields[key] = clone(after[key]);
        kept.origins[key] = changes[key] === null ? 'file' : 'superuser';
      });
      record(kept, actor, { action: 'changed', changed });
      syncDomain(id);
    }
    return ok({ ...profileBody(id), changed, warnings });
  }
  if ((part === 'activate' || part === 'deactivate') && method === 'POST') {
    const reason = String(body?.reason || '').replace(/\s+/g, ' ').trim();
    if (!reason || reason.length > 500) return invalid(['reason'], reason.length > 500 ? { max: 500 } : {});
    const turnOn = part === 'activate';
    // The default domain cannot be switched off (round 4 §3): what uses it is named.
    if (!turnOn && id === 'bank') return json({ message: 'domain_in_use', code: 'domain_in_use', domain: id, used_by: [{ type: 'default_domain' }, { type: 'alert_runs' }] }, 409);
    const domain = domainOf(id);
    if (domain.active !== turnOn) {
      domain.active = turnOn;
      record(kept, actor, { action: turnOn ? 'activated' : 'deactivated', changed: { active: [!turnOn, turnOn] }, reason });
      syncDomain(id);
    }
    return ok({ domain: domainItem(id) });
  }
  return json({ message: 'method_not_allowed', code: 'method_not_allowed' }, 405);
};

function createDomainRoute(body, actor) {
  if (!can(actor, 'domains:manage')) return forbidden('domains:manage', 'Domains are created by a superuser.');
  const draft = isObject(body) ? body : {};
  const id = String(draft.domain_id || '');
  if (!/^[a-z0-9_]{2,40}$/.test(id)) return invalid(['domain_id']);
  if (domainOf(id) || DOMAIN_ALIASES.includes(id)) return json({ message: 'domain_exists', code: 'domain_exists', invalid_fields: ['domain_id'] }, 409);
  const displayName = String(draft.display_name || '').replace(/\s+/g, ' ').trim();
  const description = String(draft.description || '').trim();
  const bad = [
    ...(!displayName || displayName.length > 120 ? ['display_name'] : []),
    ...(description.length > 1000 ? ['description'] : []),
    ...(ruleSetOf(draft.rule_set) ? [] : ['rule_set']),
  ];
  const source = domainOf(String(draft.copy_from || ''));
  if (!source || source.rule_set !== draft.rule_set) bad.push('copy_from');
  if (bad.length) return invalid(bad);
  if (S().domains.some((domain) => domain.display_name.trim().toLowerCase() === displayName.toLowerCase())) {
    return json({ message: 'display_name_exists', code: 'display_name_exists', invalid_fields: ['display_name'] }, 409);
  }
  const fields = { ...clone(S().profiles.get(source.domain_id).fields), display_name: displayName, description, rule_set: draft.rule_set };
  const item = { domain_id: id, display_name: displayName, description, active: true, origin: 'created', rule_set: draft.rule_set, profile_version_id: draft.dry_run ? null : 1 };
  const answer = { domain: item, profile: fields, copied: COPIED, copied_from: source.domain_id };
  if (draft.dry_run) return ok({ dry_run: true, ...answer });
  S().domains.push(item);
  const at = now();
  S().profiles.set(id, {
    builtIn: clone(fields), fields, origins: Object.fromEntries(Object.keys(fields).map((key) => [key, 'superuser'])),
    version_id: 1, updated_by: actor.username, updated_at: at,
    history: [{ version_id: 1, updated_by: actor.username, created_at: at, action: 'created', changed: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, [null, value]])), reason: null }],
  });
  // What it starts as a copy of: the domain's settings, each from version 1.
  const copyState = (map, make) => {
    const from = make(source.domain_id);
    map.set(id, { ...clone({ ...from, history: [] }), version_id: 1, updated_by: actor.username, updated_at: at, history: [] });
  };
  copyState(S().thresholds, thresholdState);
  copyState(S().lineage, lineageState);
  ['sensitivity', 'columns', 'mapping'].forEach((section) => {
    const from = sectionState(source.domain_id, section);
    S().sections.set(`${id}|${section}`, { ...clone({ ...from, history: [] }), version_id: 1, updated_by: actor.username, updated_at: at, history: [] });
  });
  return ok(answer, 201);
}

/* ── Thresholds and score lineage (B-9) ───────────────────────────────── */

function thresholdState(id) {
  const map = S().thresholds;
  if (!map.has(id)) {
    const kind = kindOf(id);
    const keys = OPEN_KEYS[domainOf(id)?.rule_set] || null;
    const config = kind === 'cdr' ? clone(DEFAULT_CDR_THRESHOLDS) : kind === 'open' ? Object.fromEntries(Object.entries(keys || {}).map(([key, meta]) => [key, meta.default])) : clone(DEFAULT_BANK_THRESHOLDS);
    const seeded = id === 'bank';
    map.set(id, {
      config, keys, version_id: seeded ? 3 : 1, updated_by: 'demo.admin', updated_at: seeded ? '2026-12-01T08:00:00Z' : '2026-11-20T08:00:00Z',
      history: seeded
        ? [
          { version_id: 3, updated_by: 'demo.admin', created_at: '2026-12-01T08:00:00Z', config: PRESETS.bank.balanced },
          { version_id: 2, updated_by: 'demo.admin', created_at: '2026-11-24T09:30:00Z', config: PRESETS.bank.strict },
        ]
        : [],
    });
  }
  return map.get(id);
}
const thresholdBody = (kept) => ({ config: clone(kept.config), version_id: kept.version_id, updated_by: kept.updated_by, updated_at: kept.updated_at, ...(kept.keys ? { keys: clone(kept.keys), closed: false } : {}) });
const setThresholds = (kept, values, actor) => {
  Object.assign(kept.config, values);
  kept.version_id += 1;
  kept.updated_by = actor.username;
  kept.updated_at = now();
  kept.history.unshift({ version_id: kept.version_id, updated_by: kept.updated_by, created_at: kept.updated_at, config: clone(values) });
};

function lineageState(id) {
  const map = S().lineage;
  if (!map.has(id)) {
    const cdr = kindOf(id) === 'cdr';
    map.set(id, {
      config: {
        domain_id: id,
        base_scores: clone(cdr ? DEFAULT_CDR_TYPOLOGIES : DEFAULT_BANK_TYPOLOGIES),
        node_thresholds: clone(cdr ? DEFAULT_CDR_NODE_THRESHOLDS : DEFAULT_BANK_NODE_THRESHOLDS),
        ...(cdr
          ? { duration_thresholds: DEFAULT_CDR_DURATION_THRESHOLDS.map((row) => ({ min_seconds: row.min_seconds ?? row.min_amount, add_points: row.add_points })) }
          : { money_thresholds: clone(DEFAULT_BANK_MONEY_THRESHOLDS) }),
      },
      version_id: 1, updated_by: 'demo.admin', updated_at: '2026-11-20T08:00:00Z',
      history: [{ version_id: 1, updated_by: 'demo.admin', created_at: '2026-11-20T08:00:00Z', config: { first: 'as built in' } }],
    });
  }
  return map.get(id);
}
const lineageBody = (kept) => ({ config: clone(kept.config), version_id: kept.version_id, updated_by: kept.updated_by, updated_at: kept.updated_at });
const finite = (value) => typeof value === 'number' && Number.isFinite(value);
const tiersOk = (rows, minKey) => Array.isArray(rows) && rows.length <= 20 && rows.every((row) => isObject(row) && finite(row[minKey]) && finite(row.add_points));

const thresholdsRoute = (pathname, method, query, body, actor) => {
  const paths = ['/rule-thresholds', '/rule-thresholds/history', '/config/score-lineage', '/config/score-lineage/history'];
  if (!paths.includes(pathname)) return null;
  const domain = String((method === 'GET' ? query.get('domain') : body?.domain) || 'bank');
  if (!domainOf(domain)) return unknownDomain(domain);
  const lineage = pathname.startsWith('/config/');
  const kept = lineage ? lineageState(domain) : thresholdState(domain);
  const answer = () => (lineage ? lineageBody(kept) : thresholdBody(kept));
  if (pathname.endsWith('/history')) {
    if (!can(actor, 'users:manage')) return forbidden('users:manage');
    return json({ message: 'success', results: kept.history.slice(0, limitOf(query)) });
  }
  if (method === 'GET') return can(actor, 'config:read') ? ok(answer()) : forbidden('config:read');
  if (method !== 'POST') return json({ message: 'method_not_allowed', code: 'method_not_allowed' }, 405);
  if (!can(actor, 'users:manage')) return forbidden('users:manage', 'Thresholds and scoring are changed by an administrator.');
  if (stale(body, kept.version_id)) return conflict(answer());
  if (lineage) {
    const cdr = kindOf(domain) === 'cdr';
    const scores = isObject(body?.base_scores) ? body.base_scores : null;
    const bad = [
      ...(!scores || Object.values(scores).some((value) => !finite(value) || value < 0 || value > 100) ? ['base_scores'] : []),
      ...(tiersOk(body?.node_thresholds, 'min_nodes') ? [] : ['node_thresholds']),
      ...(cdr ? (tiersOk(body?.duration_thresholds, 'min_seconds') ? [] : ['duration_thresholds']) : (tiersOk(body?.money_thresholds, 'min_amount') ? [] : ['money_thresholds'])),
    ];
    if (bad.length) return invalid(bad);
    const tiersKey = cdr ? 'duration_thresholds' : 'money_thresholds';
    kept.config = { domain_id: domain, base_scores: clone(scores), node_thresholds: clone(body.node_thresholds), [tiersKey]: clone(body[tiersKey]) };
    kept.version_id += 1;
    kept.updated_by = actor.username;
    kept.updated_at = now();
    kept.history.unshift({ version_id: kept.version_id, updated_by: kept.updated_by, created_at: kept.updated_at, config: clone(kept.config) });
    return ok(answer());
  }
  const { domain: _domain, version_id: _version, ...values } = isObject(body) ? body : {};
  const open = Boolean(kept.keys);
  const errors = Object.entries(values).flatMap(([key, value]) => {
    const known = key in kept.config;
    if (!known && !(open && /^[a-z][a-z0-9_]{0,79}$/.test(key))) return [{ field: key, message: 'Not a threshold of this domain.' }];
    if (known && typeof kept.config[key] === 'boolean') return typeof value === 'boolean' ? [] : [{ field: key, message: 'Expected on or off.' }];
    if (!finite(value)) return [{ field: key, message: 'Expected a number.' }];
    const meta = kept.keys?.[key];
    if (meta?.type === 'integer' && !Number.isInteger(value)) return [{ field: key, message: 'Expected a whole number.' }];
    if (meta && ((meta.min != null && value < meta.min) || (meta.max != null && value > meta.max))) return [{ field: key, message: `Between ${meta.min ?? '…'} and ${meta.max ?? '…'}.` }];
    return value < 0 ? [{ field: key, message: 'At least 0.' }] : [];
  });
  if (errors.length) return json({ message: 'validation_error', code: 'invalid_field', invalid_fields: errors.map((error) => error.field), errors }, 400);
  if (Object.keys(values).length) setThresholds(kept, values, actor);
  return ok(answer());
};

/* ── A domain's sections: sensitivity, columns, column mapping (B-44) ──── */

function sectionState(id, section) {
  const key = `${id}|${section}`;
  const map = S().sections;
  if (!map.has(key)) {
    const seeded = id === 'bank';
    const base = { version_id: 1, updated_by: 'demo.admin', updated_at: '2026-11-20T08:00:00Z', history: [] };
    if (section === 'sensitivity') {
      map.set(key, seeded
        ? { ...base, version_id: 2, updated_at: '2026-12-01T08:00:00Z', preset: 'balanced', history: [
          { version_id: 2, updated_by: 'demo.admin', created_at: '2026-12-01T08:00:00Z', preset: 'balanced', threshold_version_id: 3 },
          { version_id: 1, updated_by: 'demo.admin', created_at: '2026-11-24T09:30:00Z', preset: 'strict', threshold_version_id: 2 },
        ] }
        : { ...base, preset: Object.keys(PRESETS[kindOf(id)]).length ? 'balanced' : '' });
    } else if (section === 'columns') {
      const admin = seeded ? { search_columns_fuzzy: ['FULLNAME', 'BENFULLNAME'] } : {};
      map.set(key, { ...base, ...(seeded ? { version_id: 4, updated_at: '2026-12-01T08:00:00Z' } : {}), admin, history: seeded ? [
        { version_id: 4, updated_by: 'demo.admin', created_at: '2026-12-01T08:00:00Z', config: admin },
        { version_id: 3, updated_by: 'demo.admin', created_at: '2026-11-22T11:00:00Z', config: { fetch_columns: null } },
      ] : [] });
    } else {
      const adjustments = seeded ? { PAYER_ACCOUNT: 'ACCOUNTNO' } : {};
      map.set(key, { ...base, ...(seeded ? { version_id: 3, updated_at: '2026-12-01T08:00:00Z' } : {}), adjustments, history: seeded ? [
        { version_id: 3, updated_by: 'demo.admin', created_at: '2026-12-01T08:00:00Z', config: adjustments },
        { version_id: 2, updated_by: 'demo.admin', created_at: '2026-11-21T10:00:00Z', config: { OLD_COLUMN: null } },
      ] : [] });
    }
  }
  return map.get(key);
}
const presetsOf = (id) => PRESETS[kindOf(id)] || {};
const managedKeys = (id) => [...new Set(Object.values(presetsOf(id)).flatMap(Object.keys))];
const sameValue = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sectionBody = (id, section) => {
  const kept = sectionState(id, section);
  const common = { version_id: kept.version_id, domain: id, section, enforced: true, updated_by: kept.updated_by, updated_at: kept.updated_at };
  if (section === 'sensitivity') {
    const thresholds = thresholdState(id).config;
    const keys = managedKeys(id);
    const applied = presetsOf(id)[kept.preset] || {};
    return { ...common, preset: kept.preset, available_presets: clone(presetsOf(id)), managed_keys: keys,
      thresholds: Object.fromEntries(keys.map((key) => [key, thresholds[key]])),
      modified_since_applied: Object.keys(applied).filter((key) => !sameValue(thresholds[key], applied[key])) };
  }
  if (section === 'columns') {
    const profile = PROFILE_COLUMNS[kindOf(id)];
    const columns = Object.fromEntries(COLUMN_KEYS.map((key) => [key, clone(kept.admin[key] ?? profile[key])]));
    return { ...common, columns, origins: Object.fromEntries(COLUMN_KEYS.map((key) => [key, key in kept.admin ? 'admin' : 'profile'])), admin: clone(kept.admin), profile: clone(profile) };
  }
  const profile = PROFILE_MAPPING[kindOf(id)];
  const mapping = { ...profile };
  Object.entries(kept.adjustments).forEach(([source, target]) => { if (target) mapping[source] = target; else delete mapping[source]; });
  const set = ruleSetOf(domainOf(id).rule_set) || RULE_SETS[0];
  const targets = new Set(Object.values(mapping));
  return { ...common, column_mapping: mapping,
    origins: Object.fromEntries(Object.keys(mapping).map((source) => [source, source in kept.adjustments ? 'admin' : 'profile'])),
    admin_adjustments: clone(kept.adjustments), profile: clone(profile), canonical_fields: canonicalOf(set), required_fields: clone(set.required_fields),
    unmapped_required: set.required_fields.filter((group) => !group.some((field) => targets.has(field))) };
};
const bump = (kept, actor, entry) => {
  kept.version_id += 1;
  kept.updated_by = actor.username;
  kept.updated_at = now();
  kept.history.unshift({ version_id: kept.version_id, updated_by: kept.updated_by, created_at: kept.updated_at, ...entry });
};
const applyPreset = (id, name, actor) => {
  const thresholds = thresholdState(id);
  setThresholds(thresholds, clone(presetsOf(id)[name]), actor);
  const kept = sectionState(id, 'sensitivity');
  kept.preset = name;
  bump(kept, actor, { preset: name, threshold_version_id: thresholds.version_id });
};

const sectionsRoute = (pathname, method, query, body, actor) => {
  if (pathname !== '/domain-config' && pathname !== '/domain-config/reset' && pathname !== '/domain-config/history') return null;
  const section = String((method === 'GET' ? query.get('section') : body?.section) || '');
  // Presentation (B-23, B-24) is answered beside this, in demoService.js.
  if (!['sensitivity', 'columns', 'mapping'].includes(section)) return null;
  const id = String((method === 'GET' ? query.get('domain') : body?.domain) || 'bank');
  if (!domainOf(id)) return unknownDomain(id);
  const kept = sectionState(id, section);
  if (pathname === '/domain-config/history') {
    if (!can(actor, 'users:manage')) return forbidden('users:manage');
    return json({ results: kept.history.slice(0, limitOf(query)) });
  }
  if (method === 'GET') return can(actor, 'config:read') ? json({ state: sectionBody(id, section) }) : forbidden('config:read');
  if (method !== 'POST') return json({ message: 'method_not_allowed', code: 'method_not_allowed' }, 405);
  if (!can(actor, 'users:manage')) return forbidden('users:manage', 'A domain’s shared settings are changed by an administrator.');
  if (stale(body, kept.version_id)) return conflict({ state: sectionBody(id, section) });
  const answer = (warnings = []) => json({ state: sectionBody(id, section), ...(warnings.length ? { warnings } : {}) });
  if (pathname === '/domain-config/reset') {
    if (section === 'sensitivity') {
      if (!presetsOf(id).balanced) return invalid(['preset']);
      applyPreset(id, 'balanced', actor);
      return answer();
    }
    if (section === 'columns') {
      const keys = Array.isArray(body?.keys) ? body.keys.filter((key) => COLUMN_KEYS.includes(key)) : COLUMN_KEYS;
      keys.forEach((key) => delete kept.admin[key]);
      bump(kept, actor, { config: Object.fromEntries(keys.map((key) => [key, null])) });
      return answer();
    }
    const before = sectionBody(id, 'mapping').unmapped_required;
    const sources = Array.isArray(body?.sources) ? body.sources : Object.keys(kept.adjustments);
    sources.forEach((source) => delete kept.adjustments[source]);
    bump(kept, actor, { config: Object.fromEntries(sources.map((source) => [source, null])) });
    return answer(lostGroups(before, sectionBody(id, 'mapping').unmapped_required));
  }
  if (section === 'sensitivity') {
    const name = String(body?.preset || '');
    if (!presetsOf(id)[name]) return invalid(['preset']);
    if (body?.dry_run) {
      const current = thresholdState(id).config;
      const values = presetsOf(id)[name];
      return json({ dry_run: true, changed: Object.fromEntries(Object.keys(values).filter((key) => !sameValue(current[key], values[key])).map((key) => [key, [current[key], values[key]]])) });
    }
    applyPreset(id, name, actor);
    return answer();
  }
  if (section === 'columns') {
    const lists = isObject(body?.columns) ? body.columns : {};
    const bad = Object.entries(lists).filter(([key, list]) => !COLUMN_KEYS.includes(key) || (list !== null && (!Array.isArray(list) || list.length > 200 || list.some((name) => typeof name !== 'string' || !COLUMN.test(name))))).map(([key]) => key);
    if (bad.length || !Object.keys(lists).length) return invalid(bad.length ? bad : ['columns']);
    Object.entries(lists).forEach(([key, list]) => { if (list === null) delete kept.admin[key]; else kept.admin[key] = clone(list); });
    bump(kept, actor, { config: clone(lists) });
    return answer();
  }
  const rows = isObject(body?.column_mapping) ? body.column_mapping : {};
  const canonical = canonicalOf(ruleSetOf(domainOf(id).rule_set) || RULE_SETS[0]);
  const bad = Object.entries(rows).filter(([source, target]) => !COLUMN.test(source) || (target !== null && !canonical.includes(target))).map(([source]) => source);
  if (bad.length || !Object.keys(rows).length) return invalid(bad.length ? bad.slice(0, 10) : ['column_mapping']);
  const before = sectionBody(id, 'mapping').unmapped_required;
  Object.entries(rows).forEach(([source, target]) => { kept.adjustments[source] = target; });
  bump(kept, actor, { config: clone(rows) });
  return answer(lostGroups(before, sectionBody(id, 'mapping').unmapped_required));
};
// Required groups that lost their last source with this change (C7, 5).
const lostGroups = (before, after) => after.filter((group) => !before.some((old) => sameValue(old, group))).map((group) => ({ fields: group }));

/* ── Activity log: session cleanups (users:manage) ────────────────────── */

const CLEANUP_TYPES = ['session', 'session_tree', 'window', 'run', 'neo4j_session'];
function demoCleanupRows() {
  const rows = [
    { id: 'c3', created_at: '2026-12-01T08:10:00Z', session_id: '2_700100', cleanup_type: 'window', status: 'succeeded', session: { owner_user_id: 4 }, artifacts: { count: 6, deleted_count: 6 } },
    { id: 'c2', created_at: '2026-11-30T17:45:00Z', session_id: '700099', cleanup_type: 'session_tree', status: 'succeeded', session: { owner_user_id: 3 }, artifacts: { count: 14, deleted_count: 14 } },
    { id: 'c1', created_at: '2026-11-30T12:05:00Z', session_id: '1_700098', cleanup_type: 'neo4j_session', status: 'failed', session: { owner_user_id: 4 }, artifacts: { count: 3, deleted_count: 1 }, error_message: 'The graph database was busy; try again.' },
  ];
  // Older ones, enough for a few pages.
  for (let index = 0; index < 24; index += 1) {
    const failed = index % 7 === 3;
    const count = 2 + ((index * 5) % 13);
    rows.push({
      id: `c0-${index}`, created_at: new Date(Date.UTC(2026, 10, 30, 6) - index * 5 * 3600000).toISOString(),
      session_id: `${(index % 3) + 1}_7000${String(70 + index).padStart(2, '0')}`, cleanup_type: CLEANUP_TYPES[index % CLEANUP_TYPES.length],
      status: failed ? 'failed' : 'succeeded', session: { owner_user_id: index % 2 ? 3 : 4 },
      artifacts: { count, deleted_count: failed ? Math.floor(count / 2) : count },
      ...(failed ? { error_message: 'The storage did not answer within the time allowed.' } : {}),
    });
  }
  return rows;
}
// What a cleanup removes, by its type: invented names.
const cleanupArtifacts = (sessionId, type, runId, keepConfig) => {
  const items = {
    window: [['dataframe', `df_${sessionId}_1`], ['dataframe', `df_${sessionId}_2`], ['graph', `graph_${sessionId}`], ['upload', `batch_${sessionId}.csv`]],
    session_tree: [['dataframe', `df_${sessionId}_1`], ['dataframe', `df_1_${sessionId}_1`], ['graph', `graph_${sessionId}`], ['graph', `graph_1_${sessionId}`], ['neo4j_session', `neo4j_${sessionId}`]],
    session: [['dataframe', `df_${sessionId}_1`], ['graph', `graph_${sessionId}`]],
    run: [['run_output', `run_${runId || sessionId}`], ['graph', `graph_${runId || sessionId}`]],
    neo4j_session: [['neo4j_session', `neo4j_${sessionId}`]],
  }[type].map(([kind, name]) => ({ kind, name }));
  return keepConfig ? items : [...items, { kind: 'session_config', name: `config_${sessionId}` }];
};

const cleanupRoute = (pathname, method, query, body, actor) => {
  if (pathname !== '/admin/audit/cleanup' && pathname !== '/admin/cleanup/session') return null;
  if (!can(actor, 'users:manage')) return forbidden('users:manage', 'Session cleanup is for user administrators.');
  if (pathname === '/admin/audit/cleanup') {
    const wanted = (name) => String(query.get(name) || '').trim().toLowerCase();
    const [sessionId, type, status] = ['session_id', 'cleanup_type', 'status'].map(wanted);
    const rows = S().cleanups.filter((row) => (!sessionId || row.session_id.toLowerCase() === sessionId)
      && (!type || row.cleanup_type === type) && (!status || row.status === status));
    const limit = limitOf(query, 20);
    const offset = Math.max(0, Number.parseInt(query.get('offset'), 10) || 0);
    return ok({ items: clone(rows.slice(offset, offset + limit)), total: rows.length, limit, offset });
  }
  if (method !== 'POST') return json({ message: 'method_not_allowed', code: 'method_not_allowed' }, 405);
  const sessionId = String(body?.session_id || '');
  const runId = String(body?.run_id || '');
  const bad = [
    ...(ID.test(sessionId) ? [] : ['session_id']),
    ...(runId && !ID.test(runId) ? ['run_id'] : []),
    ...(body?.cleanup_type && !CLEANUP_TYPES.includes(body.cleanup_type) ? ['cleanup_type'] : []),
  ];
  if (bad.length) return invalid(bad);
  const type = body?.cleanup_type || (runId ? 'run' : sessionId.includes('_') ? 'window' : 'session_tree');
  const items = cleanupArtifacts(sessionId, type, runId, body?.preserve_session_config !== false);
  const answer = { session_id: sessionId, cleanup_type: type, ...(runId ? { run_id: runId } : {}), preserve_session_config: body?.preserve_session_config !== false, artifacts: { count: items.length, items } };
  if (body?.dry_run) return ok({ ...answer, dry_run: true, status: 'previewed' });
  S().cleanupSeq += 1;
  const row = { id: `demo-cleanup-${S().cleanupSeq}`, created_at: now(), session_id: sessionId, cleanup_type: type, status: 'queued', session: { owner_user_id: actor.id }, artifacts: { count: items.length, deleted_count: 0 } };
  S().cleanups.unshift(row);
  // Done a little later, as the Service's worker would.
  setTimeout(() => Object.assign(row, { status: 'succeeded', artifacts: { count: items.length, deleted_count: items.length } }), 4000);
  return ok({ ...answer, dry_run: false, status: 'queued', cleanup_id: row.id });
};

/* ── The configuration: saved values, .lxac files, policy, external access ── */

// What was saved for a session while the page lives (merged over the demo's
// configuration by demoService.js). A password is never kept: only that one
// is set.
export const demoSavedConfiguration = (sessionId) => clone(S().saved.get(String(sessionId)) || {});
export const keepDemoConfiguration = (sessionId, values) => {
  const kept = { ...(S().saved.get(String(sessionId)) || {}) };
  Object.entries(isObject(values) ? values : {}).forEach(([key, value]) => {
    if (['id', 'session_id', 'configuration', 'domain', 'active_domain', 'external_access'].includes(key)) return;
    if (/password/i.test(key)) {
      if (value) kept[`${key.replace(/_password$/i, '')}_password_set`] = true;
      return;
    }
    if (value === null) delete kept[key];
    else kept[key] = clone(value);
  });
  S().saved.set(String(sessionId), kept);
};
export const forgetDemoConfiguration = (sessionId) => S().saved.delete(String(sessionId));

// The demo's .lxac file: a header, a check and the configuration scrambled
// with the password. Invented for the demo (it is not encryption); only the
// demo reads it back.
const LXAC_HEADER = 'LXAC-DEMO-1';
const fnv = (text) => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).padStart(8, '0');
};
const scramble = (binary, password) => {
  let seed = Number.parseInt(fnv(password), 16) || 1;
  let out = '';
  for (let index = 0; index < binary.length; index += 1) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    out += String.fromCharCode(binary.charCodeAt(index) ^ ((seed >>> 16) & 0xff));
  }
  return out;
};
const toBinary = (text) => unescape(encodeURIComponent(text));
const fromBinary = (binary) => decodeURIComponent(escape(binary));
export const demoLxacText = (configuration, password) => {
  const plain = JSON.stringify(configuration);
  return `${LXAC_HEADER}\n${JSON.stringify({ note: 'Linkx demo file: invented data, not real encryption.', check: fnv(`${password}|${plain}`), data: btoa(scramble(toBinary(plain), password)) })}`;
};
const readLxac = (text, password) => {
  if (!String(text).startsWith(`${LXAC_HEADER}\n`)) return { kind: 'not_lxac' };
  try {
    const box = JSON.parse(String(text).slice(LXAC_HEADER.length + 1));
    const plain = fromBinary(scramble(atob(box.data), password));
    if (fnv(`${password}|${plain}`) !== box.check) return { kind: 'wrong' };
    const configuration = JSON.parse(plain);
    return isObject(configuration) ? { kind: 'ok', configuration } : { kind: 'wrong' };
  } catch {
    return { kind: 'wrong' };
  }
};
const readText = (file) => {
  if (typeof file === 'string') return Promise.resolve(file);
  if (typeof file?.text === 'function') return file.text();
  if (!file || typeof FileReader === 'undefined') return Promise.resolve('');
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => resolve('');
    reader.readAsText(file);
  });
};
const NOT_LXAC = { valid: false, detail: 'not_lxac_file', error: 'The selected file is not a valid LinkX encrypted configuration file.' };
const ownSession = (sessionId) => String(sessionId || '') === DEMO_MAIN_SESSION;

const POLICY_FIELDS = ['idle_warning_ms', 'idle_lock_ms', 'max_idle_timeout_ms', 'lock_requires_reauth'];
const policyAnswer = () => ok({ policy: clone(S().policy), source: 'service', editable_fields: POLICY_FIELDS, auth_token_seconds: 43200 });

// sessionConfiguration(sessionId): the configuration the demo answers for a session.
const configurationRoute = async (pathname, method, query, body, actor, sessionConfiguration) => {
  if (pathname === '/configuration/lxac/verify') {
    // Signed in only: it reads nothing of the account (C-6).
    const text = await readText(body?.file);
    return String(text).startsWith(`${LXAC_HEADER}\n`) ? ok({ valid: true }) : json(NOT_LXAC, 400);
  }
  if (pathname === '/configuration/export/encrypted' || pathname === '/configuration/import/encrypted') {
    if (!can(actor, 'config:write')) return forbidden('config:write', 'Exporting and importing the configuration needs config:write.');
    if (!ownSession(body?.session_id)) return json({ message: 'forbidden', code: 'session_not_owned', detail: 'Not your session.' }, 403);
    const password = String(body?.password || '');
    if (!password) return invalid(['password']);
    if (pathname.endsWith('/export/encrypted')) {
      return new Response(demoLxacText(sessionConfiguration(body.session_id), password), {
        status: 200,
        headers: { 'Content-Type': 'application/octet-stream', 'Content-Disposition': 'attachment; filename="Linkx_config.Lxac"' },
      });
    }
    const read = readLxac(await readText(body?.file), password);
    if (read.kind === 'not_lxac') return json(NOT_LXAC, 400);
    if (read.kind === 'wrong') return json({ message: 'wrong_password_or_damaged', code: 'wrong_password_or_damaged' }, 400);
    keepDemoConfiguration(body.session_id, read.configuration);
    const configuration = sessionConfiguration(body.session_id);
    return ok({ configuration, state: configuration });
  }
  if (pathname === '/account/configuration/reset') {
    if (method !== 'POST') return null;
    const section = String(body?.section || '');
    if (!['columns', 'domain'].includes(section) && !can(actor, 'users:manage')) return forbidden('users:manage');
    // One's own columns: back to the domain's, in every session of the page.
    if (section === 'columns') S().saved.forEach((kept) => COLUMN_KEYS.forEach((key) => delete kept[key]));
    return ok({ reset: true, section, domain: String(body?.domain || '') });
  }
  if (pathname === '/auth/session-policy') {
    if (method === 'GET') return policyAnswer();
    if (!can(actor, 'config:write')) return forbidden('config:write', 'The session policy is changed by an administrator.');
    if (!ownSession(body?.session_id)) return json({ message: 'forbidden', code: 'session_not_owned', detail: 'Not your session.' }, 403);
    const policy = isObject(body?.policy) ? body.policy : {};
    const bad = POLICY_FIELDS.filter((key) => key in policy && (key === 'lock_requires_reauth' ? typeof policy[key] !== 'boolean' : !(Number.isInteger(policy[key]) && policy[key] > 0)));
    if (bad.length) return invalid(bad);
    Object.assign(S().policy, Object.fromEntries(POLICY_FIELDS.filter((key) => key in policy).map((key) => [key, policy[key]])));
    return policyAnswer();
  }
  return null;
};

// -> the Service's answer, or null when none of these routes is asked.
export const demoConfigRoute = async ({ pathname, method, query, body, actor, sessionConfiguration }) => (
  domainsRoute(pathname, method, query, body, actor)
  || thresholdsRoute(pathname, method, query, body, actor)
  || sectionsRoute(pathname, method, query, body, actor)
  || cleanupRoute(pathname, method, query, body, actor)
  || configurationRoute(pathname, method, query, body, actor, sessionConfiguration)
);
