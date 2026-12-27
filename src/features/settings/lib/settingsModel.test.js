import { describe, expect, it } from 'vitest';

import { settingsTabsFor } from './settingsModel.js';

const ids = (tabs) => tabs.map((tab) => tab.id);
const holds = (...keys) => (key) => keys.includes(key);

describe('settingsTabsFor (owner’s rule 2026-11-29: what cannot be used is hidden)', () => {
  it('users:manage: every tab', () => {
    expect(ids(settingsTabsFor(false, holds('users:manage')))).toEqual(['profile', 'preferences', 'vigilance', 'users', 'service_accounts', 'integration']);
  });

  it('an analyst: their profile, preferences and Linkx Vigilance', () => {
    expect(ids(settingsTabsFor(false, holds('config:read', 'analysis:run', 'reports:read')))).toEqual(['profile', 'preferences', 'vigilance']);
  });

  it('Linkx Vigilance needs reports:read, reports:read_system or users:manage (Service S-15, 2026-12-27)', () => {
    expect(ids(settingsTabsFor(false, holds('config:read', 'analysis:run')))).toEqual(['profile', 'preferences']);
    expect(ids(settingsTabsFor(false, holds('reports:read_system')))).toContain('vigilance');
  });

  it('view only (the Viewer role): profile and preferences', () => {
    expect(ids(settingsTabsFor(true, holds('reports:read')))).toEqual(['profile', 'preferences']);
  });

  it('without a permission check (isolated tests): every tab not hidden for view only', () => {
    expect(ids(settingsTabsFor(true))).toEqual(['profile', 'preferences', 'integration']);
  });
});
