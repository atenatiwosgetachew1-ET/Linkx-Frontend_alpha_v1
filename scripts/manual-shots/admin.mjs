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
    // Domains ▸ Column mapping (retaken from the demo 2026-12-26).
    file: 'configuration-column-mapping',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await domainPart(page, 'Column mapping'); },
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
  // Domain profiles (superuser) and New domain (2026-12-25, chapter 17b).
  {
    file: 'configuration-profiles',
    url: '?demo=superuser',
    setup: async (page) => { await settle(page, 2500); await configurationTab(page, 'Domain profiles'); await settle(page, 1500); },
  },
  {
    file: 'configuration-new-domain',
    url: '?demo=superuser',
    setup: async (page) => {
      await settle(page, 2500);
      await configurationTab(page, 'Domain profiles');
      await settle(page, 1500);
      await frontWindow(page).getByRole('button', { name: /^New domain/ }).first().click();
      await away(page);
      await settle(page, 1200);
    },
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
  // Libraries pages (2026-12-25, chapters 18 and 18a).
  {
    file: 'libraries-graph-rendering',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Graph rendering/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'libraries-report-templates',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Report templates/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'libraries-graph-defaults',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Graph defaults/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'libraries-table-defaults',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Table defaults/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'libraries-chart-defaults',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1200);
      await frontWindow(page).getByRole('button', { name: /^Chart defaults/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'libraries-rules-confirm',
    url: '?demo=admin',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Libraries');
      await settle(page, 1500);
      await frontWindow(page).getByRole('button', { name: 'Remove', exact: true }).first().click();
      await away(page);
      await settle(page, 400);
    },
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
// Settings ▸ Integration (2026-12-25, chapter 5b).
  {
    file: 'integration',
    url: '?demo=admin',
    setup: async (page) => { await settle(page, 2500); await settingsTab(page, 'Integration'); await settle(page, 800); },
  },
  // Switching an account off asks first (2026-12-25, chapter 15).
  {
    file: 'users-switch-off',
    url: '?demo=admin',
    clip: { selector: '[role="dialog"]:has-text("Switch off demo.analyst?")' },
    setup: async (page) => {
      await settle(page, 2500);
      await existingUsers(page);
      await page.getByRole('switch', { name: 'Deactivate demo.analyst' }).first().click({ force: true });
      await page.getByText('Switch off demo.analyst?').first().waitFor();
      await away(page);
      await settle(page, 600);
    },
  },
  // Closing Modify User with unsaved changes asks first (2026-12-25, chapter 15).
  {
    file: 'users-discard',
    url: '?demo=admin',
    clip: { selector: '[role="dialog"]:has-text("Discard the changes to demo.analyst?")' },
    setup: async (page) => {
      await settle(page, 2500);
      await modifyAnalyst(page);
      const modify = page.getByRole('dialog', { name: 'Modify User' });
      await modify.getByLabel('Display name').first().fill('Demo Analyst (acting lead)');
      await page.keyboard.press('Escape');
      await page.getByText('Discard the changes to demo.analyst?').first().waitFor();
      await away(page);
      await settle(page, 600);
    },
  },
  // The new client secret, shown once (2026-12-25, chapter 16).
  {
    file: 'service-accounts-secret',
    url: '?demo=admin',
    clip: { selector: '.settings_page:has(.settings_secret_notice)' },
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Service Accounts');
      await frontWindow(page).getByRole('button', { name: /Create service account/ }).first().click();
      await settle(page, 900);
      const dialog = page.getByRole('dialog', { name: 'Create service account' });
      await dialog.locator('input.graph_customize_input').nth(0).fill('case_ingest_service');
      await dialog.getByRole('button', { name: 'Next' }).click();
      await settle(page, 1200);
      await dialog.getByRole('button', { name: 'Create service account' }).click();
      await page.getByText('New client secret').first().waitFor();
      await away(page);
      await settle(page, 1000);
    },
  },
  // Pausing the engine asks first (2026-12-25, chapter 20).
  {
    file: 'vigilance-pause-confirm',
    url: '?demo=admin',
    clip: { selector: '[role="dialog"]:has-text("Pause Linkx Vigilance")' },
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Linkx Vigilance');
      await settle(page, 1500);
      await page.locator('.settings_switch:has-text("Engine on") input[role="switch"]').first().click({ force: true });
      await page.getByText('No new windows are analysed').first().waitFor();
      await away(page);
      await settle(page, 600);
    },
  },
  // Re-analyse history: the date and time to start again from (chapter 20).
  {
    file: 'vigilance-rewind',
    url: '?demo=admin',
    clip: { selector: '.config_window_dialog' },
    setup: async (page) => {
      await settle(page, 2500);
      await settingsTab(page, 'Linkx Vigilance');
      await settle(page, 1500);
      await page.getByRole('button', { name: /^Re-analyze/ }).first().click();
      await settle(page, 600);
      await page.locator('.config_window_dialog input[type="datetime-local"]').fill('2026-12-20T08:30');
      await page.locator('.config_window_dialog header h4').click(); // the field not left in focus
      await away(page);
      await settle(page, 600);
    },
  },
];
