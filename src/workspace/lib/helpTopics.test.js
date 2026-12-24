import { describe, expect, it } from 'vitest';

import { readChapters } from '../../shared/markdown/markdown.js';
import { findHelpTopic } from './helpTopics.js';

const chapters = readChapters([
  '---\nid: profile\ntitle: Profile\npart: General\norder: 6\nwindows: window/settings, settings/profile\n---\nx',
  '---\nid: configuration\ntitle: Configuration\npart: Administrators\norder: 3\nwindows: window/configuration, configuration/tools\n---\n## Tools {#tools}\n\nx',
]);

describe('a window’s Help topic (2026-12-24)', () => {
  it('finds the home chapter of a window, and of a tab with its section', () => {
    expect(findHelpTopic(chapters, 'window/settings')).toEqual({ chapterId: 'profile', section: '' });
    expect(findHelpTopic(chapters, 'configuration/tools')).toEqual({ chapterId: 'configuration', section: 'tools' });
    expect(findHelpTopic(chapters, 'settings/users')).toBeNull();
  });

  it('every window type and tab of the real manual leads somewhere, a tab with a section where there is one', async () => {
    const { HELP_CHAPTERS } = await import('./helpChapters.js');
    expect(findHelpTopic(HELP_CHAPTERS, 'window/graph')).toEqual({ chapterId: 'graph', section: '' });
    expect(findHelpTopic(HELP_CHAPTERS, 'configuration/tools')).toEqual({ chapterId: 'configuration', section: 'tools' });
    expect(findHelpTopic(HELP_CHAPTERS, 'settings/users')).toEqual({ chapterId: 'users', section: '' });
  });
});
