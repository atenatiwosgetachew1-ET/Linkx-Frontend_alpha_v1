// The release script names each published section "## v<version> (date)".
// Read only the matching section so older releases never announce newer notes.
export function changelogReleaseNotes(changelog, version) {
  const lines = changelog.split(/\r?\n/);
  const releaseHeading = `## v${version}`;
  const start = lines.findIndex((line) => line === releaseHeading || line.startsWith(`${releaseHeading} (`));
  if (start < 0) return null;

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
  return { announce: true, summary, sections: populated };
}
