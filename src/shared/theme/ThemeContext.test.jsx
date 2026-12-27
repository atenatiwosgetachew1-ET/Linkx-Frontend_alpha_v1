// @vitest-environment jsdom
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeProvider, useTheme } from './ThemeContext';
import { setPreferenceOwner } from '../session/preferenceOwner.js';

let api;
function Probe() {
  api = useTheme();
  return null;
}

describe('ThemeProvider overrides', () => {
  afterEach(() => {
    cleanup();
    act(() => setPreferenceOwner(''));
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

describe('ThemeProvider per account (settings-A G5)', () => {
  afterEach(() => {
    cleanup();
    act(() => setPreferenceOwner(''));
    localStorage.clear();
    document.documentElement.removeAttribute('style');
  });

  it('keeps each account its own theme and changes; the first adopts the browser-wide ones', () => {
    localStorage.setItem('linkx_theme_mode', 'dark');
    localStorage.setItem('linkx_theme_overrides_by_theme', JSON.stringify({ dark: { '--app-bg': '#111111' } }));
    render(<ThemeProvider><Probe /></ThemeProvider>);
    expect(api.theme).toBe('dark');

    act(() => setPreferenceOwner('1|ana'));
    expect(api.theme).toBe('dark');
    expect(api.customOverrides).toEqual({ '--app-bg': '#111111' });
    expect(localStorage.getItem('linkx_theme_mode')).toBeNull();
    expect(localStorage.getItem('linkx.theme.mode.v1|1|ana')).toBe('dark');
    act(() => api.setTheme('cyberpunk'));
    act(() => api.setCustomVariable('--app-bg', '#222222'));

    // A second account starts from the default, not from Ana's.
    act(() => setPreferenceOwner('2|ben'));
    expect(api.theme).toBe('nbe-daylight');
    expect(api.customOverrides).toEqual({});
    expect(JSON.parse(localStorage.getItem('linkx.theme.overrides.v1|1|ana'))).toEqual({ dark: { '--app-bg': '#111111' }, cyberpunk: { '--app-bg': '#222222' } });

    act(() => setPreferenceOwner('1|ana'));
    expect(api.theme).toBe('cyberpunk');
    expect(api.customOverrides).toEqual({ '--app-bg': '#222222' });
  });

  it('imports only a checked plan', () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);
    let done;
    act(() => { done = api.importThemeConfig('{"theme":"dark","customOverrides":{}}'); });
    expect(done).toBe(false);
    act(() => { done = api.importThemeConfig({ theme: 'dark', overrides: { '--app-bg': '#333333' } }); });
    expect(done).toBe(true);
    expect(api.theme).toBe('dark');
    expect(api.customOverrides).toEqual({ '--app-bg': '#333333' });
  });
});
