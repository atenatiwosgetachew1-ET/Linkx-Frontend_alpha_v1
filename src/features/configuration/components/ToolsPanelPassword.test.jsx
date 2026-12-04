// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import { ToolsPanel } from './ConfigurationPanels.jsx';

afterEach(cleanup);
const show = (draft) => render(<ToolsPanel draft={{ active_tool: 'neo4j', active_tool_user: 'demo', ...draft }} onChange={vi.fn()} canWrite />);

describe('Configuration ▸ Tools: the password, said the same way twice (2026-12-01)', () => {
  it('a password the Service holds (its flag only) is "saved" in the figure as in the field', () => {
    show({ active_tool_password: '', active_tool_password_set: true });
    expect(screen.getByText(/password saved/)).toBeInTheDocument();
    expect(screen.queryByText(/no password/)).not.toBeInTheDocument();
    expect(screen.getByText(/Password · saved/)).toBeInTheDocument();
  });

  it('none held: "no password"; typed: "new password on save"; cleared: "will be cleared"', () => {
    show({ active_tool_password: '', active_tool_password_set: false });
    expect(screen.getByText(/no password/)).toBeInTheDocument();
    cleanup();
    show({ active_tool_password: 'secret-1' });
    expect(screen.getByText(/new password on save/)).toBeInTheDocument();
    cleanup();
    show({ active_tool_password: '***', active_tool_password_clear: true });
    expect(screen.getByText(/password will be cleared/)).toBeInTheDocument();
  });
});
