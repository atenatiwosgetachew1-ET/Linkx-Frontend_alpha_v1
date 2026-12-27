// @vitest-environment jsdom
// The log's notes say only what is true (2026-12-24): Download log saves the
// lines given here, and lines the stream log no longer keeps are said plainly.
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import LogLines from './LogLines.jsx';

afterEach(cleanup);

const lines = (count) => Array.from({ length: count }, (_, index) => ({ at: '2026-12-24 10:00:00', level: 'info', message: `line ${index}` }));

describe('LogLines notes', () => {
  it('more lines than shown: the download has all the lines given', () => {
    render(<LogLines lines={lines(5)} classPrefix="x" emptyText="none" maxLines={2} />);
    expect(screen.getByText('Showing the last 2 of 5 lines. Download the log for all 5.')).toBeInTheDocument();
    expect(screen.queryByText(/dropped/)).not.toBeInTheDocument();
  });

  it('lines dropped by the cap: said in plain words', () => {
    render(<LogLines lines={lines(3)} classPrefix="x" emptyText="none" dropped={1200} />);
    expect(screen.getByText('The oldest 1,200 lines were dropped: this log and its download hold the newest 3 only.')).toBeInTheDocument();
  });
});
