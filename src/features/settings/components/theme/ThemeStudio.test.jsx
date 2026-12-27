// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { ThemeProvider } from '../../../../shared/theme/ThemeContext.jsx';
import { NotificationProvider } from '../../../../shared/notifications/NotificationContext.jsx';
import { LiveThemeCustomizerStudio } from './ThemeStudio.jsx';

afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute('style');
});

const renderStudio = () => render(<NotificationProvider><ThemeProvider><LiveThemeCustomizerStudio /></ThemeProvider></NotificationProvider>);
const pane = () => screen.getByRole('region', { name: 'Settings to change' });
const rows = () => pane().querySelectorAll('.theme_studio_token_row');
// A part is chosen from its area's menu.
const openPart = async (area, part) => {
  const nav = screen.getByRole('navigation', { name: 'Parts of the app' });
  const menu = within(nav).getByRole('group', { name: area });
  await userEvent.click(within(menu).getByRole('button', { name: new RegExp(`^${area}`) }));
  await userEvent.click(within(menu).getByRole('button', { name: part }));
};

describe('Theme Studio', () => {
  it('lays the parts of the app out by area, and opens one at a time', async () => {
    renderStudio();
    const nav = screen.getByRole('navigation', { name: 'Parts of the app' });
    expect(within(nav).getAllByRole('group').map((group) => group.getAttribute('aria-label'))).toEqual(['Workspace', 'Windows', 'Settings window', 'Notices & tooltips']);

    // The first part is open, its groups of settings all closed.
    expect(within(pane()).getByRole('heading', { name: 'Background & Central Workspace' })).toBeInTheDocument();
    const firstGroup = within(pane()).getByRole('button', { name: /Page Background/ });
    expect(firstGroup).toHaveAttribute('aria-expanded', 'false');
    expect(rows()).toHaveLength(0);
    await userEvent.click(firstGroup);
    expect(rows()).toHaveLength(3);
    // Another group opens beside it; the first closes on a click.
    await userEvent.click(within(pane()).getByRole('button', { name: /Background Overlay Gradient/ }));
    expect(rows()).toHaveLength(8);
    await userEvent.click(firstGroup);
    expect(rows()).toHaveLength(5);

    // A short part has no groups: its settings as one list.
    // The menus are closed until asked for; choosing a part closes its menu.
    expect(within(nav).queryByRole('button', { name: 'Notification Popups' })).not.toBeInTheDocument();
    await openPart('Notices & tooltips', 'Notification Popups');
    expect(within(nav).queryByRole('button', { name: 'Notification Popups' })).not.toBeInTheDocument();
    expect(within(pane()).getByRole('heading', { name: 'Notification Popups' })).toBeInTheDocument();
    expect(within(pane()).queryByRole('button', { expanded: true })).not.toBeInTheDocument();
    expect(rows()).toHaveLength(14);
  });

  it('searches every part at once, and opens a part from its results', async () => {
    renderStudio();
    const nav = screen.getByRole('navigation', { name: 'Parts of the app' });
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search all settings' }), '--tasks-bg');
    expect(within(pane()).getByRole('heading', { name: 'Results for “--tasks-bg”' })).toBeInTheDocument();
    expect(rows()).toHaveLength(1);
    await userEvent.click(within(pane()).getByRole('button', { name: 'Tasks Window' }));
    expect(screen.getByRole('searchbox', { name: 'Search all settings' })).toHaveValue('');
    expect(within(pane()).getByRole('heading', { name: 'Tasks Window' })).toBeInTheDocument();
    await userEvent.click(within(nav).getByRole('button', { name: /^Windows/ }));
    expect(within(nav).getByRole('button', { name: 'Tasks Window' })).toHaveAttribute('aria-current', 'true');
    await userEvent.keyboard('{Escape}');
    expect(within(nav).queryByRole('button', { name: 'Tasks Window' })).not.toBeInTheDocument();

    await userEvent.type(screen.getByRole('searchbox', { name: 'Search all settings' }), 'zzzz-nothing');
    expect(pane()).toHaveTextContent('Nothing is called “zzzz-nothing”.');
  });

  it('counts the changes, lists them, and resets them only after a confirmation', async () => {
    renderStudio();
    const studio = screen.getByRole('region', { name: 'Theme Studio' });
    expect(studio).toHaveTextContent('No changes yet');
    expect(screen.getByRole('button', { name: /Reset all changes/ })).toBeDisabled();

    await openPart('Notices & tooltips', 'Global Tooltips & Badges');
    const text = pane().querySelector('.theme_studio_token_row input[type="text"]');
    await userEvent.clear(text);
    await userEvent.type(text, '#123456');
    expect(studio).toHaveTextContent('1 change');
    expect(pane()).toHaveTextContent('1 changed');

    await userEvent.click(screen.getByRole('button', { name: /Your changes/ }));
    expect(rows()).toHaveLength(1);

    await userEvent.click(screen.getByRole('button', { name: /Reset all changes/ }));
    const confirm = screen.getByRole('group', { name: 'Confirm reset' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Keep them' }));
    expect(studio).toHaveTextContent('1 change');
    await userEvent.click(screen.getByRole('button', { name: /Reset all changes/ }));
    await userEvent.click(within(screen.getByRole('group', { name: 'Confirm reset' })).getByRole('button', { name: 'Yes, reset' }));
    expect(studio).toHaveTextContent('No changes yet');
    expect(pane()).toHaveTextContent('Nothing changed yet.');
  });

  // Import (settings-A G2): checked first, asked, then applied.
  const pasteImport = async (text) => {
    if (!screen.queryByRole('textbox', { name: 'Theme configuration JSON' })) await userEvent.click(screen.getByRole('button', { name: /Import/ }));
    const box = screen.getByRole('textbox', { name: 'Theme configuration JSON' });
    await userEvent.clear(box);
    await userEvent.click(box);
    await userEvent.paste(text);
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
  };
  const notice = () => screen.getByRole('region', { name: 'Theme Studio' }).querySelector('.theme_studio_notice');

  it('keeps the import box closed until it is asked for, and imports only after a yes', async () => {
    renderStudio();
    expect(screen.queryByRole('textbox', { name: 'Theme configuration JSON' })).not.toBeInTheDocument();
    await pasteImport('{"theme":"nbe-daylight","customOverrides":{"--app-bg":"#010203","--not-a-token":"#fff","--central-overlay-angle":"url(https://x.test/a.png)"}}');
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('It applies 1 setting from the configuration to NBE Daylight. Left out 2: 1 is not a theme setting, 1 has a value of the wrong kind or one that is not allowed.');
    await userEvent.click(within(dialog).getAllByRole('button', { name: 'Cancel' })[0]);
    expect(screen.getByRole('region', { name: 'Theme Studio' })).toHaveTextContent('No changes yet');
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Import' }));
    expect(notice()).toHaveTextContent('Imported 1 setting into NBE Daylight. Left out 2:');
    expect(screen.getByRole('region', { name: 'Theme Studio' })).toHaveTextContent('1 change');
    expect(document.documentElement.style.getPropertyValue('--central-overlay-angle')).toBe('');
    expect(screen.queryByRole('textbox', { name: 'Theme configuration JSON' })).not.toBeInTheDocument();
  });

  it('refuses a configuration with nothing usable in it, without asking', async () => {
    renderStudio();
    await pasteImport('{}');
    expect(notice()).toHaveTextContent('Nothing in it is a theme setting.');
    await pasteImport('{"customOverrides":{"--app-bg":"url(https://x.test/a.png)"}}');
    expect(notice()).toHaveTextContent('Nothing in it is a theme setting.');
    await pasteImport('null');
    expect(notice()).toHaveTextContent('Nothing in it is a theme setting.');
    await pasteImport('{broken');
    expect(notice()).toHaveTextContent('That is not a theme configuration: check the text and try again.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says it copied only when the browser copied; otherwise shows the text to copy (G1)', async () => {
    renderStudio();
    await openPart('Notices & tooltips', 'Global Tooltips & Badges');
    const text = pane().querySelector('.theme_studio_token_row input[type="text"]');
    await userEvent.clear(text);
    await userEvent.type(text, '#123456');
    const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied')) } });
    await userEvent.click(screen.getByRole('button', { name: /Copy configuration/ }));
    expect(notice()).toHaveTextContent('The browser did not allow copying here (it needs a secure page). Select the text and copy it yourself.');
    expect(screen.getByRole('textbox', { name: 'Theme configuration to copy' }).value).toContain('#123456');
    let written = '';
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value) => { written = value; } } });
    await userEvent.click(screen.getByRole('button', { name: /Copy configuration/ }));
    expect(notice()).toHaveTextContent('Copied to the clipboard.');
    expect(written).toContain('#123456');
    expect(screen.queryByRole('textbox', { name: 'Theme configuration to copy' })).not.toBeInTheDocument();
    if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard);
    else delete navigator.clipboard;
  });

  it('does not apply or keep a typed value that is wrong, and says why (G4)', async () => {
    renderStudio();
    const studio = screen.getByRole('region', { name: 'Theme Studio' });
    await openPart('Notices & tooltips', 'Global Tooltips & Badges');
    const text = pane().querySelector('.theme_studio_token_row input[type="text"]');
    await userEvent.clear(text);
    await userEvent.type(text, '#12');
    expect(within(pane()).getByRole('alert')).toHaveTextContent('That is not a colour');
    expect(studio).toHaveTextContent('No changes yet');
    await userEvent.clear(text);
    await userEvent.click(text);
    await userEvent.paste('url(https://x.test/a.png)');
    expect(within(pane()).getByRole('alert')).toHaveTextContent('Links, expressions');
    expect(studio).toHaveTextContent('No changes yet');
    await userEvent.clear(text);
    await userEvent.type(text, '#abcdef');
    expect(within(pane()).queryByRole('alert')).not.toBeInTheDocument();
    expect(studio).toHaveTextContent('1 change');
  });

  it('resets a part only after a yes (G3)', async () => {
    renderStudio();
    const studio = screen.getByRole('region', { name: 'Theme Studio' });
    await openPart('Notices & tooltips', 'Global Tooltips & Badges');
    const text = pane().querySelector('.theme_studio_token_row input[type="text"]');
    await userEvent.clear(text);
    await userEvent.type(text, '#123456');
    await userEvent.click(within(pane()).getByRole('button', { name: 'Reset this part' }));
    const confirm = within(pane()).getByRole('group', { name: 'Confirm part reset' });
    expect(confirm).toHaveTextContent('Remove the 1 change in this part?');
    await userEvent.click(within(confirm).getByRole('button', { name: 'Keep them' }));
    expect(studio).toHaveTextContent('1 change');
    await userEvent.click(within(pane()).getByRole('button', { name: 'Reset this part' }));
    await userEvent.click(within(pane()).getByRole('button', { name: 'Yes, reset' }));
    expect(studio).toHaveTextContent('No changes yet');
  });
});
