// What the user manual must have a home for (owner, 2026-12-24): every
// window type, every Settings and Configuration tab and every right-panel
// tab, read from the code itself, so a new one cannot ship without a chapter
// that names it in its front matter (`windows:`). Checked by
// manualCoverage.test.js and by `npm run manual:check`.
// Plain JS only: the check script imports it outside Vite.
import { WORKSPACE_CONTEXT_TABS, WORKSPACE_WINDOW_TYPES } from '../../workspace/state/workspaceTypes.js';
import { settingsTabs } from '../../features/settings/lib/settingsModel.js';
import { CONFIGURATION_TAB_IDS } from '../../features/configuration/lib/configAccess.js';
import { ALL_PERMISSIONS } from '../../auth/permissions.js';
import { forEachSpan } from '../markdown/markdown.js';

// Keys the Service grants that the UI's catalog does not list (they come
// with the Service's own list): valid in a chapter's requires too.
export const MANUAL_EXTRA_PERMISSIONS = Object.freeze(['superuser:manage', 'evidence:edit']);

export const MANUAL_SURFACES = Object.freeze([
  ...Object.values(WORKSPACE_WINDOW_TYPES).map((type) => `window/${type}`),
  ...settingsTabs.map((tab) => `settings/${tab.id}`),
  ...CONFIGURATION_TAB_IDS.map((id) => `configuration/${id}`),
  ...Object.values(WORKSPACE_CONTEXT_TABS).map((id) => `right/${id}`),
  // The Libraries window's sections (LibrariesWindowBody SECTIONS `help`,
  // data-help-surface "libraries/<id>", 2026-12-25).
  ...['rules', 'graph-rendering', 'graph-defaults', 'table-defaults', 'chart-defaults', 'icon-sets', 'report-templates'].map((id) => `libraries/${id}`),
]);

// Surfaces known to have no section of their own yet, each to be written in
// its window's detail pass (plan of 2026-12-24). Remove an entry when its
// chapter names it; the test fails on an entry that is no longer a gap.
export const MANUAL_KNOWN_GAPS = Object.freeze([]);

// -> { missing: surfaces no chapter names, unknown: names no surface has,
//      badRequires: [{ chapter, section, permission }], duplicateSections: [...] }
export const checkManualCoverage = (chapters, { surfaces = MANUAL_SURFACES, permissions = [...ALL_PERMISSIONS, ...MANUAL_EXTRA_PERMISSIONS] } = {}) => {
  const named = new Set(chapters.flatMap((chapter) => chapter.windows));
  const known = new Set(surfaces);
  const valid = new Set(permissions);
  // "config:write+users:manage": each part must exist.
  const unknownIn = (requires = []) => requires.flatMap((term) => term.split('+')).filter((key) => !valid.has(key));
  const badRequires = [];
  const duplicateSections = [];
  // Links that name no chapter or section (readChapters marks them).
  const brokenLinks = [];
  chapters.forEach((chapter) => {
    unknownIn(chapter.requires).forEach((permission) => badRequires.push({ chapter: chapter.id, section: '', permission }));
    forEachSpan(chapter.blocks, (span) => { if (span.broken) brokenLinks.push({ chapter: chapter.id, href: span.href, text: span.text }); });
    const seen = new Set();
    chapter.blocks.filter((block) => block.type === 'heading').forEach((block) => {
      unknownIn(block.requires).forEach((permission) => badRequires.push({ chapter: chapter.id, section: block.id || '', permission }));
      if (!block.id) return;
      if (seen.has(block.id)) duplicateSections.push({ chapter: chapter.id, section: block.id });
      seen.add(block.id);
    });
  });
  return {
    missing: surfaces.filter((surface) => !named.has(surface)),
    unknown: [...named].filter((name) => !known.has(name)),
    badRequires,
    duplicateSections,
    brokenLinks,
  };
};
