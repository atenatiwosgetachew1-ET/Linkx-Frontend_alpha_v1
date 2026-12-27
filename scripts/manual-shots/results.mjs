// The manual's shots for Part 2 "Analysts", working with results: the
// Graph window and its cards, Table and Chart, Reports and evidence, the
// analyst note, STR alerts and the co-analyst (see ../manual-shots.mjs).
// Placed by hand (owner, 2026-12-01), not taken here: graph-profile (an
// actor profile needs domain settings the demo lacks) and co-analyst. The
// manual shows them as templates until their files are in manual/images/.
import { frontWindow, launch, openEvidenceGraph, settle } from './helpers.mjs';

const away = (page) => page.mouse.move(1300, 880);
// The hub of the demo evidence graph, as drawn in a docked Graph window.
const HUB = { x: 569, y: 491 };

// Reports ▸ Alert reports.
const alertReports = async (page) => {
  await launch(page, 'Reports');
  await frontWindow(page).getByRole('tab', { name: /Alert reports/ }).first().click();
  await away(page);
  await settle(page, 1500);
};

// An alert's details (the nth row of the list), on a tab.
const alertDetails = async (page, row, tab = 'Analysis') => {
  await alertReports(page);
  await frontWindow(page).locator('table tbody tr').nth(row).click();
  await settle(page, 1000);
  if (tab !== 'Overview') await page.getByRole('tab', { name: tab, exact: true }).click();
  await away(page);
  await settle(page, 1000);
};

// Reports ▸ My graphs.
const myGraphs = async (page) => {
  await launch(page, 'Reports');
  await frontWindow(page).getByRole('tab', { name: /My graphs/ }).first().click();
  await away(page);
  await settle(page, 1500);
};

const openNamedGraph = async (page, name) => {
  await myGraphs(page);
  await frontWindow(page).getByRole('row', { name }).click();
  await page.getByRole('button', { name: 'Open', exact: true }).click();
};

export default [
  {
    file: 'alerts-list',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await alertReports(page); },
  },
  {
    file: 'alerts-overview',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await alertDetails(page, 0, 'Overview'); },
  },
  {
    file: 'alerts-analyse',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await alertDetails(page, 0); },
  },
  {
    file: 'alerts-extract',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 1);
      await page.getByRole('button', { name: 'Extract results' }).click();
      await away(page);
      await settle(page, 5000);
    },
  },
  {
    file: 'alerts-feedback',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 1);
      await page.getByRole('button', { name: 'Extract results' }).click();
      await settle(page, 5000);
      await page.getByRole('button', { name: 'Result' }).click();
      await away(page);
      await settle(page, 1500);
    },
  },
  // STR alerts (2026-12-25): the send question, a feedback not confirmed,
  // a refused start (demo flags &alerts=lost, too_large).
  {
    file: 'alerts-send-confirm',
    url: '?demo=analyst',
    clip: { selector: '[role="dialog"]:has-text("Send the feedback?")' },
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 1);
      await page.getByRole('button', { name: 'Extract results' }).click();
      await settle(page, 5000);
      await page.getByRole('button', { name: /^Send feedback/ }).click();
      await page.getByText('Send the feedback?').first().waitFor();
      await settle(page, 600);
    },
  },
  {
    file: 'alerts-not-confirmed',
    url: '?demo=analyst&alerts=lost',
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 1);
      await page.getByRole('button', { name: 'Extract results' }).click();
      await settle(page, 5000);
      await page.getByRole('button', { name: /^Send feedback/ }).click();
      await page.getByRole('button', { name: 'Send', exact: true }).click();
      await away(page);
      await settle(page, 2500);
    },
  },
  {
    file: 'alerts-too-large',
    url: '?demo=analyst&alerts=too_large',
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 0);
      await page.getByRole('button', { name: /^Run link analysis/ }).click();
      await away(page);
      await settle(page, 2000);
    },
  },
  {
    file: 'alerts-sent',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await alertDetails(page, 3); },
  },
  {
    file: 'alerts-supervisor',
    url: '?demo=manager',
    setup: async (page) => {
      await settle(page, 2500);
      await alertReports(page);
      await frontWindow(page).getByRole('combobox', { name: 'Assigned' }).selectOption('all');
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'alerts-pdf-options',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await alertDetails(page, 1);
      await page.getByRole('button', { name: 'Extract results' }).click();
      await settle(page, 5000);
      await page.getByRole('button', { name: 'Options', exact: true }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  // Reports ▸ My graphs.
  {
    file: 'my-graphs-tab',
    url: '?demo=analyst',
    setup: async (page) => { await settle(page, 2500); await myGraphs(page); },
  },
  {
    file: 'my-graphs-details',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await myGraphs(page);
      await frontWindow(page).locator('table tbody tr').first().click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'my-graphs-save',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await myGraphs(page);
      await frontWindow(page).locator('table tbody tr').first().click();
      await settle(page, 1000);
      await page.getByRole('button', { name: 'Open', exact: true }).click();
      await settle(page, 5000);
      await page.getByRole('button', { name: 'Save to My graphs' }).last().click();
      await away(page);
      await settle(page, 1200);
    },
  },
  // The Graph window.
  {
    file: 'workspace-presentation',
    url: '?demo=analyst',
    setup: async (page) => {
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as table', exact: true }).click();
      await page.getByRole('tablist', { name: 'Open windows' }).getByRole('tab', { name: /^Graph/ }).click();
      await frontWindow(page).getByRole('button', { name: 'Open as chart', exact: true }).click();
      await launch(page, 'Presentation');
      const presentation = page.getByRole('dialog', { name: 'Presentation', exact: true });
      await presentation.locator('.presentation_pane[data-has-window]').nth(2).waitFor();
      await settle(page, 1200);
    },
  },
  {
    file: 'graph-timeline-layout',
    url: '?demo=analyst',
    setup: async (page) => {
      await openNamedGraph(page, /A year of transfers/);
      await frontWindow(page).getByRole('button', { name: 'Layout', exact: true }).click({ button: 'right' });
      await page.getByRole('dialog', { name: 'Graph layout' }).getByRole('button', { name: /^Timeline/ }).click();
      await away(page);
      await settle(page, 2000);
    },
  },
  {
    file: 'graph-geo-location',
    url: '?demo=analyst',
    setup: async (page) => {
      await openNamedGraph(page, /Located parties \(geo location\)/);
      await page.getByRole('tab', { name: 'Analysis settings', exact: true }).click();
      await page.getByRole('checkbox', { name: 'Show actor profile on node click' }).uncheck();
      const mode = page.getByRole('combobox', { name: 'Show the location' });
      if (!await mode.isVisible()) await page.getByRole('button', { name: 'Geo location', exact: true }).click();
      await mode.selectOption('selected');
      const span = page.getByRole('spinbutton', { name: 'Map shown, kilometres across' });
      await span.fill('12');
      await span.press('Enter');
      const canvas = frontWindow(page).locator('.graph_canvas');
      await page.waitForFunction(() => document.querySelector('.graph_canvas')?._cyreg?.cy?.nodes('[geo]').length);
      const entity = await canvas.evaluate((element) => {
        const cy = element._cyreg.cy;
        const node = cy.nodes('[geo]').min((entry) => {
          const { x, y } = entry.renderedPosition();
          return Math.hypot(x - cy.width() / 2, y - cy.height() / 2);
        }).ele;
        const { x, y } = node.renderedPosition();
        const bounds = element.getBoundingClientRect();
        return { x: bounds.left + x, y: bounds.top + y };
      });
      await page.mouse.click(entity.x, entity.y);
      await span.evaluate((input) => input.scrollIntoView({ block: 'center' }));
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'graph-context-menu',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.mouse.click(HUB.x, HUB.y, { button: 'right' });
      await settle(page, 800);
    },
  },
  {
    file: 'graph-export-menu',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Export', exact: true }).click();
      await settle(page, 800);
    },
  },
  {
    file: 'graph-overlay-menu',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'On-graph components' }).click();
      const menu = page.getByRole('menu', { name: 'On-graph components', exact: true });
      await menu.getByRole('menuitemcheckbox', { name: 'Grid lines' }).click();
      await menu.getByRole('menuitemradio', { name: 'Graph units', exact: false }).waitFor();
      await page.mouse.move(600, 880);
      await settle(page, 800);
    },
  },
  {
    file: 'graph-report-dialog',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Export', exact: true }).click();
      await page.getByText('Generate report…').click();
      await away(page);
      await settle(page, 2000);
    },
  },
  {
    file: 'graph-filter',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.getByRole('tab', { name: 'Filter nodes' }).click();
      await settle(page, 800);
      await page.getByRole('textbox', { name: 'Find nodes' }).fill('Demo Trading');
      await page.getByText('Include linked nodes').click();
      await page.getByRole('button', { name: 'Search', exact: true }).click();
      await away(page);
      await settle(page, 2500);
    },
  },
  // The side panel and the styling popups (manual step 3, 2026-12-24).
  {
    file: 'graph-info-tab',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.mouse.click(HUB.x, HUB.y);
      // The demo has no profile details: the empty card would cover the graph.
      await page.keyboard.press('Escape');
      await page.getByRole('tab', { name: 'Graph info' }).click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'graph-settings-tab',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.getByRole('tab', { name: 'Analysis settings' }).click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'graph-customize',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.mouse.click(HUB.x, HUB.y);
      await settle(page, 600);
      await frontWindow(page).getByRole('button', { name: 'Customize', exact: true }).click();
      await page.getByRole('dialog').first().waitFor();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'graph-formatting',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Conditional formatting', exact: true }).click();
      await page.getByRole('button', { name: '+ Node rule' }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'graph-snap',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Export', exact: true }).click();
      await page.getByText('Take a snap…').click();
      await page.getByText('No preview').or(page.locator('.graph_snap_preview img, .graph_snap_dialog img')).first().waitFor({ timeout: 8000 }).catch(() => {});
      await away(page);
      await settle(page, 2500);
    },
  },
  {
    file: 'graph-pinned',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await page.mouse.click(HUB.x, HUB.y, { button: 'right' });
      await settle(page, 600);
      await page.getByRole('menuitem', { name: /Evidence/ }).first().hover();
      await settle(page, 400);
      await page.getByRole('menuitem', { name: 'Pin Evidence', exact: true }).last().click();
      await settle(page, 800);
      await frontWindow(page).getByRole('button', { name: 'Expand Pinned Evidence' }).click().catch(() => {});
      await away(page);
      await settle(page, 1500);
    },
  },
  // Table and Chart windows (2026-12-25: window, print popup, chart reset).
  {
    file: 'table-window',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as table' }).click();
      await away(page);
      await settle(page, 3000);
    },
  },
  {
    file: 'table-print',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as table' }).click();
      await settle(page, 3000);
      await frontWindow(page).getByRole('button', { name: 'Export' }).click();
      await page.getByRole('menuitem', { name: 'Print table…' }).click();
      await away(page);
      await settle(page, 2500);
    },
  },
  {
    file: 'chart-window',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as chart' }).click();
      await away(page);
      await settle(page, 5000);
    },
  },
  {
    file: 'chart-reset-confirm',
    url: '?demo=analyst',
    clip: { selector: '[role="dialog"]:has-text("Remove every chart?")' },
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as chart' }).click();
      await settle(page, 5000);
      await frontWindow(page).getByRole('button', { name: /^Reset/ }).click();
      await page.getByText('Remove every chart?').first().waitFor();
      await settle(page, 600);
    },
  },
  {
    file: 'table-columns',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as table' }).click();
      await settle(page, 3000);
      await frontWindow(page).getByRole('button', { name: 'Columns' }).click();
      await settle(page, 800);
    },
  },
  {
    file: 'chart-new-menu',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await openEvidenceGraph(page);
      await frontWindow(page).getByRole('button', { name: 'Open as chart' }).click();
      await settle(page, 3500);
      await frontWindow(page).getByRole('button', { name: /New chart/ }).click();
      await settle(page, 1000);
    },
  },
  // Reports: the window, a record, the version question, the list download (2026-12-25).
  {
    file: 'reports-window',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      await frontWindow(page).getByRole('tab', { name: /Service evidence/ }).first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'report-details',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').first().click();
      await away(page);
      await settle(page, 1500);
    },
  },
  {
    file: 'report-which-version',
    url: '?demo=analyst',
    clip: { selector: '[role="dialog"]:has-text("Which version?")' },
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').first().click();
      await settle(page, 1200);
      await page.getByRole('button', { name: 'Download report' }).click();
      await page.getByText('Which version?').first().waitFor();
      await settle(page, 800);
    },
  },
  {
    file: 'reports-download-list',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1500);
      await reports.getByRole('button', { name: /Download list/ }).click();
      await away(page);
      await settle(page, 2500);
    },
  },
  // Reports: the evidence report form.
  {
    file: 'report-download',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').first().click();
      await settle(page, 1200);
      await page.getByRole('button', { name: 'Download report' }).click();
      await settle(page, 1500);
      await page.getByRole('button', { name: /^Version 2$/ }).click().catch(() => {});
      await away(page);
      await settle(page, 4000);
    },
  },
  {
    file: 'report-run-settings',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /Service evidence/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').nth(2).getByRole('button', { name: /^Run settings/ }).click();
      await away(page);
      await settle(page, 1200);
    },
  },
  {
    file: 'report-payload',
    url: '?demo=analyst',
    setup: async (page) => {
      await settle(page, 2500);
      await launch(page, 'Reports');
      const reports = frontWindow(page);
      await reports.getByRole('tab', { name: /System reports/ }).first().click();
      await settle(page, 1200);
      await reports.locator('table tbody tr').first().click();
      await settle(page, 1000);
      await page.getByRole('tab', { name: 'Payload', exact: true }).click();
      await away(page);
      await settle(page, 1000);
    },
  },
];
