import { describe, expect, it } from 'vitest';
import { changelogReleaseNotes, changelogUnreleasedNotes } from './changelogReleaseNotes.js';

const changelog = `# Changelog
## Unreleased
- A future change.
## v1.2.10 (2026-12-11)
- A later change.
## v1.2.1 (2026-12-11)
### Improvements
- Updated the **Geo location** manual.
## v1.2.0 (2026-12-11)
### New and changed
- Added Presentation boards.
`;

describe('release notes from the changelog', () => {
  it('announces the exact released patch even without custom notes', () => {
    expect(changelogReleaseNotes(changelog, '1.2.1')).toEqual({
      announce: true,
      summary: 'Updated the Geo location manual.',
      date: '2026-12-11',
      sections: [{ heading: 'Improvements', items: ['Updated the Geo location manual.'] }],
    });
  });

  it('keeps unreleased work out until the release script names the section', () => {
    expect(changelogReleaseNotes(changelog, '1.2.2')).toBeNull();
    expect(changelogReleaseNotes(changelog.replace('## Unreleased', '## v1.2.2 (2026-12-11)'), '1.2.2')?.summary)
      .toBe('A future change.');
  });

  it('the preview reads the Unreleased section exactly as the release will announce it', () => {
    const named = changelogReleaseNotes(changelog.replace('## Unreleased', '## v1.2.2 (2026-12-11)'), '1.2.2');
    // The same notes; only the release has a date.
    expect(changelogUnreleasedNotes(changelog)).toEqual({ ...named, date: '' });
    expect(changelogUnreleasedNotes('# Changelog\n## v1.0.0\n- Old.')).toBeNull();
  });
});
