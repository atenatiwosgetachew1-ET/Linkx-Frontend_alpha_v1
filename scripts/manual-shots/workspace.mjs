// The manual's shots for the workspace chapters added 2026-12-26: Help's
// topic sections, the quick panel's refusals, the folded right panel, the
// lock and sign-in notices, the Analyst note kept in this tab only and the
// Presentation boards (see ../manual-shots.mjs).
// Not taken: windows-restore-will-not-open. The demo keeps no state across a
// reload (privileges, sessions, tasks), so every kept window opens again.
import { changedEvidenceGraph, frontWindow, homeAtTop, launch, openEvidenceGraph, settle } from './helpers.mjs';

const away = (page) => page.mouse.move(1300, 880);

// Help, from the footer (as workspace-help).
const openHelp = async (page) => {
  const helpLink = page.getByRole('navigation', { name: 'Footer links' }).getByRole('button', { name: 'Help' });
  await helpLink.click();
  if (!(await page.locator('.help_popup').waitFor({ timeout: 5000 }).then(() => true, () => false))) await helpLink.click();
  await page.locator('.help_popup').waitFor();
  await settle(page, 800);
};

// The quick panel: Batch Source (1hr) ▸ Kafka Broker ▸ Analyze.
const quickRun = async (page) => {
  const panel = page.getByRole('region', { name: 'Quick analysis' });
  await panel.getByText('Batch Source (1hr)').click();
  await panel.getByRole('button', { name: /Kafka Broker/ }).click();
  await panel.getByRole('button', { name: /Analyze/ }).click();
  await away(page);
  await settle(page, 2000);
  return panel;
};

// Locked by the idle clock (as lock-screen): past the demo's 15 minutes.
const lockNow = async (page) => {
  await page.clock.fastForward('16:00');
  await page.getByRole('dialog', { name: 'Workspace locked' }).waitFor();
  await settle(page, 800);
};

export default [
  {
    // A quick analysis ends: the finish notice and the verdict line
    // (retaken from the demo 2026-12-26).
    file: 'quick-finished',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await quickRun(page);
      await page.locator('.linkx_notice', { hasText: /Quick analysis (finished|failed)/ }).first().waitFor({ timeout: 120000 });
      await homeAtTop(page);
      await away(page);
      await settle(page, 600);
    },
  },
  {
    // The bell's list: a message confirmed, the demo's STR alert notice.
    file: 'notifications-list',
    url: '?demo=analyst',
    floating: true,
    clip: { selector: '.workspace_notices_panel' },
    setup: async (page) => {
      await settle(page, 2500);
      await page.evaluate(() => window.alert('Graph export failed: the Service refused the file.'));
      await settle(page, 400);
      await page.keyboard.press('Enter');
      await settle(page, 600);
      await page.getByRole('button', { name: /^Notifications/ }).click();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    // Help ▸ The workspace's chevron ▸ The system panel, read a little.
    file: 'help-sections',
    url: '?demo=analyst',
    floating: true,
    clip: { selector: '.help_popup' },
    setup: async (page) => {
      await settle(page, 2500);
      await openHelp(page);
      await page.getByRole('button', { name: 'Show the sections of The workspace', exact: true }).click();
      await settle(page, 500);
      await page.getByRole('list', { name: 'Sections of The workspace' }).getByRole('button', { name: 'The system panel', exact: true }).click();
      await settle(page, 1200);
      await page.locator('article.help_chapter').evaluate((body) => { body.scrollBy({ top: 120, behavior: 'instant' }); });
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    // A view-only account: the quick panel says why it offers nothing.
    file: 'quick-not-offered',
    url: '?demo=viewer',
    clip: { selector: 'section.workspace_home_panel' },
    setup: async (page) => {
      await settle(page, 2500);
      await page.getByText('Your account cannot run analyses, so the quick analysis is not offered here.').waitFor();
      await away(page);
      await homeAtTop(page);
    },
  },
  {
    // The right panel folded to its rail, a Graph window in front.
    file: 'workspace-right-rail',
    url: '?demo=analyst',
    clip: { selector: 'nav[aria-label="Right workspace navigation rail"]' },
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Graph');
      await page.getByRole('button', { name: 'Collapse right panel' }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    // Stop while the quick analysis runs: it asks first.
    file: 'quick-stop-confirm',
    url: '?demo=analyst',
    clip: { selector: '.linkx_confirm_box:has-text("Stop the quick analysis?")' },
    setup: async (page) => {
      await settle(page, 2500);
      const panel = await quickRun(page);
      await panel.getByRole('button', { name: 'Stop', exact: true }).click();
      await page.getByText('Stop the quick analysis?').waitFor();
      await away(page);
      await settle(page, 600);
    },
  },
  {
    // &unlockfail: the unlock is refused; said before the sign-out.
    file: 'lock-unlock-failed',
    url: '?demo=analyst&unlockfail',
    clock: true,
    setup: async (page) => {
      await settle(page, 2500);
      await lockNow(page);
      // The clock holds still, so the sign-out after the pause waits.
      await page.clock.pauseAt(Date.now() + 17 * 60 * 1000);
      await page.getByRole('slider', { name: 'Slide to unlock' }).press('End');
      await page.getByText('Unlock failed. Signing out for a fresh session.').first().waitFor();
      await away(page);
      await settle(page, 600);
    },
  },
  {
    // Sign out on the lock screen asks first, with what would be lost.
    file: 'lock-sign-out-confirm',
    url: '?demo=analyst',
    clock: true,
    setup: async (page) => {
      await settle(page, 2500);
      await changedEvidenceGraph(page);
      await lockNow(page);
      await page.getByRole('dialog', { name: 'Workspace locked' }).getByRole('button', { name: 'Sign out', exact: true }).click();
      await page.getByText('Sign out now?').waitFor();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    // &autologinfail: the default account could not sign in.
    file: 'auth-not-signed-in',
    url: '?demo=analyst&autologinfail',
    clip: { selector: '.linkx_notice_stack' },
    setup: async (page) => {
      await page.getByText('Not signed in').first().waitFor({ timeout: 15000 });
      await away(page);
      await settle(page, 800);
    },
  },
  {
    // &note=unavailable: the Service keeps no note for this account.
    file: 'analyst-note-tab-only',
    url: '?demo=analyst&note=unavailable',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Analyst note');
      await page.getByRole('textbox', { name: 'Note text' }).fill('Follow up the transfers between the two demo accounts on Monday.');
      await page.getByText('Kept in this tab only').first().waitFor();
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    // Presentation ▸ Boards: saved, then Replace saved board asks first.
    file: 'presentation-boards',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await launch(page, 'Graph');
      await launch(page, 'Presentation');
      const presentation = page.getByRole('dialog', { name: 'Presentation', exact: true });
      await settle(page, 1500);
      const menu = presentation.locator('details.presentation_board_menu');
      await menu.locator('summary').click();
      await menu.locator('input').fill('Morning review');
      await menu.getByRole('button', { name: 'Save board', exact: true }).click();
      await settle(page, 600);
      if (!(await menu.evaluate((node) => node.open))) await menu.locator('summary').click();
      await menu.getByRole('button', { name: 'Replace saved board', exact: true }).click();
      await page.locator('#presentation-board-replace-question').waitFor();
      await away(page);
      await settle(page, 800);
    },
  },
];
