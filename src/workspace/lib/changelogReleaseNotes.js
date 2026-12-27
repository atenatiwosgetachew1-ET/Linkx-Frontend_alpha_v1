// The release script names each published section "## v<version> (date)".
// Read only the matching section so older releases never announce newer notes.
export function changelogReleaseNotes(changelog, version) {
  const releaseHeading = `## v${version}`;
  return notesFrom(changelog, (line) => line === releaseHeading || line.startsWith(`${releaseHeading} (`));
}

// The "## Unreleased" section, read the same way: what the next release will
// announce once scripts/release.sh names it (the dev preview, ?release-preview=1).
export function changelogUnreleasedNotes(changelog) {
  return notesFrom(changelog, (line) => line.trim() === '## Unreleased');
}

function notesFrom(changelog, isHeading) {
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex(isHeading);
  if (start < 0) return null;
  // The release date the release script writes: "## v1.2.3 (2026-12-27)".
  const date = lines[start].match(/\((\d{4}-\d{2}-\d{2})\)\s*$/)?.[1] || '';

  const sections = [{ heading: 'Release details', items: [] }];
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('## ')) break;
    if (line.startsWith('### ')) sections.push({ heading: line.slice(4).trim(), items: [] });
    if (line.startsWith('- ')) sections.at(-1).items.push(line.slice(2).trim().replaceAll('**', ''));
  }

  const populated = sections.filter(({ items }) => items.length);
  const firstItem = populated[0]?.items[0];
  if (!firstItem) return null;
  const summary = firstItem.length <= 140 ? firstItem : `${firstItem.slice(0, 139).replace(/\s+\S*$/, '')}…`;
  return { announce: true, summary, date, sections: populated };
}
