// How the Theme Studio (Preferences) lays out the theme tokens: the
// categories under a few areas of the app, and each category's tokens in
// named groups. The tokens themselves: src/shared/theme/themeCategories.js.

// The areas, in the order shown. A category no area names goes to "Other",
// so a new one is never hidden.
export const STUDIO_AREAS = [
  {
    id: 'workspace',
    name: 'Workspace',
    hint: 'The page behind the windows and the bars around it.',
    categories: ['background_central', 'quick_analysis', 'left_launcher', 'right_workspace', 'right_context', 'bottom_dock', 'sign_in_page', 'lock_overlay', 'analyst_note', 'core_palette'],
  },
  {
    id: 'windows',
    name: 'Windows',
    hint: 'The floating windows and what each one shows.',
    categories: ['floating_windows', 'source_frame', 'source_flow', 'source_storage', 'source_table', 'source_broker', 'source_elastic', 'source_start', 'source_window', 'tasks_window', 'reports_window', 'graph-window', 'configuration_frame', 'configuration_pages', 'configuration_system', 'configuration_forms', 'configuration_tables', 'configuration_window', 'libraries_frame', 'libraries_pages', 'libraries_forms', 'libraries_parts', 'graph_benchmark', 'window_load_screen'],
  },
  {
    id: 'settings',
    name: 'Settings window',
    hint: 'This window, part by part.',
    categories: ['settings_window', 'settings_frame', 'settings_pages', 'settings_profile', 'settings_vigilance', 'settings_popups', 'settings_forms', 'settings_storage', 'settings_studio', 'settings_status'],
  },
  {
    id: 'feedback',
    name: 'Notices & tooltips',
    hint: 'What appears over everything else.',
    categories: ['notifications', 'message_dialogs', 'global_tooltips'],
  },
];

const OTHER_AREA = { id: 'other', name: 'Other', hint: '', categories: [] };

// A name without its leading emoji or symbols.
export const plainName = (name = '') => String(name).replace(/^[^\p{L}\p{N}"]+/u, '').trim();

// A category's name as shown under its area ("Settings — Pages" under
// Settings window is just "Pages").
export function categoryTitle(category, area) {
  const name = plainName(category.name);
  if (area?.id === 'settings') return name.replace(/^Settings\s+—\s+/, '').replace(/^Settings Window Content$/, 'Shared form parts');
  return name;
}

export function groupCategories(categories) {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const placed = new Set();
  const areas = STUDIO_AREAS.map((area) => ({
    ...area,
    categories: area.categories.filter((id) => byId.has(id)).map((id) => {
      placed.add(id);
      return byId.get(id);
    }),
  }));
  const rest = categories.filter((category) => !placed.has(category.id));
  if (rest.length) areas.push({ ...OTHER_AREA, categories: rest });
  return areas.filter((area) => area.categories.length > 0);
}

const GENERAL = 'General';
// Below this, a category is short enough to read as one list.
const UNGROUPED_UP_TO = 16;

const labelPrefix = (label) => {
  const [prefix, rest] = plainName(label).split(' — ');
  return rest === undefined ? '' : prefix.replace(/\s*\([^)]*\)/g, '').trim();
};
const firstWordKey = (prefix) => prefix.split(/\s+/)[0].toLowerCase().replace(/s$/, '');
const sharedWords = (names) => {
  const [first, ...others] = names.map((name) => name.split(/\s+/));
  let count = first.length;
  others.forEach((words) => {
    let same = 0;
    while (same < count && same < words.length && words[same].toLowerCase() === first[same].toLowerCase()) same += 1;
    count = same;
  });
  return first.slice(0, Math.max(count, 1)).join(' ');
};

// A category's tokens in named groups, in their order: by each token's
// `group` where the category has them; otherwise by what its labels start
// with ("Footer button — border" and "Footer — text" both go to "Footer").
// One group with an empty name means: no grouping worth showing.
export function tokenGroups(tokens) {
  if (tokens.length <= UNGROUPED_UP_TO) return [{ name: '', tokens }];

  const groups = new Map();
  const add = (key, name, token) => {
    if (!groups.has(key)) groups.set(key, { names: new Set(), tokens: [] });
    const group = groups.get(key);
    group.names.add(name);
    group.tokens.push(token);
  };

  if (tokens.some((token) => token.group)) {
    tokens.forEach((token) => add(token.group || GENERAL, token.group || GENERAL, token));
  } else {
    tokens.forEach((token) => {
      const prefix = labelPrefix(token.label);
      if (prefix) add(firstWordKey(prefix), prefix, token);
      else add(GENERAL, GENERAL, token);
    });
    // A group of one says nothing: it joins General.
    [...groups.entries()].forEach(([key, group]) => {
      if (key === GENERAL || group.tokens.length > 1) return;
      groups.delete(key);
      add(GENERAL, GENERAL, group.tokens[0]);
    });
  }

  const result = [...groups.entries()].map(([key, group]) => ({
    name: key === GENERAL ? GENERAL : sharedWords([...group.names]),
    tokens: group.tokens,
  }));
  if (result.length <= 1) return [{ name: '', tokens }];
  // General first: it holds what the rest build on.
  return [...result.filter((group) => group.name === GENERAL), ...result.filter((group) => group.name !== GENERAL)];
}

export const normalizeQuery = (query = '') => query.trim().toLowerCase();

export function tokenMatches(token, query) {
  if (!query) return true;
  return [token.label, token.key, token.group].some((text) => text && text.toLowerCase().includes(query));
}

// Per category, the tokens that pass `keep`; categories with none left out.
export function collectTokens(areas, keep) {
  return areas.flatMap((area) => area.categories.map((category) => ({
    area,
    category,
    tokens: category.tokens.filter(keep),
  }))).filter((entry) => entry.tokens.length > 0);
}


/* ── Checking typed and imported values (settings-A G2, G4; 2026-12-25) ── */

// Never in a theme value: a link or an expression would make the browser
// fetch an outside address or run something; ; { } < > \ ! and quotes could
// break out of the property.
const UNSAFE_VALUE = /url\s*\(|expression\s*\(|image(-set)?\s*\(|element\s*\(|@import|javascript:|[;{}<>\\!"'`]/i;
const MAX_VALUE_LENGTH = 300;
const HEX_COLOUR = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const COLOUR_FUNCTION = /^(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color|color-mix|var)\(.*\)$/i;
const GRADIENT = /^(repeating-)?(linear|radial|conic)-gradient\(.*\)$/i;
const ANGLE = /^(-?\d*\.?\d+(deg|grad|rad|turn)|to( (top|bottom|left|right)){1,2})$/i;

const balanced = (value) => {
  let depth = 0;
  for (const character of value) {
    if (character === '(') depth += 1;
    else if (character === ')') {
      depth -= 1;
      if (depth < 0) return false;
    }
  }
  return depth === 0;
};

// The browser's own check where it has one; null where it has none (tests).
const browserAccepts = (property, value) => (typeof CSS !== 'undefined' && typeof CSS.supports === 'function' ? CSS.supports(property, value) : null);

const isAngleToken = (token) => /angle|direction/i.test(`${token?.key || ''} ${token?.label || ''}`) || /deg$/.test(String(token?.default || ''));

export const VALUE_REASONS = Object.freeze({
  long: 'That is too long for a theme setting.',
  unsafe: 'Links, expressions and the characters ; { } < > \\ ! and quotes are not allowed here.',
  bracket: 'A bracket is not closed.',
  range: 'Use a number from 0 to 1.',
  colour: 'That is not a colour: use #hex, rgb(…), rgba(…), a colour name or a gradient.',
  angle: 'That is not an angle: use, for example, 180deg or to right.',
  shadow: 'That is not a shadow: use, for example, 0 2px 6px rgba(0, 0, 0, 0.1).',
});

// One value for one token: { ok: true, value } (blank: back to the theme's
// own value) or { ok: false, reason }.
export function checkThemeValue(token, raw) {
  const value = String(raw ?? '').trim();
  if (!value) return { ok: true, value: '' };
  const refuse = (reason) => ({ ok: false, reason: VALUE_REASONS[reason] });
  if (value.length > MAX_VALUE_LENGTH) return refuse('long');
  if (UNSAFE_VALUE.test(value)) return refuse('unsafe');
  if (!balanced(value)) return refuse('bracket');
  const type = token?.type || 'color';
  if (type === 'range') {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 && number <= 1 ? { ok: true, value } : refuse('range');
  }
  if (type === 'text') {
    if (isAngleToken(token)) return ANGLE.test(value) ? { ok: true, value } : refuse('angle');
    if (/shadow/i.test(token?.key || '')) return browserAccepts('box-shadow', value) === false ? refuse('shadow') : { ok: true, value };
    return { ok: true, value };
  }
  // A colour: a gradient, a colour, or none / transparent.
  if (GRADIENT.test(value)) return browserAccepts('background-image', value) === false ? refuse('colour') : { ok: true, value };
  if (/^none$/i.test(value)) return { ok: true, value };
  const accepted = browserAccepts('color', value);
  const looksRight = HEX_COLOUR.test(value) || COLOUR_FUNCTION.test(value) || /^[a-z]+$/i.test(value);
  return (accepted ?? looksRight) ? { ok: true, value } : refuse('colour');
}

const plural = (count, one, many) => `${count.toLocaleString()} ${count === 1 ? one : many}`;

// A pasted configuration, checked before anything changes (G2): only
// { theme?, customOverrides } is read; only registered tokens with values of
// their kind are taken. -> { ok: false, reason } or
// { ok: true, theme, overrides, taken, notSettings, badValues, unknownTheme }.
export function planThemeImport(text, { categories = [], isKnownTheme = () => false, currentTheme = '' } = {}) {
  let parsed;
  try {
    parsed = JSON.parse(String(text ?? ''));
  } catch {
    return { ok: false, reason: 'That is not a theme configuration: check the text and try again.' };
  }
  const nothing = { ok: false, reason: 'Nothing in it is a theme setting.' };
  const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
  if (!isObject(parsed) || !isObject(parsed.customOverrides)) return nothing;
  const tokens = new Map();
  categories.forEach((category) => (category.tokens || []).forEach((token) => { if (!tokens.has(token.key)) tokens.set(token.key, token); }));
  const overrides = {};
  let notSettings = 0;
  let badValues = 0;
  Object.entries(parsed.customOverrides).forEach(([key, value]) => {
    const token = tokens.get(key);
    if (!token) {
      notSettings += 1;
      return;
    }
    const checked = typeof value === 'string' ? checkThemeValue(token, value) : { ok: false };
    if (!checked.ok || !checked.value) {
      badValues += 1;
      return;
    }
    overrides[key] = checked.value;
  });
  const taken = Object.keys(overrides).length;
  if (!taken) return nothing;
  const unknownTheme = parsed.theme !== undefined && !isKnownTheme(parsed.theme);
  return { ok: true, theme: isKnownTheme(parsed.theme) ? parsed.theme : currentTheme, overrides, taken, notSettings, badValues, unknownTheme };
}

// What an import left out, and why ('' when nothing).
export function importLeftOut(plan) {
  const left = (plan?.notSettings || 0) + (plan?.badValues || 0);
  if (!left) return '';
  const why = [
    plan.notSettings ? `${plural(plan.notSettings, 'is not a theme setting', 'are not theme settings')}` : '',
    plan.badValues ? `${plural(plan.badValues, 'has a value of the wrong kind or one that is not allowed', 'have values of the wrong kind or ones that are not allowed')}` : '',
  ].filter(Boolean).join(', ');
  return `Left out ${left.toLocaleString()}: ${why}.`;
}
