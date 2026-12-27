// Shared steps for the manual's screenshots (see ../manual-shots.mjs).
// Each chapter group may keep its own shots in a file beside this one,
// exporting a default array of { file, url, setup, floating?, clock?, clip? }.
// Settle: let the windows open, the fonts load and the animations end.
export const settle = (page, ms = 1500) => page.waitForTimeout(ms);
// The central workspace back at its top (owner, 2026-12-04): clicking in the
// quick analysis panel scrolls it into view, which left the shots scrolled.
// Every scrolled box around the panel goes back to 0, at once.
export const homeAtTop = async (page) => {
  await page.evaluate(() => {
    const panel = document.querySelector('[aria-label="Quick analysis"]');
    for (let box = panel?.parentElement; box; box = box.parentElement) {
      if (box.scrollTop) {
        box.style.scrollBehavior = 'auto';
        box.scrollTop = 0;
        box.style.scrollBehavior = '';
      }
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await settle(page, 600);
};
// The window in front: the docked dock, or the top floating window.
export const frontWindow = (page) => page.locator('.workspace_window_dock, article.workspace_window').last();
// A launcher button, by its name (Source, Reports, Tasks, Settings, Dock…).
export const launch = async (page, name) => {
  await page.getByRole('navigation', { name: 'Workspace launcher' }).getByRole('button', { name, exact: true }).first().click();
  await page.mouse.move(1300, 880); // no tooltip left in the picture
  await settle(page, 1200);
};
// The first Service evidence opened as a graph (Reports ▸ Service evidence ▸ Open graph).
export const openEvidenceGraph = async (page) => {
  await launch(page, 'Reports');
  const reports = frontWindow(page);
  await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
  await settle(page, 1200);
  await reports.locator('table tbody tr').first().click();
  await settle(page, 1200);
  await page.getByRole('button', { name: 'Open graph' }).click();
  await page.mouse.move(1300, 880);
  await settle(page, 5000);
};
// The demo evidence graph with a change not saved to evidence (its hub's
// evidence pinned), so Sign out now?, the lock screen and the inactivity
// warning list what a sign-out would lose. The hub as drawn when docked.
export const changedEvidenceGraph = async (page) => {
  await openEvidenceGraph(page);
  await page.mouse.click(569, 491, { button: 'right' });
  await settle(page, 600);
  await page.getByRole('menuitem', { name: /Evidence/ }).first().hover();
  await settle(page, 400);
  await page.getByRole('menuitem', { name: 'Pin Evidence', exact: true }).last().click();
  await page.mouse.move(1300, 880);
  await settle(page, 1200);
};
// Settings ▸ a tab (Users, Service Accounts…), as an administrator.
export const settingsTab = async (page, tab) => {
  await launch(page, 'Settings');
  await frontWindow(page).getByRole('button', { name: new RegExp(`^${tab}`) }).first().click();
  await page.mouse.move(1300, 880);
  await settle(page, 1500);
};
// Users ▸ Existing users.
export const existingUsers = async (page) => {
  await settingsTab(page, 'Users');
  await frontWindow(page).getByRole('button', { name: /Existing users/ }).click();
  await settle(page, 1200);
};
// A Source window walked to a step: 'start' | 'storage' | 'dataframe' | 'stream'.
export const sourceTo = async (page, step) => {
  await launch(page, 'Source');
  const win = frontWindow(page);
  if (step === 'start') return;
  await win.getByRole('button', { name: /^Storage/ }).click();
  await win.getByRole('button', { name: 'Continue' }).click();
  await settle(page, 2500);
  await win.getByPlaceholder('Search files by keyword').fill('transactions');
  await win.getByPlaceholder('Search files by keyword').press('Enter');
  await settle(page, 1500);
  const rows = win.locator('table tbody tr');
  for (let i = 0; i < Math.min(2, await rows.count()); i += 1) await rows.nth(i).locator('input[type="checkbox"]').check().catch(() => rows.nth(i).click());
  await page.mouse.move(1300, 880);
  await settle(page, 600);
  if (step === 'storage') return;
  await win.getByRole('button', { name: 'Continue' }).click();
  await page.mouse.move(1300, 880);
  await settle(page, 3500);
  if (step === 'dataframe') return;
  await win.getByRole('button', { name: 'Analyze' }).click();
  await page.mouse.move(1300, 880);
  await settle(page, 3500);
};
