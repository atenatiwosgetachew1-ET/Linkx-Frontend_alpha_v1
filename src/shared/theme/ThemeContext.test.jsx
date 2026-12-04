// @vitest-environment jsdom
import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';

let api;
function Probe() {
  api = useTheme();
  return null;
}

describe('ThemeProvider overrides', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('style');
  });

  it('also sets each override as --studio-<name>, and removes both together', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);
    const style = document.documentElement.style;
    act(() => api.setCustomVariable('--linkx-launcher-bg', '#ff0000'));
    expect(style.getPropertyValue('--linkx-launcher-bg')).toBe('#ff0000');
    expect(style.getPropertyValue('--studio-linkx-launcher-bg')).toBe('#ff0000');
    act(() => api.resetCustomOverrides());
    expect(style.getPropertyValue('--linkx-launcher-bg')).toBe('');
    expect(style.getPropertyValue('--studio-linkx-launcher-bg')).toBe('');
  });
});
