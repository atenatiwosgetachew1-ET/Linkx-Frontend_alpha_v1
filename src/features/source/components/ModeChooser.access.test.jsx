// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { ModeChooser } from './ModeChooser.jsx';
import { sourceAccess } from '../lib/sourceAccess.js';

afterEach(cleanup);
const holds = (...keys) => (key) => keys.includes(key);
const draw = (keys) => render(<ModeChooser sourceSessionId="1_9" initialMode="batch" initialConnectionType="upload" access={sourceAccess(holds(...keys))} onSelectMode={vi.fn()} onOpenConfiguration={vi.fn()} onSetUpConnection={vi.fn()} onCopySession={vi.fn()} />);

describe('the Source start page offers only paths the account can finish (2026-11-29)', () => {
  it('without batch:upload: no Upload file; another input is chosen', () => {
    draw(['source:connect', 'analysis:run', 'batch:query']);
    expect(screen.queryByRole('button', { name: /Upload file/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Storage/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('without batch:query: live data only', () => {
    draw(['source:connect', 'analysis:run']);
    expect(screen.queryByRole('button', { name: /Batch \/ historical data/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Live \/ streaming data/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Message broker/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('a connect or disconnect the account may not do (2026-11-29)', () => {
  it('has no button in the tool panel', async () => {
    const { ToolConnectionPanel } = await import('./steps/ToolConnectionPanel.jsx');
    const state = { toolStatus: 'connected', toolUrl: 'bolt://h', toolUsername: 'neo4j', sourceStatus: 'connected' };
    const view = render(<ToolConnectionPanel state={state} windowId="w" mode="batch" onPatchModeState={vi.fn()} onToolAction={null} />);
    expect(screen.queryByRole('button', { name: /Disconnect/ })).not.toBeInTheDocument();
    view.unmount();
    render(<ToolConnectionPanel state={state} windowId="w" mode="batch" onPatchModeState={vi.fn()} onToolAction={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Disconnect/ })).toBeInTheDocument();
  });
});
