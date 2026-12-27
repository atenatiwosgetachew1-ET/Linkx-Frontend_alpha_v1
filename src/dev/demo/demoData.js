// Invented data for the demo Service (development only; owner, 2026-12-01:
// the manual's screenshots never show real records). Every name, account
// and number here is made up. Seeded, so every run draws the same pictures.
import { annotationNode } from '../../features/graph/lib/graphAnnotations.js';
import rules from './demoRules.json';

export const DEMO_MAIN_SESSION = '700100';
export const DEMO_ROLES = rules.roles;
export const DEMO_PERMISSION_CATALOG = rules.permissions;
export const DEMO_GRANTS = rules.grants;

// Times are told relative to now (the minute the page opened), so a running
// task reads its few minutes, whatever the hour of the screenshot.
const NOW = Math.floor(Date.now() / 60000) * 60000;
export const demoNow = () => NOW;
const iso = (offsetMinutes) => new Date(NOW + offsetMinutes * 60000).toISOString();

// A small seeded random source (mulberry32).
export const seeded = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const PEOPLE = {
  superuser: { id: 1, username: 'demo.super', display_name: 'Demo Superuser' },
  admin: { id: 2, username: 'demo.admin', display_name: 'Demo Administrator' },
  manager: { id: 3, username: 'demo.manager', display_name: 'Demo Manager' },
  analyst: { id: 4, username: 'demo.analyst', display_name: 'Demo Analyst' },
  viewer: { id: 5, username: 'demo.viewer', display_name: 'Demo Viewer' },
};

export const demoActor = (role) => {
  const person = PEOPLE[role] || PEOPLE.analyst;
  const key = PEOPLE[role] ? role : 'analyst';
  return { actor_type: 'user', is_active: true, ...person, roles: [key], permissions: [...(DEMO_ROLES.permissions[key] || [])] };
};

export const demoUsers = () => Object.entries(PEOPLE).map(([role, person]) => ({
  ...person,
  roles: [role],
  permissions: [...(DEMO_ROLES.permissions[role] || [])],
  role_permissions: [...(DEMO_ROLES.permissions[role] || [])],
  grants: role === 'analyst'
    ? { added: [{ permission: 'batch:upload', reason: 'Uploads the case files for the demo review', granted_by: 'demo.admin', granted_at: iso(-2880), expires_at: '2026-12-31' }], removed: [] }
    : { added: [], removed: [] },
  is_active: true,
  is_locked: false,
  domains: role === 'analyst' ? ['bank', 'microfinance'] : null,
})).map((user) => (user.grants.added.length ? { ...user, permissions: [...new Set([...user.permissions, ...user.grants.added.map((item) => item.permission)])] } : user));

export const DEMO_DOMAINS = [
  { domain_id: 'bank', display_name: 'Bank Transactions', active: true, origin: 'builtin', rule_set: 'bank transactions', description: 'Banking and financial transaction monitoring.' },
  { domain_id: 'microfinance', display_name: 'Microfinance', active: true, origin: 'builtin', rule_set: 'microfinance', description: 'Microfinance institution transactions.' },
  { domain_id: 'insurance', display_name: 'Insurance', active: true, origin: 'builtin', rule_set: 'insurance', description: 'Insurance claims and payments.' },
  { domain_id: 'cdr', display_name: 'Call Data Records', active: true, origin: 'builtin', rule_set: 'call data records', description: 'Telecom call patterns.' },
  { domain_id: 'social_media', display_name: 'Social Media', active: true, origin: 'builtin', rule_set: 'social media', description: 'Social network links.' },
];

export const demoConfiguration = () => ({
  active_domain: 'bank',
  domain: 'bank',
  active_kafka_adress: 'demo-broker:9092',
  active_kafka_topic: 'demo.transactions',
  kafka_addresses: ['demo-broker:9092'],
  kafka_topics: ['demo.transactions'],
  active_REST_API: 'https://demo-api.example/live',
  active_storage_address: 'hdfs://demo-storage:9000',
  storage_path: '/demo/landing',
  // ClickHouse beside HDFS (Service 2026-12-04): invented addresses.
  active_storage_kind: 'hdfs',
  active_clickhouse_address: '',
  clickhouse_addresses: ['demo-clickhouse:8123', 'demo-clickhouse-2:8123'],
  clickhouse_port: '8123',
  active_tool: 'neo4j',
  tools: ['neo4j'],
  active_tool_url: 'bolt://demo-graph:7687',
  active_tool_username: 'demo',
  active_tool_database: 'linkx',
  active_tool_password_set: true,
  active_rule: 'FUND_FLOW',
  rule_names: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE', 'CIRCULAR_FLOW'],
  builtin_rules: ['FUND_FLOW', 'SMURFING', 'HUB_AND_SPOKE'],
  fetch_columns: ['ACCOUNTNO', 'BENACCOUNTNO', 'AMOUNT', 'TRANSACTIONDATE'],
  search_columns_strict: ['ACCOUNTNO', 'BENACCOUNTNO'],
  search_columns_fuzzy: ['ACCOWNERNAME', 'BENFULLNAME'],
  quick_inputs: ['upload', 'batch_kafka', 'kafka', 'rest_api', 'batch_storage'],
  idle_warning_ms: 13 * 60000,
  idle_lock_ms: 15 * 60000,
  max_idle_timeout_ms: 30 * 60000,
});

const FIRST = ['Hana', 'Dawit', 'Liya', 'Samuel', 'Meron', 'Yonas', 'Ruth', 'Kebede', 'Selam', 'Bereket', 'Tsion', 'Nahom'];
const LAST = ['Demo', 'Sample', 'Example', 'Fictive', 'Testa', 'Placeholder'];
const COMPANIES = ['Demo Trading PLC', 'Sample Imports Ltd', 'Example Logistics', 'Fictive Holdings', 'Placeholder Exports'];

// An invented transaction graph: people and companies, their accounts and
// the money between them, with the relationship types the screens show.
export const demoGraph = ({ seed = 7, people = 26 } = {}) => {
  const random = seeded(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const nodes = [];
  for (let i = 0; i < people; i += 1) {
    const company = i % 6 === 0;
    const account = `DEMO-${String(100200 + i * 37).padStart(7, '0')}`;
    nodes.push({
      id: account,
      label: company ? COMPANIES[i % COMPANIES.length] : `${pick(FIRST)} ${pick(LAST)}`,
      accountno: account,
      node_identity: company ? 'Company' : 'Person',
      amountinbirr: Math.round(random() * 900000 + 5000),
      degree: 0,
    });
  }
  const edges = [];
  const link = (from, to, rel) => {
    edges.push({ from: nodes[from].id, to: nodes[to].id, rel_type: rel, label: rel, amount: Math.round(random() * 250000 + 1000), transactiondate: `2026-11-${String(1 + Math.floor(random() * 28)).padStart(2, '0')}` });
  };
  // A hub and its spokes.
  for (let i = 1; i <= 8; i += 1) link(0, i, 'HUB_AND_SPOKE');
  // A chain of fund flows.
  for (let i = 9; i < 16; i += 1) link(i, i + 1, 'FUND_FLOW');
  // A circle.
  [16, 17, 18, 19].forEach((at, index, list) => link(at, list[(index + 1) % list.length], 'CIRCULAR_FLOW'));
  // Small splits.
  for (let i = 20; i < people; i += 1) link(i, 20 + ((i + 3) % (people - 20)), 'SMURFING');
  return { nodes, edges };
};

export const demoTasks = () => [
  { task_id: 'demo-task-1', status: 'completed', lifecycle: 'finished', origin: 'analyst', quick: false, mode: 'batch', input: 'batch', action: 'Link Analysis', rule: 'FUND_FLOW', domain: 'bank', username: 'demo.analyst', user_id: '4', verdict: 'suspicious', flags: { FUND_FLOW: 7, HUB_AND_SPOKE: 2 }, rows_done: 18400, rows_total: 18400, started_at: iso(-95), ended_at: iso(-82), updated_at: iso(-82), ended_reason: 'finished', source_session_id: `1_${DEMO_MAIN_SESSION}`, window_id: `1_${DEMO_MAIN_SESSION}`, graph_saved: true, expires_at: iso(1340) },
  { task_id: 'demo-task-2', status: 'running', lifecycle: 'active', origin: 'analyst', quick: true, mode: 'realtime', input: 'Kafka, live', action: 'Link Analysis', rule: 'FUND_FLOW', domain: 'bank', username: 'demo.analyst', user_id: '4', verdict: null, flags: { SMURFING: 1 }, rows_done: 1260, rows_total: null, started_at: iso(-6), updated_at: iso(-1), source_session_id: `2_${DEMO_MAIN_SESSION}`, window_id: `2_${DEMO_MAIN_SESSION}`, expires_at: iso(1434) },
  { task_id: 'demo-task-3', status: 'completed', lifecycle: 'finished', origin: 'analyst', quick: true, mode: 'batch', input: 'File', action: 'Link Analysis', rule: 'SMURFING', domain: 'microfinance', username: 'demo.analyst', user_id: '4', verdict: 'clean', flags: {}, rows_done: 4200, rows_total: 4200, started_at: iso(-300), ended_at: iso(-296), updated_at: iso(-296), ended_reason: 'finished', expires_at: iso(1140) },
  { task_id: 'demo-task-4', status: 'terminated', lifecycle: 'finished', origin: 'analyst', quick: false, mode: 'batch', input: 'storage', action: 'Link Analysis', rule: 'HUB_AND_SPOKE', domain: 'bank', username: 'demo.manager', user_id: '3', verdict: 'undetermined', flags: {}, rows_done: 2100, rows_total: 9000, started_at: iso(-600), ended_at: iso(-590), updated_at: iso(-590), ended_reason: 'user', expires_at: iso(840) },
];

// Reports as the Service lists them (same fields, invented values).
const BANDS = [['critical', 92], ['high', 74], ['medium', 48], ['low', 18], ['fatal', 97], ['high', 66]];
const RULES = ['FUND_FLOW', 'HUB_AND_SPOKE', 'SMURFING', 'CIRCULAR_FLOW', 'FUND_FLOW', 'HUB_AND_SPOKE'];
// Statuses the Status options match (Success / Completed, Error / Failed,
// Resolved), so each choice finds rows (reports-A gap 17, 2026-12-25).
const STATUSES = ['completed', 'resolved', 'completed', 'failed', 'success', 'completed', 'succeeded', 'error'];
// System reports: more than a page (50), so the pager can be shown.
export const DEMO_SYSTEM_REPORT_COUNT = 60;
// Service evidence: six from service accounts, then an analyst's saved run,
// one without a graph, and one older than 180 days whose graph is archived.
export const DEMO_EVIDENCE_COUNT = 9;
export const DEMO_EVIDENCE_ANALYST = 6;
export const DEMO_EVIDENCE_NO_GRAPH = 7;
export const DEMO_EVIDENCE_ARCHIVED = 8;
const DAY_MINUTES = 24 * 60;
const base = (kind, index) => {
  const rule = RULES[index % RULES.length];
  return {
    id: `demo-${kind}-${index}`,
    trace_id: `demo-trace-${kind}-${index}`,
    external_reference_id: `DEMO-REF-${kind === 'parent' ? 3000 : kind === 'xvigilance' ? 2000 : 1000}-${index + 1}`,
    created_at: iso(-(index + 1) * 170),
    updated_at: iso(-(index + 1) * 160),
    domain: 'bank',
    has_graph: true,
    include_graph: true,
    graph_archived: false,
    flags: { [rule]: 3 + index * 2 },
    status: STATUSES[index % STATUSES.length],
    verdict: index === 3 ? 'clean' : 'suspicious',
    settings_used: null,
  };
};
// STR alerts (Reports ▸ Alert reports), one in each state of the procedure;
// the last is assigned to the manager (seen by supervisors under All alerts).
const DEMO_ALERTS = [
  { subject: 'Rapid transfers through a new account', reason: 'Several deposits collected in a newly opened account were moved on within hours.', response_status: 'awaiting_analysis' },
  { subject: 'Circular transfers between related accounts', reason: 'Funds returned to the first account after passing through three related accounts.', response_status: 'analysed', analysed_at: -150 },
  { subject: 'Deposits just under the reporting limit', reason: 'Repeated cash deposits slightly below the reporting threshold across branches.', response_status: 'feedback_sent', analysed_at: -400, feedback_sent_at: -380, results_modified: true },
  { subject: 'Payments to a flagged merchant', reason: 'Card payments to a merchant on the watch list.', response_status: 'acknowledged', analysed_at: -700, feedback_sent_at: -690, acknowledged_at: -640, results_modified: false },
  { subject: 'Structured withdrawals at ATMs', reason: 'Many small withdrawals at different ATMs on the same day.', response_status: 'feedback_failed', analysed_at: -900, response_note: 'The parent service could not be reached.' },
  { subject: 'Unusual cross-border remittances', reason: 'Remittances to several new beneficiaries abroad.', response_status: 'awaiting_analysis', intake_status: 'receiving', received: 120 },
  { subject: 'Cash deposits by many people into one account', reason: 'Deposits by twelve different people into one account within a week.', response_status: 'awaiting_analysis', assignee: 'manager' },
];
// The alert assigned to the demo analyst a short while after the start
// (parent_alert_assigned; demoService.js), numbered after the listed ones.
const DEMO_ARRIVING_ALERT = { subject: 'Salary account receiving business payments', reason: 'A salary account received many payments from businesses within a month.', response_status: 'awaiting_analysis' };
export const DEMO_ARRIVING_INDEX = 10;
const alertOf = (index) => (index === DEMO_ARRIVING_INDEX ? DEMO_ARRIVING_ALERT : DEMO_ALERTS[index]);

export const demoAlert = (index) => {
  const row = base('parent', index);
  const alert = alertOf(index);
  const account = `DEMO-${String(100200 + index * 37).padStart(7, '0')}`;
  const assignee = PEOPLE[alert.assignee || 'analyst'];
  const done = !['awaiting_analysis'].includes(alert.response_status);
  const expected = 400 + index * 10;
  return {
    ...row, report_type: 'STR', source_system: 'Case system', requester_type: 'parent', requester_id: 'case-system', requester_name: 'Case system',
    alert_id: `ALERT-${5100 + index}`, external_reference_id: `STR-2026-${String(5100 + index).padStart(5, '0')}`, title: alert.subject, fraud_score: null, score_band: null,
    intake_status: alert.intake_status || 'complete', response_status: alert.response_status, response_note: alert.response_note || '',
    assignee_username: assignee.username, assignee_user_id: String(assignee.id), assignee_name: assignee.display_name, assigned_by: 'Compliance desk', assigned_at: iso(-(index + 1) * 170 + 5),
    expected_records: expected, received_records: alert.received ?? expected,
    flags: done ? row.flags : {}, verdict: done ? 'suspicious' : '', task_id: done ? `demo-alert-task-${index}` : '', has_graph: done,
    // B-68 (live 2026-12-03): every STR alert record names results_modified;
    // null until a feedback is delivered.
    results_modified: typeof alert.results_modified === 'boolean' ? alert.results_modified : null,
    ...(alert.analysed_at ? { analysed_at: iso(alert.analysed_at) } : {}),
    ...(alert.feedback_sent_at ? { feedback_sent_at: iso(alert.feedback_sent_at) } : {}),
    ...(alert.acknowledged_at ? { acknowledged_at: iso(alert.acknowledged_at) } : {}),
    payload: { subject: alert.subject, reason: alert.reason, amount: 185000 + index * 42500, currency: 'ETB', account_no: account, priority: index === 0 ? 'high' : 'normal' },
  };
};
export const DEMO_ALERT_COUNT = DEMO_ALERTS.length;

const reportCount = (kind) => (kind === 'parent' ? DEMO_ALERT_COUNT : kind === 'xvigilance' ? DEMO_SYSTEM_REPORT_COUNT : DEMO_EVIDENCE_COUNT);
export const demoReports = (kind) => (kind === 'parent' ? Array.from({ length: DEMO_ALERT_COUNT }, (_, index) => demoAlert(index)) : Array.from({ length: reportCount(kind) }, (_, index) => {
  const row = base(kind, index);
  const rule = Object.keys(row.flags)[0];
  const account = `DEMO-${String(100200 + index * 37).padStart(7, '0')}`;
  const [band, score] = BANDS[index % BANDS.length];
  if (kind === 'xvigilance') {
    return {
      ...row, report_type: 'xvigilance', source_system: 'xvigilance', requester_type: 'system', requester_id: null, requester_name: null,
      title: `${rule.replace(/_/g, ' ').toLowerCase()} around ${account}`, fraud_score: score, score_band: band,
      payload: { anomaly_type: rule, entity_id: account, fraud_score: score, score_band: band, reason: `${rule.replace(/_/g, ' ').toLowerCase()} pattern across ${4 + index} linked accounts`, total_nodes: 18 + index * 3, total_edges: 24 + index * 4, top_5_accounts: [account], trace_id: row.trace_id },
    };
  }
  const analyst = index === DEMO_EVIDENCE_ANALYST;
  const archived = index === DEMO_EVIDENCE_ARCHIVED;
  const graphless = index === DEMO_EVIDENCE_NO_GRAPH || archived;
  const requester = analyst
    ? { requester_type: 'analyst', requester_id: String(PEOPLE.analyst.id), requester_name: PEOPLE.analyst.username }
    : { requester_type: 'service', requester_id: 'demo-service', requester_name: 'Demo service' };
  return {
    ...row, report_type: 'evidence', source_system: analyst ? 'linkx' : 'demo-service', ...requester,
    ...(graphless ? { has_graph: false, include_graph: false } : {}),
    ...(archived ? { graph_archived: true, created_at: iso(-200 * DAY_MINUTES), updated_at: iso(-200 * DAY_MINUTES + 30) } : {}),
    title: `Evidence for ${account}`, fraud_score: score, score_band: band, current_version: index === 0 ? 2 : 0, modified: index === 0,
    // What the run was made with (Reports ▸ Run settings): the domain's, or an analyst's own.
    settings_used: index === 1 || analyst ? { domain: 'bank', versions: { thresholds: '4', preset: '2', mapping: '3', columns: '5' }, overridden: false }
      : index === 2 ? { domain: 'bank', versions: { thresholds: '4', preset: '2', mapping: '3', columns: '5' }, overridden: true, overridden_by: 'demo.analyst', overrides: { dataframe_mapping: { SENDER_ACC: 'ACCOUNTNO', RECEIVER_ACC: 'BENACCOUNTNO' }, columns: { fetch_columns: { added: ['BRANCH'], removed: [] } } }, missing_fields: [] }
        : null,
    payload: { account_no: account, entity_id: account, flagged_rules: [rule], is_flagged: true, linked_accounts_count: 6 + index, all_relationships: 20 + index * 3, domain: 'bank', resolved_domain: 'bank', requester_type: requester.requester_type, requester_name: requester.requester_name, trace_id: row.trace_id },
  };
}));

// A graph whose entities are located (the Graph window's geo location halo,
// features/graph/lib/graphGeo.js): invented branches and parties at public
// places along the roads of Addis Ababa (squares and junctions; near
// enough, not surveyed), written in the property names in use
// internationally (a pair in several spellings, one "lat, lon" text, a
// GeoJSON point, a plus code), and two entities with none.
export const demoGeoGraph = () => {
  const nodes = [
    { id: 'GEO-001', label: 'Head office (given point)', node_identity: 'Company', city: 'Addis Ababa', latitude: 9.016501301876438, longitude: 38.75460401186207 },
    { id: 'GEO-002', label: 'Branch (Bole Road)', node_identity: 'Company', city: 'Addis Ababa', road: 'Africa Avenue', lat: 8.995483, lon: 38.789517, opened_date: '2026-11-08' },
    { id: 'GEO-003', label: 'Branch (Piazza)', node_identity: 'Company', city: 'Addis Ababa', road: 'Churchill Avenue', LATITUDE: '9.036984', LONGITUDE: '38.752013', opened_date: '2019-04-02' },
    { id: 'GEO-004', label: 'Trader (Merkato)', node_identity: 'Company', city: 'Addis Ababa', road: 'Dejazmach Wolde Mikael Street', lat: 9.033021, lng: 38.739046 },
    { id: 'GEO-005', label: 'Supplier (Mexico Square)', node_identity: 'Company', city: 'Addis Ababa', road: 'Sierra Leone Street', location: '9.010703, 38.744018' },
    { id: 'GEO-006', label: 'Buyer (Megenagna)', node_identity: 'Company', city: 'Addis Ababa', road: 'Haile Gebrselassie Road', coordinates: { type: 'Point', coordinates: [38.801027, 9.020514] } },
    { id: 'GEO-007', label: 'Agent (Kazanchis)', node_identity: 'Person', city: 'Addis Ababa', road: 'Menelik II Avenue', plus_code: '6GXW2Q84+M5J' },
    { id: 'GEO-008', label: 'Shipper (Kality)', node_identity: 'Company', city: 'Addis Ababa', road: 'Debre Zeit Road', Latitude: 8.890018, Longitude: 38.760022 },
    { id: 'GEO-009', label: 'Broker (Arat Kilo)', node_identity: 'Person', city: 'Addis Ababa', road: 'King George VI Street', geo: { lat: 9.034017, lon: 38.763041 } },
    { id: 'GEO-010', label: 'Importer (CMC)', node_identity: 'Company', city: 'Addis Ababa', road: 'CMC Road', latlng: [9.020033, 38.850016] },
    { id: 'GEO-011', label: 'Account holder (no place)', node_identity: 'Person' },
    { id: 'GEO-012', label: 'Shell company (no place)', node_identity: 'Company' },
  ];
  const link = (from, to, amount, day) => ({ from, to, rel_type: 'TRANSFER', label: 'TRANSFER', amount, transactiondate: `2026-11-${String(day).padStart(2, '0')}` });
  const edges = [
    link('GEO-001', 'GEO-002', 184000, 3), link('GEO-001', 'GEO-003', 920000, 5), link('GEO-003', 'GEO-004', 450000, 6),
    link('GEO-003', 'GEO-005', 610000, 9), link('GEO-004', 'GEO-006', 275000, 11), link('GEO-007', 'GEO-001', 64000, 12),
    link('GEO-005', 'GEO-008', 330000, 14), link('GEO-008', 'GEO-003', 298000, 17), link('GEO-009', 'GEO-010', 142000, 19),
    link('GEO-010', 'GEO-006', 505000, 21), link('GEO-011', 'GEO-001', 23000, 22), link('GEO-012', 'GEO-003', 780000, 24),
  ];
  return { nodes, edges };
};

// A large graph for the timeline chart (Settings ▸ Layout ▸ Timeline):
// invented entities and a year of dated links between them, enough to see
// the chart under load. Some links carry a value date beside the date they
// are placed by (Show every date), entities their own dates (opened,
// registered, born), and event frames of every group sit on the chart,
// with durations, how sure, whom they involve and one written-in name.
// All names, numbers and places are made up.
export const DEMO_TIMELINE_SIZE = { entities: 280, links: 1800, events: 14 };
export const demoTimelineGraph = ({ seed = 31 } = {}) => {
  const random = seeded(seed);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const START = Date.UTC(2026, 0, 1);
  const DAY = 86400000;
  const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
  const nodes = [];
  for (let i = 0; i < DEMO_TIMELINE_SIZE.entities; i += 1) {
    const company = i % 5 === 0;
    const id = `TL-${String(i + 1).padStart(4, '0')}`;
    const node = {
      id,
      label: company ? `${COMPANIES[i % COMPANIES.length]} ${Math.floor(i / 5) + 1}` : `${pick(FIRST)} ${pick(LAST)} ${i + 1}`,
      accountno: `DEMO-${String(300100 + i * 13).padStart(7, '0')}`,
      node_identity: company ? 'Company' : 'Person',
    };
    // Their own dates: an account opened (some during the year), a company
    // registered, a person born.
    if (i % 3 === 0) node.opened_date = dayOf(START - DAY * 400 + Math.floor(random() * 700) * DAY);
    if (company && i % 2 === 0) node.registered_date = dayOf(START - DAY * Math.floor(random() * 3000));
    if (!company && i % 7 === 0) node.birth_date = dayOf(Date.UTC(1960 + Math.floor(random() * 40), Math.floor(random() * 12), 1 + Math.floor(random() * 27)));
    nodes.push(node);
  }
  // A few busy hubs, many who send now and then.
  const hubs = [0, 5, 10, 15, 20, 25];
  const someone = () => (random() < 0.3 ? pick(hubs) : Math.floor(random() * nodes.length));
  const RELS = ['TRANSFER', 'TRANSFER', 'TRANSFER', 'CASH_DEPOSIT', 'PAYMENT', 'LOAN_REPAYMENT'];
  const edges = [];
  for (let i = 0; i < DEMO_TIMELINE_SIZE.links; i += 1) {
    const from = someone();
    let to = someone();
    if (to === from) to = (from + 1 + Math.floor(random() * 40)) % nodes.length;
    const when = START + Math.floor(random() * 333 * 24) * 3600000;
    const rel = pick(RELS);
    const edge = { from: nodes[from].id, to: nodes[to].id, rel_type: rel, label: rel, amount: Math.round(random() * random() * 900000 + 500), transactiondate: new Date(when).toISOString().slice(0, 16).replace('T', ' ') };
    // About a third settle on a later value date.
    if (random() < 0.33) edge.value_date = dayOf(when + (1 + Math.floor(random() * 4)) * DAY);
    edges.push(edge);
  }
  // Event frames: one of each group's types at least, a few lasting days,
  // some only probable or unconfirmed.
  const EVENTS = [
    ['Meeting at the hotel', 'meeting', '2026-01-19T10:00', '', 'confirmed', [0, 7, 33], 'Hotel lobby, Bole'],
    ['Account opened under a new name', 'account_opened', '2026-02-03T09:15', '', 'confirmed', [5], 'Branch (invented)'],
    ['Large cash deposit', 'deposit', '2026-02-27T14:30', '', 'probable', [10, 41], ''],
    ['Phone calls between the two', 'calling', '2026-03-12T08:00', '2026-03-14T20:00', 'confirmed', [15, 20], ''],
    ['Travel abroad', 'travel', '2026-04-02T06:00', '2026-04-11T22:00', 'probable', [25], 'Airport (invented)'],
    ['Loan taken', 'loan', '2026-04-28T11:00', '', 'confirmed', [0, 60], ''],
    ['Border crossing', 'border', '2026-05-16T05:30', '', 'unconfirmed', [33, 'An unnamed courier'], 'Border post (invented)'],
    ['Shell company registered', 'registration', '2026-06-05T09:00', '', 'confirmed', [20], 'Registry (invented)'],
    ['Messages about the shipment', 'message', '2026-06-22T19:00', '2026-06-25T23:00', 'probable', [5, 15, 72], ''],
    ['Funds frozen', 'seizure', '2026-07-30T16:00', '', 'confirmed', [10], ''],
    ['Watch on the premises', 'surveillance', '2026-08-18T07:00', '', 'confirmed', [25, 90], 'Warehouse (invented)'],
    ['Arrest', 'arrest', '2026-09-09T06:15', '', 'probable', [0], ''],
    ['Court hearing', 'court', '2026-10-14T09:30', '2026-10-15T17:00', 'confirmed', [0, 5], 'Court (invented)'],
    ['Report filed', 'report', '2026-11-20T15:00', '', 'unconfirmed', [], ''],
  ].slice(0, DEMO_TIMELINE_SIZE.events);
  EVENTS.forEach(([label, type, from, to, status, involved, place], index) => {
    nodes.push({
      ...annotationNode('add_event_frame', label),
      id: `TL-EVENT-${String(index + 1).padStart(2, '0')}`,
      eventDateTime: from,
      ...(to ? { eventEndDateTime: to } : {}),
      eventTypes: [type],
      eventStatus: status,
      eventEntities: involved.map((entry) => (typeof entry === 'number' ? nodes[entry].id : entry)),
      ...(place ? { eventPlace: place } : {}),
      eventSource: `Case note ${index + 1} (invented)`,
    });
  });
  return { nodes, edges };
};
