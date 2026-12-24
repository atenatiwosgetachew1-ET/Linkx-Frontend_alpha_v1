// Part 1 "General": the workspace tour, profile, preferences, shortcuts
// and sign-out shots. Same shape as the core list in ../manual-shots.mjs.
import { frontWindow, launch, settingsTab, settle } from './helpers.mjs';

const away = (page) => page.mouse.move(1300, 880);

export default [
  {
    // The launcher opened out, with its labels.
    file: 'workspace-launcher',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await page.getByRole('button', { name: 'Expand launcher' }).click();
      await page.mouse.move(700, 880);
      await settle(page, 1000);
    },
    clip: { selector: '.workspace_zone_left' },
  },
  {
    // A view-only account: Reports, Libraries and Settings only.
    file: 'workspace-launcher-viewer',
    url: '?demo=viewer',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await page.getByRole('button', { name: 'Expand launcher' }).click();
      await page.mouse.move(700, 880);
      await settle(page, 1000);
    },
    clip: { selector: '.workspace_zone_left' },
  },
  {
    // The central panel's second page, as an administrator (all four tabs).
    file: 'workspace-system-panel',
    url: '?demo=admin',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await page.getByRole('button', { name: 'Navigate to System Panel' }).click();
      await away(page);
      await settle(page, 2500);
    },
  },
  {
    // The right panel's Overview, with a Graph window in front.
    file: 'workspace-right-overview',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Graph');
      await settle(page, 1500);
    },
    clip: { selector: 'aside[aria-label="Workspace context"]' },
  },
  {
    // The window switcher (floating windows), open.
    file: 'workspace-switcher',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await launch(page, 'Tasks');
      await launch(page, 'Libraries');
      await page.getByRole('button', { name: /^Switch window:/ }).click();
      await page.mouse.move(1300, 880);
      await settle(page, 800);
    },
  },
  {
    // Help, from the footer.
    file: 'workspace-help',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      // Help loads on first use: wait for it, and ask again if the first
      // click came before the workspace was listening.
      const helpLink = page.getByRole('navigation', { name: 'Footer links' }).getByRole('button', { name: 'Help' });
      await helpLink.click();
      if (!(await page.locator('.help_popup').waitFor({ timeout: 5000 }).then(() => true, () => false))) await helpLink.click();
      await page.locator('.help_popup').waitFor();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    // A footer document (Privacy Policy).
    file: 'workspace-privacy',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await page.getByRole('navigation', { name: 'Footer links' }).getByRole('button', { name: 'Privacy Policy' }).click();
      await away(page);
      await settle(page, 1200);
    },
    clip: { selector: '.settings_popup' },
  },
  {
    file: 'workspace-whats-new',
    url: '?demo=analyst&release-preview=1',
    setup: async (page) => {
      await page.getByRole('dialog', { name: /What’s new in Linkx/ }).waitFor();
      await away(page);
      await settle(page, 400);
    },
    clip: { selector: '.settings_popup' },
  },
  {
    // Settings ▸ Profile, permissions opened.
    file: 'profile',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Profile');
      await page.locator('.profile_permissions_toggle').first().click();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    // Settings ▸ Profile, the permissions summary (collapsed).
    file: 'profile-summary',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Profile');
    },
    clip: { selector: 'section.profile_permissions' },
  },
  {
    // Settings ▸ Preferences ▸ Inactivity.
    file: 'preferences-inactivity',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Preferences');
      const block = frontWindow(page).getByText('Inactivity', { exact: true }).first();
      await block.scrollIntoViewIfNeeded();
      await settle(page, 600);
    },
    clip: { selector: '.settings_block:has(.config_system_timeouts)' },
  },
  {
    // Settings ▸ Preferences ▸ Theme Studio.
    file: 'preferences-theme-studio',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Preferences');
      await page.locator('.theme_studio_header').first().evaluate((element) => element.scrollIntoView({ block: 'start' }));
      await away(page);
      await settle(page, 600);
    },
  },
  {
    // Ctrl+Shift+` asks before closing every window.
    file: 'shortcuts-close-all',
    url: '?demo=analyst',
    floating: true,
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await launch(page, 'Tasks');
      await page.keyboard.press('Control+Shift+Backquote');
      await settle(page, 800);
    },
    clip: { selector: '.linkx_confirm_box' },
  },
  {
    // The inactivity warning, before the lock.
    file: 'lock-warning',
    url: '?demo=analyst',
    clock: true,
    setup: async (page) => {
      await settle(page, 2500);
      await page.clock.fastForward('12:10');
      await page.getByText('Inactivity warning').first().waitFor();
      await settle(page, 600);
    },
    clip: { selector: '.linkx_notice_stack' },
  },
  // The guided tour on a first arrival, at its quick analysis step.
  {
    file: 'welcome-tour',
    url: '?demo=analyst',
    tour: true,
    setup: async (page) => {
      await page.getByRole('dialog', { name: 'Welcome to Linkx' }).waitFor({ timeout: 15000 });
      for (let step = 0; step < 3; step += 1) {
        await page.keyboard.press('ArrowRight');
        await settle(page, 450);
      }
      await settle(page, 600);
    },
  },
];
