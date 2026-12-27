import { describe, expect, it } from 'vitest';

import { configurationAccess, visibleConfigurationTabs } from './configAccess.js';

// The Service's roles (round 1 and 2): admin holds config:write and
// users:manage; superuser also domains:manage; manager and analyst hold
// config:read, analysis:run and columns:override; a viewer none of these.
const ROLE = {
  superuser: ['config:read', 'config:write', 'users:manage', 'domains:manage', 'analysis:run', 'columns:override'],
  admin: ['config:read', 'config:write', 'users:manage', 'analysis:run', 'columns:override'],
  analyst: ['config:read', 'analysis:run', 'columns:override'],
  reader: ['config:read'],
  viewer: ['reports:read', 'graph:read'],
};
const tabsOf = (role) => visibleConfigurationTabs(configurationAccess((key) => ROLE[role].includes(key)));

describe('Configuration tabs by what the account may do (2026-11-29)', () => {
  it('a superuser sees every tab', () => {
    expect(tabsOf('superuser').map((tab) => tab.id)).toEqual(['system', 'connections', 'tools', 'rules', 'domains', 'profiles', 'activity']);
  });

  it('an admin: all but Domain profiles', () => {
    expect(tabsOf('admin').map((tab) => tab.id)).toEqual(['system', 'connections', 'tools', 'rules', 'domains', 'activity']);
  });

  it('an analyst: System, their own columns and Domains to read', () => {
    const tabs = tabsOf('analyst');
    expect(tabs.map((tab) => tab.id)).toEqual(['system', 'connections', 'domains']);
    expect(tabs[1].label).toBe('Your columns');
    expect(tabs[0].description).toBe('The session’s domain pillar.');
  });

  it('config:read alone: System and Domains', () => {
    expect(tabsOf('reader').map((tab) => tab.id)).toEqual(['system', 'domains']);
  });

  it('no config:read: no tab at all', () => {
    expect(tabsOf('viewer')).toEqual([]);
  });

  it('users:manage without config:write edits Domains, so Domains is not described as to read (2026-12-25)', () => {
    const access = configurationAccess((key) => ['config:read', 'users:manage'].includes(key));
    const domains = visibleConfigurationTabs(access).find((tab) => tab.id === 'domains');
    expect(domains.description).not.toMatch(/to read\.$/);
    expect(tabsOf('reader').find((tab) => tab.id === 'domains').description).toMatch(/to read\.$/);
  });

  it('config:write without config:read grants nothing here', () => {
    const access = configurationAccess((key) => key === 'config:write');
    expect(access.canWrite).toBe(false);
    expect(visibleConfigurationTabs(access)).toEqual([]);
  });
});
