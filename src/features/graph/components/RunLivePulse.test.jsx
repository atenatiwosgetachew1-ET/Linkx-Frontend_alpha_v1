// @vitest-environment jsdom
// The Graph window's "run going" signal (owner, 2026-12-04): a live dot whose
// tooltip shows by itself now and then, through the shared tooltip layer.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

import RunLivePulse from './RunLivePulse.jsx';
import RunRemarkFlag from '../../../shared/components/RunRemarkFlag.jsx';
import TooltipLayer from '../../../shared/components/TooltipLayer.jsx';

const tooltip = () => document.querySelector('.linkx_tooltip');

beforeEach(() => {
  vi.useFakeTimers();
  // jsdom lays nothing out: give the anchor a box so it counts as on screen.
  vi.spyOn(HTMLElement.prototype, 'getClientRects').mockReturnValue([{ width: 14, height: 14 }]);
});

describe('Run settings warning', () => {
  const remark = { marked: true, kind: 'unknown', label: 'Settings not recorded', text: 'Run settings: not recorded' };

  it('shows again after 30 seconds, twice the live notice interval', () => {
    render(<><TooltipLayer /><RunRemarkFlag remark={remark} iconOnly announce /></>);
    act(() => { vi.advanceTimersByTime(2200); });
    expect(tooltip()).toHaveClass('is-visible');
    expect(tooltip()).toHaveTextContent(remark.text);
    act(() => { vi.advanceTimersByTime(13000); });
    expect(tooltip()).not.toHaveClass('is-visible');
    act(() => { vi.advanceTimersByTime(15000); });
    expect(tooltip()).toHaveClass('is-visible');
    expect(tooltip()).toHaveTextContent(remark.text);
  });

  it('shows the warning after the live notice when both are present', () => {
    render(<><TooltipLayer /><RunLivePulse /><RunRemarkFlag remark={remark} iconOnly announce announcementOffset={5000} /></>);
    act(() => { vi.advanceTimersByTime(2200); });
    expect(tooltip()).toHaveTextContent('Run going');
    act(() => { vi.advanceTimersByTime(5000); });
    expect(tooltip()).toHaveClass('is-visible');
    expect(tooltip()).toHaveTextContent(remark.text);
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('RunLivePulse', () => {
  it('reloads on a click, named for the reader, with no words shown', () => {
    const onReload = vi.fn();
    render(<RunLivePulse onReload={onReload} />);
    const dot = screen.getByRole('button', { name: 'Run going: reload' });
    expect(dot).toHaveTextContent(/^$/);
    fireEvent.click(dot);
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('shows its tooltip by itself after 2 s, for 4 s, and again every 15 s', () => {
    render(<><TooltipLayer /><RunLivePulse onReload={() => {}} /></>);
    expect(tooltip()).not.toHaveClass('is-visible');
    act(() => { vi.advanceTimersByTime(2200); });
    expect(tooltip()).toHaveClass('is-visible');
    expect(tooltip()).toHaveTextContent('Run going: new data is arriving');
    act(() => { vi.advanceTimersByTime(4000); });
    expect(tooltip()).not.toHaveClass('is-visible');
    act(() => { vi.advanceTimersByTime(15000 - 6200 + 200); });
    expect(tooltip()).toHaveClass('is-visible');
  });

  it('never takes over a tooltip being looked at', () => {
    render(<><TooltipLayer /><button type="button" className="linkx_tooltip_anchor" data-tooltip="Something else">Other</button><RunLivePulse onReload={() => {}} /></>);
    fireEvent.pointerOver(screen.getByRole('button', { name: 'Other' }));
    act(() => { vi.advanceTimersByTime(2200); });
    expect(tooltip()).toHaveTextContent('Something else');
  });

  it('once the run has finished: a still dot, named for it, its note still shown now and then', () => {
    const onReload = vi.fn();
    render(<><TooltipLayer /><RunLivePulse finished onReload={onReload} /></>);
    const dot = screen.getByRole('button', { name: 'Run finished: reload' });
    expect(dot).toHaveClass('is-finished');
    expect(dot).toHaveTextContent(/^$/);
    act(() => { vi.advanceTimersByTime(2200); });
    expect(tooltip()).toHaveClass('is-visible');
    expect(tooltip()).toHaveTextContent('Run finished');
    act(() => { vi.advanceTimersByTime(4000 + 9000); });
    expect(tooltip()).toHaveClass('is-visible');
    fireEvent.click(dot);
    expect(onReload).toHaveBeenCalledTimes(1);
  });

  it('stays quiet once gone', () => {
    const { unmount } = render(<><TooltipLayer /><RunLivePulse onReload={() => {}} /></>);
    unmount();
    expect(() => act(() => { vi.advanceTimersByTime(20000); })).not.toThrow();
  });
});
