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
import { setPreferenceOwner } from '../../shared/session/preferenceOwner.js';

afterEach(() => {
  cleanup();
  setPreferenceOwner('');
});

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
    // The chapters this account may read go with it (2026-12-24).
    expect(downloads).toEqual([{ who: 'Ana Demo', chapters: expect.any(Array) }]);
    expect(downloads[0].chapters.map((chapter) => chapter.id)).toEqual(['welcome', 'shortcuts', 'users']);
  });

  it('shows, searches and downloads only what the account may read: strict, no show-all (owner, 2026-12-24)', async () => {
    downloads.length = 0;
    const gated = readChapters([
      '---\nid: welcome\ntitle: Welcome\npart: General\norder: 1\n---\nSee [the users](#users).\n\n## Everyone {#everyone}\n\nOpen text.\n\n## Rotate keys {#rotate requires=users:manage}\n\nHidden steps.',
      '---\nid: users\ntitle: Users\npart: Administrators\norder: 1\nrequires: users:manage\n---\nCreate accounts.',
    ]);
    render(
      <AuthContext.Provider value={{ user: { username: 'ana', display_name: 'Ana Demo' }, hasPermission: (key) => key === 'graph:create', hasRole: () => false }}>
        <NotificationProvider><div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={gated} startId="users" /></div></NotificationProvider>
      </AuthContext.Provider>,
    );
    const topics = screen.getByRole('navigation', { name: 'Help topics' });
    expect(within(topics).queryByRole('region', { name: 'Administrators' })).not.toBeInTheDocument();
    // Asked for a hidden chapter: the first allowed one opens instead.
    const article = screen.getByRole('article', { name: 'Welcome' });
    expect(article).toHaveTextContent('Open text.');
    expect(article).not.toHaveTextContent('Hidden steps.');
    expect(article).not.toHaveTextContent('Rotate keys');
    expect(within(article).queryByRole('button', { name: 'the users' })).not.toBeInTheDocument();
    expect(article).toHaveTextContent('See the users.');
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search the help' }), 'hidden');
    expect(within(topics).queryByRole('button', { name: 'Welcome' })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Download manual' }));
    expect(downloads[0].chapters.map((chapter) => chapter.id)).toEqual(['welcome']);
    expect(downloads[0].chapters[0].text).not.toContain('Hidden steps.');
  });

  it('a topic opens its sections in the list from the chevron at its right end; a section opens the topic there; pins stay for the user (owner, 2026-12-24)', async () => {
    localStorage.clear();
    const many = readChapters([
      '---\nid: welcome\ntitle: Welcome\npart: General\norder: 1\n---\nHello.',
      '---\nid: graph\ntitle: The Graph window\npart: Analysts\norder: 20\n---\nNodes.\n\n## The toolbar {#toolbar}\n\nButtons.\n\n## Layouts\n\nShapes.',
    ]);
    const auth = { user: { id: 1, username: 'ana', display_name: 'Ana Demo' }, hasPermission: () => true, hasRole: () => false };
    // Pins are kept under the signed-in account's key (set by
    // SessionLifecycle; 2026-12-26).
    setPreferenceOwner('1|ana');
    const show = () => render(
      <AuthContext.Provider value={auth}>
        <NotificationProvider><div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={many} /></div></NotificationProvider>
      </AuthContext.Provider>,
    );
    show();
    const topics = screen.getByRole('navigation', { name: 'Help topics' });
    // No filters any more: the search, the parts and their topics.
    expect(within(topics).queryByRole('combobox')).not.toBeInTheDocument();
    expect(within(topics).queryByRole('button', { name: 'Show the sections of Welcome' })).not.toBeInTheDocument();
    const chevron = within(topics).getByRole('button', { name: 'Show the sections of The Graph window' });
    expect(chevron).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(chevron);
    const sections = within(topics).getByRole('list', { name: 'Sections of The Graph window' });
    expect(sections).toHaveTextContent('The toolbarLayouts');
    await userEvent.click(within(sections).getByRole('button', { name: 'Layouts' }));
    expect(screen.getByRole('article', { name: 'The Graph window' })).toHaveTextContent('Shapes.');
    // Only the section being read is marked in the list.
    expect(within(sections).getByRole('button', { name: 'Layouts' })).toHaveAttribute('aria-current', 'location');
    expect(within(sections).getByRole('button', { name: 'The toolbar' })).not.toHaveAttribute('aria-current');
    await userEvent.click(within(topics).getByRole('button', { name: 'Hide the sections of The Graph window' }));
    expect(within(topics).queryByRole('list', { name: 'Sections of The Graph window' })).not.toBeInTheDocument();
    await userEvent.click(within(topics).getByRole('button', { name: 'Pin The Graph window' }));
    expect(within(topics).getByRole('region', { name: 'Pinned' })).toHaveTextContent('The Graph window');
    cleanup();
    show();
    const again = screen.getByRole('navigation', { name: 'Help topics' });
    expect(within(again).getByRole('region', { name: 'Pinned' })).toHaveTextContent('The Graph window');
    await userEvent.click(within(again).getAllByRole('button', { name: 'Unpin The Graph window' })[0]);
    expect(within(again).queryByRole('region', { name: 'Pinned' })).not.toBeInTheDocument();
    localStorage.clear();
  });

  it('opened from a window, it shows over the windows (owner, 2026-12-24)', () => {
    render(
      <NotificationProvider>
        <section className="workspace_canvas">
          <div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={chapters} overWindows /></div>
        </section>
      </NotificationProvider>,
    );
    const backdrop = document.querySelector('.footer_document_backdrop');
    expect(backdrop.parentElement).toHaveClass('workspace_canvas');
  });

  it('opens at a section by its id (a window’s Help button, 2026-12-24)', () => {
    const withSection = readChapters(['---\nid: configuration\ntitle: Configuration\npart: Administrators\norder: 3\n---\nIntro.\n\n## Tools {#tools}\n\nThe graph tool.']);
    render(<NotificationProvider><div className="workspace_home"><HelpPopup onClose={vi.fn()} chapters={withSection} startId="configuration" startSection="tools" /></div></NotificationProvider>);
    expect(screen.getByRole('article', { name: 'Configuration' }).querySelector('[data-section="tools"]')).toHaveTextContent('Tools');
    // Its topic starts open in the list, with the section marked (2026-12-25).
    const sections = screen.getByRole('list', { name: 'Sections of Configuration' });
    expect(within(sections).getByRole('button', { name: 'Tools' })).toHaveAttribute('aria-current', 'location');
  });

  it('reads the manual’s own chapters', () => {
    expect(HELP_CHAPTERS.map((chapter) => chapter.id)).toEqual(expect.arrayContaining(['welcome', 'shortcuts']));
  });
});
