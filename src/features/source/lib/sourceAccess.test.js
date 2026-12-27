import { describe, expect, it } from 'vitest';

import { canUseSourceWindow, sourceAccess } from './sourceAccess.js';

const holds = (...keys) => (key) => keys.includes(key);
const ANALYST = ['source:create', 'source:connect', 'source:disconnect', 'analysis:run', 'batch:query', 'batch:upload', 'config:read'];

describe('Source window paths by permission (2026-11-29)', () => {
  it('an analyst: every path, every action', () => {
    const access = sourceAccess(holds(...ANALYST));
    expect(access.modes).toEqual({ batch: true, realtime: true });
    expect(access.connections).toEqual({ upload: true, storage: true, search: true, broker: true });
    expect(access.canSwitchDomain).toBe(true);
  });

  it('no batch:upload: no file upload, the rest stays', () => {
    const access = sourceAccess(holds(...ANALYST.filter((key) => key !== 'batch:upload')));
    expect(access.connections.upload).toBe(false);
    expect(access.connections.storage).toBe(true);
  });

  it('no batch:query: no path at all, live included (the live path makes a dataframe too)', () => {
    const access = sourceAccess(holds(...ANALYST.filter((key) => key !== 'batch:query')));
    expect(access.modes).toEqual({ batch: false, realtime: false });
    expect(access.usable).toBe(false);
  });

  it('no analysis:run, no source:connect or no batch:query: no path, so no Source window in the launcher', () => {
    ['analysis:run', 'source:connect', 'batch:query'].forEach((missing) => {
      const can = holds(...ANALYST.filter((key) => key !== missing));
      expect(sourceAccess(can).usable).toBe(false);
      expect(canUseSourceWindow(can)).toBe(false);
    });
    expect(canUseSourceWindow(holds(...ANALYST))).toBe(true);
  });
});
