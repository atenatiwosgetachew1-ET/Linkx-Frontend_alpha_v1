import { describe, expect, it } from 'vitest';

import { getVisibleLauncherItems } from './launcherItems.js';

const ids = (can) => getVisibleLauncherItems(can).map((item) => item.id);

describe('launcher permissions (production canAccess)', () => {
  it('shows every item to a user with all permissions', () => {
    expect(ids(() => true)).toEqual(['source', 'graph', 'chart', 'table', 'reports', 'tasks', 'libraries', 'configuration', 'settings']);
  });

  it('hides Source, Graph, Reports and Configuration without their permissions', () => {
    expect(ids(() => false)).toEqual(['chart', 'table', 'tasks', 'libraries', 'settings']);
  });

  it('uses the production permission per item', () => {
    const granted = new Set(['source:create', 'config:read']);
    // source:create alone opens no path to an analysis: no Source (2026-11-29).
    expect(ids((permission) => granted.has(permission))).toEqual(['chart', 'table', 'tasks', 'libraries', 'configuration', 'settings']);
    // Every path makes a dataframe, so batch:upload too (Service S-1, 2026-12-27).
    const analyst = new Set(['source:create', 'source:connect', 'analysis:run', 'batch:upload', 'config:read']);
    expect(ids((permission) => analyst.has(permission))).toContain('source');
    analyst.delete('batch:upload');
    expect(ids((permission) => analyst.has(permission))).not.toContain('source');
  });
});
