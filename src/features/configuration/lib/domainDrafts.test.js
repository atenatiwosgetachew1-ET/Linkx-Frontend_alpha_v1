import { describe, expect, it } from 'vitest';

describe('kept drafts count as unsaved changes (2026-12-25)', () => {
  it('a draft of another domain or part still counts until it is dropped', async () => {
    const { isConfigDirty, resetConfigDirty } = await import('./configDirty.js');
    const { keepDomainDraft, clearDomainDrafts } = await import('./domainDrafts.js');
    resetConfigDirty();
    keepDomainDraft('w1', 'bank', 'thresholds', { x: 1 });
    expect(isConfigDirty('domains:')).toBe(true);
    keepDomainDraft('own:w1', 'bank', 'columns', { list: 'a' });
    expect(isConfigDirty('own:')).toBe(true);
    keepDomainDraft('w1', 'bank', 'thresholds', null);
    expect(isConfigDirty('domains:')).toBe(false);
    clearDomainDrafts();
    resetConfigDirty();
    expect(isConfigDirty()).toBe(false);
  });
});
