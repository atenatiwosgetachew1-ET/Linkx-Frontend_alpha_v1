// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// The co-analyst answers only from the sections the account may read
// (2026-12-24): it asks sectionsFor with its permission check.
const sectionCalls = vi.hoisted(() => []);
vi.mock('../../lib/helpSearch.js', () => ({
  sectionsFor: (can) => { sectionCalls.push(typeof can); return ['allowed sections']; },
  answerFromManual: (question, sections) => (/restart/i.test(question) && sections?.[0] === 'allowed sections'
    ? { chapterId: 'source-window', chapterTitle: 'The Source window', heading: 'Step 4: run it', text: 'Restart: Runs a terminated stream again.', more: [{ chapterId: 'tasks', chapterTitle: 'Tasks', heading: 'A task' }] }
    : null),
}));

import WorkspaceAssistantTab from './WorkspaceAssistantTab.jsx';
import { NotificationProvider } from '../../../shared/notifications/NotificationContext.jsx';
import { subscribeHelpRequests } from '../../state/helpRequests.js';

globalThis.ResizeObserver ||= class { observe() {} unobserve() {} disconnect() {} };
Element.prototype.scrollIntoView ||= () => {};
afterEach(cleanup);

const ask = async (text) => {
  const box = screen.getByPlaceholderText(/Message assistant/);
  fireEvent.change(box, { target: { value: text } });
  fireEvent.keyDown(box, { key: 'Enter' });
  // The manual search is loaded on the first question (F-018, 2026-12-03),
  // so the answer comes a moment after the timer.
  await act(async () => { await vi.advanceTimersByTimeAsync(1500); });
  await act(async () => { await vi.advanceTimersByTimeAsync(0); });
};

describe('the co-analyst and the manual (owner, 2026-12-01)', () => {
  it('a question about Linkx: the manual’s answer, where it says so, and Open in Help at that section', async () => {
    // Loaded before the clock is faked, as it would be after a first question.
    await import('../../lib/helpSearch.js');
    vi.useFakeTimers();
    try {
      render(<NotificationProvider><WorkspaceAssistantTab displayName="Ana" /></NotificationProvider>);
      const asked = [];
      const off = subscribeHelpRequests((chapterId, heading) => asked.push([chapterId, heading]));
      await ask('How do I restart a stream?');
      const source = screen.getByLabelText('From the manual');
      expect(source).toHaveTextContent('Platform helpThe Source window ▸ Step 4: run it');
      // One list: the source first, then the related sections.
      expect(within(source).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['The Source window ▸ Step 4: run it', 'Tasks ▸ A task']);
      // All in the bot's bubble.
      expect(source.closest('.workspace_chat_bubble_text')).toHaveTextContent('Restart: Runs a terminated stream again.');
      expect(screen.getByText('Restart: Runs a terminated stream again.')).toBeInTheDocument();
      fireEvent.click(within(source).getByRole('button', { name: 'The Source window ▸ Step 4: run it' }));
      expect(within(source).queryByRole('button', { name: 'Open in Help' })).not.toBeInTheDocument();
      fireEvent.click(within(source).getByRole('button', { name: 'Tasks ▸ A task' }));
      expect(asked).toEqual([['source-window', 'Step 4: run it'], ['tasks', 'A task']]);
      expect(sectionCalls).toContain('function');
      off();
    } finally {
      vi.useRealTimers();
    }
  });

  it('anything else: as before, without a manual source', async () => {
    // Loaded before the clock is faked, as it would be after a first question.
    await import('../../lib/helpSearch.js');
    vi.useFakeTimers();
    try {
      render(<NotificationProvider><WorkspaceAssistantTab displayName="Ana" /></NotificationProvider>);
      await ask('What is the weather?');
      expect(screen.queryByLabelText('From the manual')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
});
