import { expect, it } from 'vitest';

import { USERNAME_RULE, normalizeUserRules, readFailureText, sanitizeUsername, usernameProblem } from './userRules.js';

it.each([
  [{ roles: { permissions: { analyst: ['a:b'] } } }],
  [{ results: { roles: { permissions: { analyst: ['a:b'] } } } }],
  [{ roles: [{ name: 'analyst', permissions: [{ key: 'a:b' }] }] }],
  [{ roles: { analyst: { permissions: ['a:b'] } } }],
])('reads a role’s permissions: %j', (data) => {
  expect(normalizeUserRules(data).permissions).toEqual({ analyst: ['a:b'] });
});

it('what cannot be read is null', () => {
  [null, {}, { roles: ['analyst'] }, { roles: 'x' }, []].forEach((data) => expect(normalizeUserRules(data).permissions).toBeNull());
});

it('reads which roles may be given', () => {
  expect(normalizeUserRules({ message: 'success', results: { roles: { assignable: ['analyst', 'viewer'], permissions: { analyst: ['a:b'] } } } }).assignable).toEqual(['analyst', 'viewer']);
  expect(normalizeUserRules({}).assignable).toBeNull();
});

it('one username rule, the Service’s: 3 to 120 of A-Z a-z 0-9 _ . @ : -', () => {
  expect(USERNAME_RULE).toBe('3 to 120 letters, digits, or . _ @ : -');
  expect(sanitizeUsername('parent:a.b@c_d-e f!é')).toBe('parent:a.b@c_d-ef');
  expect(sanitizeUsername('x'.repeat(130))).toHaveLength(120);
  expect(usernameProblem('parent:abc')).toBe('');
  expect(usernameProblem('')).toBe('Username is required.');
  expect(usernameProblem('ab')).toBe('Username must be at least 3 characters.');
  expect(usernameProblem('a b c')).toBe('Username: 3 to 120 letters, digits, or . _ @ : -.');
});

it('a failed read is worded, never shown raw', () => {
  expect(readFailureText(new Error('TypeError: x is undefined at y.js:3'), 'The users could not be read.')).toBe('The users could not be read.');
  expect(readFailureText({ status: 403 }, 'The users could not be read.')).toBe('You do not have access to do that.');
  expect(readFailureText({ data: { code: 'forbidden', permission: 'users:manage' } }, 'x')).toBe('Your account lacks the “users:manage” permission.');
});
