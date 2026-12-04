// The manual's shots for Part 3 Managers, Part 4 Administrators and the
// Appendix (chapters 14 to 19 and the Linkx Vigilance chapter). Same shape as
// the core list in ../manual-shots.mjs.
import { existingUsers, frontWindow, launch, settingsTab, settle } from './helpers.mjs';

const away = (page) => page.mouse.move(1300, 880);
const configurationTab = async (page, tab) => {
  await launch(page, 'Configuration');
  await settle(page, 1500);
  await frontWindow(page).getByRole('button', { name: new RegExp(`^${tab}`) }).first().click();
  await away(page);
  await settle(page, 2000);
};
const domainPart = async (page, part) => {
  await configurationTab(page, 'Domains');
  await frontWindow(page).getByRole('tab', { name: new RegExp(`^${part}`) }).first().click();
  await away(page);
  await settle(page, 2000);
};
const openCreateUser = async (page) => {
  await settingsTab(page, 'Users');
  await frontWindow(page).getByRole('button', { name: /Create user/ }).first().click();
  await settle(page, 900);
};
const modifyAnalyst = async (page) => {
  await existingUsers(page);
  await page.getByRole('button', { name: 'Edit demo.analyst' }).click();
  await settle(page, 800);
};
const TOP_POPUP = '.settings_popup >> nth=-1';

export default [
  {
    file: 'users-create',
    url: '?demo=admin',
    clip: { selector: TOP_POPUP },
    setup: async (page) => {
      await settle(page, 2500);
      await openCreateUser(page);
      const dialog = page.getByRole('dialog', { name: 'Create user' });
      const inputs = dialog.locator('input.graph_customize_input');
      await inputs.nth(0).fill('a.kebede');
      await inputs.nth(1).fill('Abebe Kebede');
      await inputs.nth(2).fill('Demo-pass-2026');
      await inputs.nth(3).fill('Demo-pass-2026');
      await away(page);
      await settle(page, 600);
    },
  },
  {
    file: 'users-create-level',
    url: '?demo=superuser',
    clip: { selector: TOP_POPUP },
    setup: async (page) => {
      await settle(page, 2500);
      await openCreateUser(page);
      const dialog = page.getByRole('dialog', { name: 'Create user' });
      const inputs = dialog.locator('input.graph_customize_input');
      await inputs.nth(0).fill('a.kebede');
      await inputs.nth(1).fill('Abebe Kebede');
      await inputs.nth(2).fill('Demo-pass-2026');
      await inputs.nth(3).fill('Demo-pass-2026');
      await dialog.getByRole('button', { name: 'Next' }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'users-grant-history',
    url: '?demo=admin',
    clip: { selector: TOP_POPUP },
    setup: async (page) => {
      await settle(page, 2500);
      await modifyAnalyst(page);
      const modify = page.getByRole('dialog', { name: 'Modify User' });
      await modify.getByRole('button', { name: 'Next' }).click();
      await settle(page, 800);
      await modify.getByRole('button', { name: /Privileges/ }).click();
      await settle(page, 1200);
      const popup = page.getByRole('dialog', { name: 'Privileges' });
      await popup.getByRole('combobox', { name: 'Privilege to add' }).selectOption('tasks:read_all');
      await popup.getByRole('button', { name: 'Add', exact: true }).click();
      await popup.getByRole('textbox', { name: 'Reason, tasks:read_all' }).fill('Covers the team lead during annual leave');
      await popup.getByRole('button', { name: /^History/ }).click();
      await popup.locator('.users_grant_card.is-history').scrollIntoViewIfNeeded();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    file: 'service-accounts-create',
    url: '?demo=admin',
    clip: { selector: TOP_POPUP },
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Service Accounts');
      await frontWindow(page).getByRole('button', { name: /Create service account/ }).first().click();
      await settle(page, 900);
      const dialog = page.getByRole('dialog', { name: 'Create service account' });
      const inputs = dialog.locator('input.graph_customize_input');
      await inputs.nth(0).fill('case_ingest_service');
      await inputs.nth(1).fill('Case ingest service');
      await dialog.getByRole('button', { name: 'Next' }).click();
      await settle(page, 1200);
      await dialog.locator('.service_target_domain_card').first().click({ force: true });
      await settle(page, 600);
      await dialog.getByPlaceholder('e.g. 10.0.0.10').fill('demo-storage.local');
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    file: 'service-accounts-existing',
    url: '?demo=admin',
    clip: { selector: TOP_POPUP },
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Service Accounts');
      await frontWindow(page).getByRole('button', { name: /Existing service accounts/ }).first().click();
      await settle(page, 1200);
      await page.getByRole('button', { name: /Show a brief|demo-ingest/ }).first().click();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    file: 'configuration-connections',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await configurationTab(page, 'Connections'); },
  },
  {
    file: 'configuration-rules',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await configurationTab(page, 'Rules'); },
  },
  {
    file: 'configuration-lineage',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await domainPart(page, 'Score lineage'); },
  },
  {
    // B-61: the Services block with the External access switch.
    file: 'configuration-external-access',
    url: '?demo=admin',
    clip: { selector: '.settings_block:has([aria-label="Services"])' },
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Configuration');
      await settle(page, 1500);
      await page.locator('.settings_block:has([aria-label="Services"])').first().scrollIntoViewIfNeeded();
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    // B-61: the administrators' line while external access is off.
    file: 'workspace-external-access-off',
    url: '?demo=admin&external=off',
    setup: async (page) => { await settle(page, 3000); await away(page); },
  },
  {
    file: 'configuration-tools',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await configurationTab(page, 'Tools'); },
  },
  {
    file: 'configuration-activity',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await configurationTab(page, 'Activity log'); },
  },
  {
    file: 'configuration-export',
    url: '?demo=admin',
    clip: { selector: '.config_window_dialog' },
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Configuration');
      await settle(page, 1500);
      await frontWindow(page).getByRole('button', { name: 'Export', exact: true }).click();
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    file: 'configuration-reader',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await launch(page, 'Configuration'); await settle(page, 2000); },
  },
  {
    file: 'vigilance',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await settingsTab(page, 'Linkx Vigilance'); await settle(page, 1500); },
  },
  {
    file: 'libraries-icons',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Icon sets/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'system-panel-admin',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await page.getByRole('button', { name: 'Navigate to System Panel' }).click();
      await settle(page, 1500);
      await page.getByRole('tab', { name: /Administration/ }).first().click().catch(() => {});
      await away(page);
      await settle(page, 2500);
    },
  },
];
