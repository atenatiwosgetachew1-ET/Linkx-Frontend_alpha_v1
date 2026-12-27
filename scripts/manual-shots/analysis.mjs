// The manual's Part 2 shots (getting data in and running analyses): the
// Source window, the quick analysis panel and the Tasks window. Same shape as
// the core list in ../manual-shots.mjs; demo data only.
import { frontWindow, homeAtTop, launch, settle, sourceTo } from './helpers.mjs';

const away = (page) => page.mouse.move(1300, 880);
const CSV = Buffer.from('ACCOUNTNO,BENACCOUNTNO,AMOUNT,TRANSACTIONDATE\nDEMO-0100200,DEMO-0100311,4800,2026-11-30\nDEMO-0100311,DEMO-0100422,4750,2026-11-30\n');
const demoFile = { name: 'demo_transfers_2026-11.csv', mimeType: 'text/csv', buffer: CSV };

// A new Source window, on a batch input, at its first workflow page.
const sourceInput = async (page, input) => {
  await launch(page, 'Source');
  const win = frontWindow(page);
  await win.getByRole('button', { name: new RegExp(`^${input}`) }).click();
  await win.getByRole('button', { name: 'Continue' }).click();
  await settle(page, 2500);
  return win;
};

export default [
  {
    // The Storage page on ClickHouse (2026-12-04): connected to the demo's
    // invented server, every table listed, two ticked.
    file: 'source-storage-clickhouse',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const win = await sourceInput(page, 'Storage');
      await win.getByRole('button', { name: 'ClickHouse', exact: true }).click();
      await settle(page, 800);
      await win.getByLabel('ClickHouse address').fill('demo-clickhouse');
      await win.getByRole('button', { name: 'Connect', exact: true }).click();
      await settle(page, 1500);
      await win.getByRole('button', { name: 'Search', exact: true }).click();
      await settle(page, 1500);
      const rows = win.locator('table tbody tr');
      for (let i = 0; i < Math.min(2, await rows.count()); i += 1) await rows.nth(i).locator('input[type="checkbox"]').check().catch(() => rows.nth(i).click());
      await away(page);
      await settle(page, 600);
    },
  },
  {
    file: 'source-modes',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Source');
      await frontWindow(page).getByRole('button', { name: /^Live \/ streaming data/ }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'source-upload',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const win = await sourceInput(page, 'Upload file');
      await win.locator('input[type="file"]').first().setInputFiles(demoFile);
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'source-broker',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const win = await sourceInput(page, 'Message broker');
      await win.getByRole('button', { name: 'Show connection form' }).click().catch(() => {});
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'source-elastic',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const win = await sourceInput(page, 'Elasticsearch');
      await win.getByRole('button', { name: 'Show connection form' }).click().catch(() => {});
      await settle(page, 600);
      const box = win.getByRole('textbox', { name: 'Elasticsearch keyword' });
      await box.fill('Hana');
      await box.press('Enter');
      await settle(page, 1500);
      await win.locator('table tbody tr').first().locator('input[type="checkbox"]').check().catch(() => {});
      await away(page);
      await settle(page, 800);
    },
  },
  {
    file: 'source-filter',
    url: '?demo=analyst',
    clip: { selector: 'form.source_window_df_filter' },
    setup: async (page) => {
      await settle(page, 2500);
      await sourceTo(page, 'dataframe');
      const win = frontWindow(page);
      await win.getByRole('button', { name: /^Filter dataframe/ }).click();
      const dialog = page.getByRole('dialog', { name: 'Filter dataframe' });
      await dialog.getByRole('tab', { name: /^Rows/ }).click();
      await dialog.getByRole('button', { name: 'Add condition' }).click();
      await dialog.getByLabel('Condition 1 column').selectOption('AMOUNT');
      await dialog.getByLabel('Condition 1 operator').selectOption('gte');
      await dialog.getByLabel('Condition 1 value').fill('5000');
      await dialog.getByRole('button', { name: 'Count rows' }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'source-mapping',
    url: '?demo=analyst',
    clip: { selector: 'form.source_window_df_filter' },
    setup: async (page) => {
      await settle(page, 2500);
      await sourceTo(page, 'dataframe');
      await frontWindow(page).getByRole('button', { name: /^Map columns/ }).click();
      await settle(page, 1200);
      const dialog = page.getByRole('dialog', { name: 'Map columns' });
      await dialog.getByLabel('Column for CHANNEL').selectOption('BRANCH').catch(() => {});
      await away(page);
      await settle(page, 800);
    },
  },
  {
    file: 'source-close',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await sourceTo(page, 'stream');
      await page.getByRole('button', { name: /^Close Source/ }).first().click();
      await page.getByRole('dialog', { name: 'Analysis still running' }).waitFor();
      await away(page);
      await settle(page, 800);
    },
  },
  {
    file: 'quick-file',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await page.locator('#workspace-home-file-input').setInputFiles(demoFile);
      await away(page);
      await homeAtTop(page);
      await settle(page, 1200);
    },
  },
  // The session configuration folded, once a source is chosen (owner,
  // 2026-12-01): its values as badges on one line. A close-up of the panel.
  ...[
    ['quick-folded-batch', 'Batch Source (1hr)', /Hadoop Cluster/],
    ['quick-folded-realtime', 'Real-time Source', /Kafka broker/],
  ].map(([file, input, card]) => ({
    file,
    url: '?demo=analyst',
    clip: { selector: 'section.workspace_home_panel' },
    setup: async (page) => {
      await settle(page, 2500);
      const panel = page.getByRole('region', { name: 'Quick analysis' });
      await panel.getByText(input).click();
      await panel.getByRole('button', { name: card }).click();
      await away(page);
      await homeAtTop(page);
      await settle(page, 1000);
    },
  })),
  {
    file: 'quick-review',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      const panel = page.getByRole('region', { name: 'Quick analysis' });
      await panel.getByText('Batch Source (1hr)').click();
      await panel.getByRole('button', { name: /Hadoop Cluster/ }).click();
      await panel.getByRole('button', { name: /Session configuration/ }).click();
      await away(page);
      await homeAtTop(page);
      await settle(page, 1000);
    },
  },
  {
    file: 'tasks-finished',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await settle(page, 1200);
      await frontWindow(page).getByRole('group', { name: 'History' }).getByRole('option').first().click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'tasks-evidence',
    url: '?demo=analyst',
    clip: { selector: '.tasks_evidence_dialog' },
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await settle(page, 1200);
      const win = frontWindow(page);
      await win.getByRole('group', { name: 'History' }).getByRole('option').first().click();
      await settle(page, 800);
      await win.getByRole('button', { name: 'Save as evidence' }).click();
      await settle(page, 800);
      await page.locator('.tasks_evidence_dialog textarea').fill('Funds collected in the hub account and moved on within hours.');
      await away(page);
      await settle(page, 600);
    },
  },
  // The Tasks window as it opens: running and finished runs (2026-12-25).
  {
    file: 'tasks-window',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await settle(page, 1500);
      await frontWindow(page).getByRole('group', { name: 'History' }).getByRole('option').first().click();
      await away(page);
      await settle(page, 1000);
    },
  },
  // Clear finished tasks asks first (2026-12-25).
  {
    file: 'tasks-clear-confirm',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await settle(page, 1500);
      await frontWindow(page).getByRole('button', { name: 'Clear finished tasks' }).click();
      await page.getByRole('dialog').last().waitFor();
      await settle(page, 600);
    },
  },
  // An expired task with Reconfirm (demo lifecycles, 2026-12-25).
  {
    file: 'tasks-expired',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Tasks');
      await settle(page, 1500);
      await frontWindow(page).getByRole('option', { name: /Expired/ }).first().click();
      await away(page);
      await settle(page, 1000);
    },
  },
  {
    file: 'tasks-log',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await sourceTo(page, 'stream');
      await frontWindow(page).getByRole('button', { name: 'Show task' }).click();
      await away(page);
      await settle(page, 2000);
    },
  },
];
