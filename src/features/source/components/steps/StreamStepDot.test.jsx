// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { StreamStep } from './StreamStep.jsx';

afterEach(cleanup);
const headerOf = (streamStatus) => {
  const { container } = render(<StreamStep state={{ streamStatus }} sessionId="1_9" />);
  return container.querySelector('.source_window_stream_header');
};

describe('the stream dot follows the state (owner, 2026-12-01)', () => {
  it.each([
    ['running', ['is-live', 'is-hot']],
    ['starting', ['is-hot']],
    ['completed', ['is-passive']],
    ['terminated', ['is-stopped']],
    ['terminating', ['is-stopped']],
    ['idle', ['is-stopped']],
    ['failed', ['is-failed']],
  ])('%s', (status, classes) => {
    const header = headerOf(status);
    classes.forEach((name) => expect(header.classList.contains(name)).toBe(true));
    ['is-live', 'is-hot', 'is-passive', 'is-stopped', 'is-failed'].filter((name) => !classes.includes(name))
      .forEach((name) => expect(header.classList.contains(name)).toBe(false));
  });
});
