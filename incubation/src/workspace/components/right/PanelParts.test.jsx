// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import { PanelRows } from './PanelParts.jsx';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('PanelRows copy (Info tab)', () => {
  it('puts a copy button at the right of each value; it copies the raw value and says Copied', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<PanelRows copy label="Selected node" rows={[['Account', '1,234,567', 'account', '1234567'], ['Name', 'Abebe', 'name']]} />);
    await user.click(screen.getByRole('button', { name: 'Copy Account' }));
    expect(writeText).toHaveBeenCalledWith('1234567');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Copy Name' }));
    expect(writeText).toHaveBeenLastCalledWith('Abebe');
  });

  it('without copy, the rows have no buttons', () => {
    render(<PanelRows label="Graph" rows={[['Window', 'Graph 1']]} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
