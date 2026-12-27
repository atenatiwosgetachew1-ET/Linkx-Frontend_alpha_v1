// @vitest-environment jsdom
import React from 'react';
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import GraphCombinedPanel from './GraphCombinedPanel.jsx';
import GraphPinnedPanel from './GraphPinnedPanel.jsx';

// Hide what cannot be used (owner, 2026-12-24): a view-only account gets no
// Unpin or Ungroup on the cards; the windows pass no handler for them.
const frame = { collapsed: false, onToggleCollapsed: vi.fn(), onFocus: vi.fn(), onRefresh: vi.fn(), onActivate: vi.fn(), onResized: vi.fn(), onClose: vi.fn() };
const pinnedItems = [{ key: 'n1', kind: 'node', name: 'Acct 1', item: { id: 'n1' } }];
const combinedItems = [{ key: 'g1', id: 'Group1', kind: 'group', name: 'Group 1', count: 2, members: [{ id: 'a', name: 'A', type: 'Account' }, { id: 'b', name: 'B', type: 'Account' }] }];

afterEach(cleanup);

describe('graph cards for a view-only account', () => {
  it('Pinned Evidence: × Unpin only with a handler', () => {
    const { unmount } = render(<GraphPinnedPanel {...frame} items={pinnedItems} summary="1 pinned" onShowAll={vi.fn()} onUnpin={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Unpin Acct 1' })).toBeInTheDocument();
    unmount();
    render(<GraphPinnedPanel {...frame} items={pinnedItems} summary="1 pinned" onShowAll={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Unpin Acct 1' })).not.toBeInTheDocument();
    expect(screen.getByText('Acct 1')).toBeInTheDocument();
  });

  it('Merged & Grouped: Ungroup only with a handler', () => {
    const { unmount } = render(<GraphCombinedPanel {...frame} items={combinedItems} summary="1 grouped" onUngroup={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Ungroup Group 1' })).toBeInTheDocument();
    unmount();
    render(<GraphCombinedPanel {...frame} items={combinedItems} summary="1 grouped" />);
    expect(screen.queryByRole('button', { name: 'Ungroup Group 1' })).not.toBeInTheDocument();
    expect(screen.getByText('Group 1')).toBeInTheDocument();
  });
});
