// @vitest-environment jsdom
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

const downloads = vi.hoisted(() => []);
vi.mock('../lib/manualDownload.js', () => ({ downloadManual: async (options) => { downloads.push(options); } }));

import HelpPopup from './HelpPopup.jsx';
import { AuthContext } from '../../auth/authContext.js';
import { NotificationProvider } from '../../shared/notifications/NotificationContext.jsx';
import { readChapters } from '../../shared/markdown/markdown.js';
import { HELP_CHAPTERS, HELP_PULL } from '../lib/helpChapters.js';
import { subscribeWalkthroughRequests } from '../lib/walkthrough.js';

afterEach(cleanup);

const chapters = readChapters([
  '---\nid: welcome\ntitle: Welcome\npart: General\norder: 1\nsummary: Start here.\n---\nSee [the keys](#shortcuts).\n\n![Workspace](images/none.png)',
  '---\nid: shortcuts\ntitle: Keyboard shortcuts\npart: General\norder: 3\n---\nPress [[Ctrl+`]] to minimize.',
  '---\nid: users\ntitle: Users\npart: Administrators\norder: 1\n---\nCreate accounts.',
]);
const open = (props = {}) => render(<NotificationProvider><div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={chapters} {...props} /></div></NotificationProvider>);

describe('Help (2026-12-01)', () => {
  it('lists the topics by part and shows the first', async () => {
    open();
    const topics = await screen.findByRole('navigation', { name: 'Help topics' });
    expect(within(topics).getByRole('region', { name: 'General' })).toHaveTextContent('WelcomeKeyboard shortcuts');
    expect(within(topics).getByRole('region', { name: 'Administrators' })).toHaveTextContent('Users');
    expect(screen.getByRole('article', { name: 'Welcome' })).toHaveTextContent('Image to placeimages/none.pngWorkspace');
  });

  it('opens a topic, follows a link to another, and searches', async () => {
    open();
    await userEvent.click(await screen.findByRole('button', { name: 'the keys' }));
    expect(screen.getByRole('article', { name: 'Keyboard shortcuts' })).toHaveTextContent('Ctrl+`');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search the help' }), 'accounts');
    const topics = screen.getByRole('navigation', { name: 'Help topics' });
    expect(within(topics).queryByRole('button', { name: 'Welcome' })).not.toBeInTheDocument();
    await userEvent.click(within(topics).getByRole('button', { name: 'Users' }));
    expect(screen.getByRole('article', { name: 'Users' })).toHaveTextContent('Create accounts.');
  });

  // jsdom has no layout: the topic area is given a height to scroll in.
  const fake = () => vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  const layout = (article) => {
    Object.defineProperty(article, 'scrollHeight', { configurable: true, value: 1000 });
    Object.defineProperty(article, 'clientHeight', { configurable: true, value: 400 });
    article.scrollTop = 0;
  };
  const wheeler = (article) => (deltaY, after = 50) => { act(() => { vi.advanceTimersByTime(after); }); fireEvent.wheel(article, { deltaY }); };

  it('scrolling on is one continuous scroll: the end stops a fast scroll for a moment, then scrolling on fills the bar and opens the next topic (owner, 2026-12-01)', () => {
    fake();
    try {
      open();
      const article = screen.getByRole('article');
      layout(article);
      const wheel = wheeler(article);
      // Scrolling down the topic: nothing yet.
      wheel(100);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      // The same scroll reaches the end: the bar shows, empty.
      article.scrollTop = 600;
      wheel(120);
      expect(screen.getByRole('status')).toHaveTextContent('End of this topic. Keep scrolling for Keyboard shortcuts');
      // Drawn over the topic's reserved space, not in its text: it never
      // changes the page's height, so a fast scroll cannot flicker it.
      expect(article.contains(screen.getByRole('status'))).toBe(false);
      // A fast scroll's momentum, just after: it only stops there.
      for (let step = 0; step < 5; step += 1) wheel(400, 40);
      expect(screen.getByRole('status')).toHaveTextContent('End of this topic');
      expect(screen.getByRole('article', { name: 'Welcome' })).toBeInTheDocument();
      // Scrolling on, without stopping: the bar fills, a step counting only so much.
      wheel(100, HELP_PULL.arrivalHoldMs);
      expect(screen.getByRole('status')).toHaveTextContent('Keep scrolling for Keyboard shortcuts');
      const steps = Math.ceil(HELP_PULL.distance / HELP_PULL.stepCap) - 1;
      for (let step = 0; step < steps - 1; step += 1) wheel(100);
      expect(screen.getByRole('article', { name: 'Welcome' })).toBeInTheDocument();
      wheel(100);
      expect(screen.getByRole('article', { name: 'Keyboard shortcuts' })).toBeInTheDocument();
      expect(article.scrollTop).toBe(0);
      // The rest of that scroll does not move the new topic or pull on.
      wheel(100);
      wheel(100);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      // Up from the top, after a pause: the topic before, at its end.
      wheel(-60, HELP_PULL.gestureGapMs + 50);
      expect(screen.getByRole('status')).toHaveTextContent('Top of this topic. Keep scrolling up for Welcome');
      wheel(-100, HELP_PULL.arrivalHoldMs);
      for (let step = 0; step < steps; step += 1) wheel(-100);
      expect(screen.getByRole('article', { name: 'Welcome' })).toBeInTheDocument();
      expect(article.scrollTop).toBe(1000);
    } finally {
      vi.useRealTimers();
    }
  });

  it('stopping drains the bar back smoothly; scrolling away hides it; nothing before the first topic', () => {
    fake();
    try {
      open();
      const article = screen.getByRole('article');
      layout(article);
      const wheel = wheeler(article);
      // Nothing before the first topic.
      wheel(-100);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
      article.scrollTop = 600;
      wheel(100, 300);
      wheel(100, HELP_PULL.arrivalHoldMs);
      wheel(100);
      expect(screen.getByRole('status')).toHaveTextContent('Keep scrolling for');
      // Stopped: it drains, through values in between, back to the edge mark.
      act(() => { vi.advanceTimersByTime(HELP_PULL.drainDelayMs + HELP_PULL.drainMs / 4); });
      expect(screen.getByRole('status')).toHaveTextContent('Keep scrolling for');
      act(() => { vi.advanceTimersByTime(HELP_PULL.drainMs); });
      expect(screen.getByRole('status')).toHaveTextContent('End of this topic. Keep scrolling for Keyboard shortcuts');
      // Scrolled back up: the bar goes.
      article.scrollTop = 300;
      fireEvent.scroll(article);
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('Take the tour, beside Close: Help closes and the guided tour is asked for (2026-12-02)', async () => {
    const onClose = vi.fn();
    let asked = 0;
    const off = subscribeWalkthroughRequests(() => { asked += 1; });
    render(<NotificationProvider><div className="workspace_home"><HelpPopup onClose={onClose} chapters={chapters} /></div></NotificationProvider>);
    await userEvent.click(screen.getByRole('button', { name: 'Take the tour' }));
    expect(onClose).toHaveBeenCalled();
    expect(asked).toBe(1);
    off();
  });

  it('Download manual: built for the signed-in user, stamped with their name (2026-12-02)', async () => {
    render(
      <AuthContext.Provider value={{ user: { username: 'ana', display_name: 'Ana Demo' }, hasPermission: () => true, hasRole: () => false }}>
        <NotificationProvider><div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={chapters} /></div></NotificationProvider>
      </AuthContext.Provider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Download manual' }));
    expect(downloads).toEqual([{ who: 'Ana Demo' }]);
  });

  it('reads the manual’s own chapters', () => {
    expect(HELP_CHAPTERS.map((chapter) => chapter.id)).toEqual(expect.arrayContaining(['welcome', 'shortcuts']));
  });
});
