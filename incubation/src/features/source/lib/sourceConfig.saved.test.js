import { describe, expect, it } from 'vitest';

import { resolveSourceDefaults } from './sourceConfig.js';

// `active_tool_password_set` (B-54 E4): the Service's own word on whether a
// connect needs no typing. The mask alone was "***" whatever was stored.
describe('a saved Neo4j password, as the Service says it', () => {
  const tool = (more) => resolveSourceDefaults({ active_domain: 'bank', active_tool_password: '***', ...more }).tool;

  it('set: shown as saved', () => {
    expect(tool({ active_tool_password_set: true, active_tool_password_ref: 'r1' })).toMatchObject({ password: '***', passwordRef: 'r1' });
    expect(tool({ active_tool_password_set: true }).password).toBe('***');
  });

  it('not set: asked for, whatever mask or reference came with it', () => {
    expect(tool({ active_tool_password_set: false, active_tool_password_ref: 'r1' })).toMatchObject({ password: '', passwordRef: '' });
  });

  it('a Service that does not say: the reference decides, as before', () => {
    expect(tool({ active_tool_password_ref: 'r1' }).password).toBe('***');
    expect(tool({}).password).toBe('');
  });
});
