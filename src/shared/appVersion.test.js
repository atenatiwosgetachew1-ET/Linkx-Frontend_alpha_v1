import { describe, expect, it } from 'vitest';

import { APP_VERSION, appVersionLabel } from './appVersion.js';
import pkg from '../../package.json' with { type: 'json' };

describe('the version shown in the footer', () => {
  it('is the package version', () => {
    expect(APP_VERSION).toBe(pkg.version);
    expect(appVersionLabel()).toBe(`Linkx v${pkg.version}`);
  });
});
