// @vitest-environment jsdom
// The Kept sessions notice offers only what the account can do (2026-12-25).
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import KeptSessionsDialog from './KeptSessionsDialog.jsx';
import { AuthContext } from '../../../auth/authContext.js';

afterEach(cleanup);

const open = (permissions, kept = 2) => render(
  <AuthContext.Provider value={{ hasPermission: (permission) => permissions.includes(permission) }}>
    <KeptSessionsDialog kept={kept} usage={{ held: kept, used: kept, limit: 3 }} onClose={vi.fn()} />
  </AuthContext.Provider>,
);

describe('Kept sessions notice', () => {
  it('offers saving as evidence only with evidence:create, and points to Release session in the details', () => {
    open(['evidence:create']);
    expect(screen.getByRole('dialog')).toHaveTextContent('To free them, save each run as evidence with its graph, or select each task and press Release session in its details.');
    cleanup();
    open([], 1);
    const text = screen.getByRole('dialog').textContent;
    expect(text).toContain('To free it, select the task and press Release session in its details.');
    expect(text).not.toMatch(/evidence/);
  });
});
