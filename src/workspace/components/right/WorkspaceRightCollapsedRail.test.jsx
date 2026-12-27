// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import WorkspaceRightCollapsedRail from './WorkspaceRightCollapsedRail.jsx';
import WorkspaceContextTabs from './WorkspaceContextTabs.jsx';

afterEach(cleanup);

const ALL = ['overview', 'assistant', 'info', 'filter', 'settings'];

describe('collapsed right panel rail (2026-12-26)', () => {
  it('has an Expand button that works even when every tab is greyed', () => {
    const onExpand = vi.fn();
    const onSelectTab = vi.fn();
    render(<WorkspaceRightCollapsedRail activeTab="overview" onSelectTab={onSelectTab} onExpand={onExpand} isPanelDisabled disabledTabs={ALL} />);
    const expand = screen.getByRole('button', { name: 'Expand right panel' });
    expect(expand).toBeEnabled();
    expect(expand).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(expand);
    expect(onExpand).toHaveBeenCalledTimes(1);
    expect(onSelectTab).not.toHaveBeenCalled();
  });

  it('greyed tabs say why, in the rail and in the strip', () => {
    render(<WorkspaceRightCollapsedRail activeTab="overview" onSelectTab={() => {}} isPanelDisabled disabledTabs={ALL} />);
    const overview = screen.getByRole('tab', { name: 'Session Overview (open a Source, Graph, Chart or Table window)' });
    expect(overview).toBeDisabled();
    expect(overview).toHaveAttribute('data-tooltip', 'Session Overview (open a Source, Graph, Chart or Table window)');
    expect(screen.queryByRole('tab', { name: /\(Disabled\)/ })).toBeNull();
    cleanup();
    render(<WorkspaceContextTabs activeTab="overview" onSelectTab={() => {}} disabledTabs={['assistant', 'info', 'filter', 'settings']} />);
    expect(screen.getByRole('tab', { name: 'Co-Analyst (select a Graph, Chart or Table window)' })).toBeDisabled();
    expect(screen.getByRole('tab', { name: 'Session Overview' })).toBeEnabled();
  });
});
