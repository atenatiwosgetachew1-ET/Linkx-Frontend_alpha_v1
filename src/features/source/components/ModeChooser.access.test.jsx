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
  it('without batch:query: no Storage; Upload file stays', () => {
    draw(['source:connect', 'analysis:run', 'batch:upload']);
    expect(screen.queryByRole('button', { name: /Storage/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Upload file/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('without batch:upload: no path at all, live included (every dataframe needs it, Service S-1 2026-12-27)', () => {
    draw(['source:connect', 'analysis:run', 'batch:query']);
    expect(screen.queryByRole('button', { name: /Batch \/ historical data/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Live \/ streaming data/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Continue' }).parentElement).toHaveAttribute('data-tooltip', 'No input your account can use is chosen. Choose another input.');
  });

  it('an input that would need a disconnect the account may not do: greyed, with the reason (2026-12-24)', () => {
    const reason = 'Your account cannot disconnect, so this window keeps its current connection. Open a new Source window to use another input.';
    render(<ModeChooser sourceSessionId="1_9" initialMode="batch" initialConnectionType="storage" access={sourceAccess(holds('source:connect', 'analysis:run', 'batch:query', 'batch:upload'))} connectionLock={(id) => (id === 'storage' ? '' : reason)} onSelectMode={vi.fn()} onOpenConfiguration={null} onSetUpConnection={null} onCopySession={vi.fn()} />);
    const upload = screen.getByRole('button', { name: /Upload file/ });
    expect(upload).toBeDisabled();
    expect(upload).toHaveAttribute('title', reason);
    expect(screen.getByRole('button', { name: /Storage/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeEnabled();
  });

  it('Open configuration is not shown without a way to open it (no config:read)', () => {
    render(<ModeChooser sourceSessionId="1_9" initialMode="batch" initialConnectionType="upload" onSelectMode={vi.fn()} onOpenConfiguration={null} onCopySession={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Open configuration/ })).not.toBeInTheDocument();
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
