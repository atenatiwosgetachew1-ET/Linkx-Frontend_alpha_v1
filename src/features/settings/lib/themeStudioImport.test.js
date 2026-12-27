import { describe, expect, it } from 'vitest';

import { checkThemeValue, importLeftOut, planThemeImport } from './themeStudioModel.js';

const categories = [{ id: 'a', tokens: [
  { key: '--a-bg', type: 'color' },
  { key: '--a-angle', label: 'Gradient Angle', type: 'text', default: '180deg' },
  { key: '--a-opacity', type: 'range' },
  { key: '--a-shadow', type: 'text' },
] }];
const known = (id) => ['day', 'night'].includes(id);

describe('checking a theme value (settings-A G4)', () => {
  it('takes colours, gradients, angles and numbers of their kind', () => {
    ['#abc', '#a1b2c3', '#a1b2c3d4', 'rgba(1, 2, 3, 0.5)', 'var(--x)', 'transparent', 'linear-gradient(180deg, #fff, #000)'].forEach((value) => {
      expect(checkThemeValue({ type: 'color' }, value)).toEqual({ ok: true, value });
    });
    expect(checkThemeValue(categories[0].tokens[1], '45deg').ok).toBe(true);
    expect(checkThemeValue(categories[0].tokens[1], 'to right').ok).toBe(true);
    expect(checkThemeValue({ type: 'range' }, '0.4').ok).toBe(true);
    expect(checkThemeValue({ type: 'color' }, '  ')).toEqual({ ok: true, value: '' });
  });

  it('refuses the rest, and says why', () => {
    expect(checkThemeValue({ type: 'color' }, '#12').reason).toMatch(/not a colour/);
    expect(checkThemeValue({ type: 'color' }, 'rgba(1, 2').reason).toBe('A bracket is not closed.');
    expect(checkThemeValue({ type: 'color' }, 'url(https://x.test/a.png)').reason).toMatch(/^Links, expressions/);
    expect(checkThemeValue({ type: 'text' }, 'expression(alert(1))').ok).toBe(false);
    expect(checkThemeValue({ type: 'color' }, 'red; background: blue').ok).toBe(false);
    expect(checkThemeValue(categories[0].tokens[1], 'sideways').reason).toMatch(/not an angle/);
    expect(checkThemeValue({ type: 'range' }, '1.5').reason).toBe('Use a number from 0 to 1.');
    expect(checkThemeValue({ type: 'range' }, 'abc').ok).toBe(false);
    expect(checkThemeValue({ type: 'color' }, '#'.padEnd(400, 'a')).ok).toBe(false);
  });
});

describe('planning an import (settings-A G2)', () => {
  it('takes registered tokens with values of their kind, and counts what it leaves out', () => {
    const plan = planThemeImport(JSON.stringify({ theme: 'night', customOverrides: { '--a-bg': '#fff', '--a-opacity': '2', '--a-angle': 'url(x)', '--other': '#000', '--a-shadow': 5 } }), { categories, isKnownTheme: known, currentTheme: 'day' });
    expect(plan).toMatchObject({ ok: true, theme: 'night', overrides: { '--a-bg': '#fff' }, taken: 1, notSettings: 1, badValues: 3, unknownTheme: false });
    expect(importLeftOut(plan)).toBe('Left out 4: 1 is not a theme setting, 3 have values of the wrong kind or ones that are not allowed.');
  });

  it('keeps the current theme when the named one is not known', () => {
    const plan = planThemeImport('{"theme":"evil","customOverrides":{"--a-bg":"#fff"}}', { categories, isKnownTheme: known, currentTheme: 'day' });
    expect(plan).toMatchObject({ ok: true, theme: 'day', unknownTheme: true });
    expect(importLeftOut(plan)).toBe('');
  });

  it('refuses what has nothing usable in it', () => {
    const options = { categories, isKnownTheme: known, currentTheme: 'day' };
    ['{}', 'null', '[]', '{"customOverrides":[]}', '{"--a-bg":"#fff"}', '{"customOverrides":{"--other":"#fff"}}', '{"customOverrides":{"--a-bg":"url(x)"}}'].forEach((text) => {
      expect(planThemeImport(text, options)).toEqual({ ok: false, reason: 'Nothing in it is a theme setting.' });
    });
    expect(planThemeImport('{broken', options).ok).toBe(false);
  });
});
