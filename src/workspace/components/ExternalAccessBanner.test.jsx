// @vitest-environment jsdom
// The administrators' external-access banner (B-61): a failed read hides the
// state read before and says it could not check (2026-12-26).
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import ExternalAccessBanner from './ExternalAccessBanner.jsx';
import { forgetExternalAccess } from '../../features/configuration/lib/externalAccess.js';

vi.mock('../../auth/useCan.js', () => ({ useCan: () => (permission) => ['users:manage', 'config:write'].includes(permission) }));

afterEach(() => {
  cleanup();
  forgetExternalAccess();
});

describe('External access banner', () => {
  it('shows the state while access is off', async () => {
    const apiFetch = vi.fn(async () => ({ results: { enabled: false, changed_at: null, changed_by: null, reason: 'Checking.' } }));
    render(<ExternalAccessBanner apiFetch={apiFetch} signedIn />);
    expect(await screen.findByText('External access is off')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Turn it back on in Configuration ▸ System.');
  });

  it('two failed reads in a row drop the state read before and say it could not check; one is not said', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    let fail = false;
    const apiFetch = vi.fn(async () => {
      if (fail) throw Object.assign(new Error('down'), { status: 502 });
      return { results: { enabled: false, changed_at: null, changed_by: null, reason: 'Checking.' } };
    });
    const { unmount } = render(<ExternalAccessBanner apiFetch={apiFetch} signedIn />);
    expect(await screen.findByText('External access is off')).toBeInTheDocument();
    unmount();
    fail = true;
    render(<ExternalAccessBanner apiFetch={apiFetch} signedIn />);
    // One failure: a passing blip, not said yet.
    await vi.advanceTimersByTimeAsync(10);
    expect(screen.queryByText('External access could not be checked')).not.toBeInTheDocument();
    // The next read fails too: now it is said.
    await vi.advanceTimersByTimeAsync(61_000);
    expect(await screen.findByText('External access could not be checked')).toBeInTheDocument();
    expect(screen.queryByText('External access is off')).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('The state of external access could not be read.');
    expect(screen.getByRole('status')).toHaveTextContent(/Last tried at .+; it is tried again every minute\./);
    vi.useRealTimers();
  });

  it('nothing for an account that may not see it', () => {
    const apiFetch = vi.fn();
    render(<ExternalAccessBanner apiFetch={apiFetch} signedIn={false} />);
    expect(apiFetch).not.toHaveBeenCalled();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
