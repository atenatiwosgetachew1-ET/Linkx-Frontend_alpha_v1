import { describe, expect, it } from 'vitest';


describe('settingsTabsFor (view only: the Viewer role)', () => {
  it('leaves out Linkx Vigilance, Users and Service Accounts', async () => {
    const { settingsTabsFor, settingsTabs } = await import('./settingsModel.js');
    expect(settingsTabsFor(true).map((tab) => tab.id)).toEqual(['profile', 'preferences', 'integration']);
    expect(settingsTabsFor(false)).toBe(settingsTabs);
  });
});
