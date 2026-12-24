// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import WindowHelpButton from './WindowHelpButton.jsx';
import { AuthContext } from '../../auth/authContext.js';
import { subscribeHelpRequests } from '../state/helpRequests.js';

afterEach(cleanup);
const as = (keys, node) => <AuthContext.Provider value={{ user: { username: 'ana' }, hasPermission: (key) => keys.includes(key), hasRole: () => false }}>{node}</AuthContext.Provider>;

describe('a window’s Help button (owner, 2026-12-24)', () => {
  it('opens Help at the window’s chapter, or at the tab the window shows', async () => {
    const asked = [];
    const off = subscribeHelpRequests((chapterId, section, options) => asked.push([chapterId, section, options]));
    let root = null;
    render(as(['config:read', 'config:write', 'users:manage'], (
      <div ref={(node) => { root = node; }}>
        <div data-help-surface="configuration/tools" />
        <WindowHelpButton windowItem={{ id: 'w1', type: 'configuration', title: 'Configuration' }} getRoot={() => root} />
      </div>
    )));
    await userEvent.click(await screen.findByRole('button', { name: 'Help for Configuration' }, { timeout: 5000 }));
    // Over the windows: they are not minimized.
    expect(asked).toEqual([['configuration', 'tools', { overWindows: true }]]);
    off();
  });

  it('a tab whose section the account may not read opens the chapter instead', async () => {
    const asked = [];
    const off = subscribeHelpRequests((chapterId, section) => asked.push([chapterId, section]));
    let root = null;
    render(as(['config:read'], (
      <div ref={(node) => { root = node; }}>
        <div data-help-surface="configuration/tools" />
        <WindowHelpButton windowItem={{ id: 'w1', type: 'configuration', title: 'Configuration' }} getRoot={() => root} />
      </div>
    )));
    await userEvent.click(await screen.findByRole('button', { name: 'Help for Configuration' }, { timeout: 5000 }));
    expect(asked).toEqual([['configuration', '']]);
    off();
  });

  it('is not there when the account may not read the window’s chapter (strict)', async () => {
    render(as(['graph:read'], <WindowHelpButton windowItem={{ id: 'w2', type: 'source', title: 'Source 1' }} getRoot={() => null} />));
    // The manual loads first; then still nothing.
    await waitFor(() => new Promise((resolve) => { setTimeout(resolve, 50); }));
    expect(screen.queryByRole('button', { name: 'Help for Source 1' })).not.toBeInTheDocument();
  });
});
