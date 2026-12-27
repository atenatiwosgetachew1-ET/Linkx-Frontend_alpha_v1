// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../services/exportAudit.js', () => ({ recordExport: vi.fn() }));
const { downloadRunLog } = await import('./downloadRunLog.js');
const read = (blob) => new Promise((resolve) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.readAsText(blob); });

describe('Download log (B-76)', () => {
  let saved = [];
  const realCreate = URL.createObjectURL;
  URL.createObjectURL = (blob) => { saved.push(blob); return 'blob:x'; };
  URL.revokeObjectURL = () => {};
  HTMLAnchorElement.prototype.click = () => {};
  afterEach(() => { saved = []; });
  void realCreate;

  it('saves the Service\'s whole log when the run has one', async () => {
    const apiFetch = vi.fn(async () => new Blob(['line 1\nline 2\n']));
    const result = await downloadRunLog({ apiFetch, task: { serverId: 't1' }, keptText: 'kept\n', keptRows: 1, fileName: 'a.log' });
    expect(result).toBe('whole');
    expect(apiFetch).toHaveBeenCalledWith('/api/v1/tasks/t1/log', expect.objectContaining({ responseType: 'blob' }));
    expect(await read(saved[0])).toMatch(/^Run settings: .*\nline 1\nline 2\n$/s);
  });

  it('falls back to the lines kept here when the Service has none', async () => {
    const apiFetch = vi.fn(async () => { throw Object.assign(new Error('gone'), { status: 410, data: { code: 'log_expired' } }); });
    expect(await downloadRunLog({ apiFetch, task: { serverId: 't1' }, keptText: 'kept\n', keptRows: 1, fileName: 'a.log' })).toBe('kept');
    expect(await read(saved[0])).toMatch(/\nkept\n$/);
    expect(await downloadRunLog({ apiFetch: null, task: {}, keptText: '', keptRows: 0, fileName: 'a.log' })).toBe('');
  });
});
