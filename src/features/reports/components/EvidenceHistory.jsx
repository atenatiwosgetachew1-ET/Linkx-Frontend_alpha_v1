import React, { useEffect } from 'react';

import { useSession } from '../../../shared/session/useSession.js';
import { evidenceVersionOf, loadEvidenceVersions, useEvidenceVersions } from '../lib/evidenceVersions.js';

const KIND_LABELS = { original: 'The original', modified: 'Modified', reverted: 'Reverted to the original' };
const when = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

// "Modified · version n" (or "Reverted · version n"), or nothing for the original.
export function EvidenceVersionBadge({ record }) {
  const snapshot = useEvidenceVersions();
  const { version, modified } = evidenceVersionOf(record, snapshot);
  if (!version) return null;
  const label = `${modified ? 'Modified' : 'Reverted'} · version ${version}`;
  return <span className="reports_version_badge linkx_tooltip_anchor" data-tooltip={modified ? 'Changed and saved in LinkX; the original is kept' : 'Saved back to the original'}>{label}</span>;
}

// The versions of Service evidence, newest first (Reports ▸ details,
// Overview's foot), as an STR alert's history.
export default function EvidenceHistory({ record }) {
  const { apiFetch } = useSession();
  const snapshot = useEvidenceVersions();
  const id = String(record?.id ?? '');
  useEffect(() => {
    if (id) loadEvidenceVersions(apiFetch, id, { force: true });
  }, [apiFetch, id]);
  const kept = snapshot.records[id];
  // Nothing to show (versions not offered, or not asked yet): no History
  // heading either (2026-12-25), so the section is drawn here, not by the
  // details (ReportDetail leaves it to this component: framesHistory).
  if (!kept || kept.state === 'missing') return null;
  return (
    <section className="rdx_section" aria-label="History">
      <h5 className="rdx_head_label">History</h5>
      <section className="reports_evidence_history" aria-label="Versions">
        <h4>Versions</h4>
        {kept.state === 'loading' ? <p className="is-muted">Loading the versions…</p> : null}
        {kept.state === 'error' ? <p className="is-muted">{kept.message || 'The versions could not be loaded.'}</p> : null}
        {kept.state === 'ready' ? (
          <ol>
            {kept.versions.map((item) => (
              <li key={item.version} className={item.version === kept.currentVersion ? 'is-current' : ''}>
                <strong>Version {item.version}</strong>
                <span>{KIND_LABELS[item.kind]}{item.savedBy ? ` by ${item.savedBy}` : ''}{item.savedAt ? `, ${when(item.savedAt)}` : ''}</span>
                {item.counts.nodes !== null ? <small>{item.counts.nodes.toLocaleString()} entities, {(item.counts.edges ?? 0).toLocaleString()} links</small> : null}
                {item.note ? <small>{item.note}</small> : null}
                {item.version === kept.currentVersion ? <small className="is-current-mark">Current</small> : null}
              </li>
            ))}
          </ol>
        ) : null}
      </section>
    </section>
  );
}
EvidenceHistory.framesHistory = true;
