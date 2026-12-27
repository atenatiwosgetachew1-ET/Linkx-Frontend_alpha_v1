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

  it('no batch:upload: no path at all, live included (every create_DF needs it, Service S-1 2026-12-27)', () => {
    const access = sourceAccess(holds(...ANALYST.filter((key) => key !== 'batch:upload')));
    expect(access.modes).toEqual({ batch: false, realtime: false });
    expect(access.usable).toBe(false);
  });

  it('no batch:query: no storage or search pages; upload, broker and live stay', () => {
    const access = sourceAccess(holds(...ANALYST.filter((key) => key !== 'batch:query')));
    expect(access.connections).toEqual({ upload: true, storage: false, search: false, broker: true });
    expect(access.modes).toEqual({ batch: true, realtime: true });
  });

  it('no analysis:run, no source:connect or no batch:upload: no path, so no Source window in the launcher', () => {
    ['analysis:run', 'source:connect', 'batch:upload'].forEach((missing) => {
      const can = holds(...ANALYST.filter((key) => key !== missing));
      expect(sourceAccess(can).usable).toBe(false);
      expect(canUseSourceWindow(can)).toBe(false);
    });
    expect(canUseSourceWindow(holds(...ANALYST))).toBe(true);
  });
});
