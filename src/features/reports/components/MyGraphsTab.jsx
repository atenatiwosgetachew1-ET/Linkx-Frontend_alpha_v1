import React, { useCallback, useEffect, useRef, useState } from 'react';

import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { SettingsPopup } from '../../settings/components/SettingsPage.jsx';
import { useNotifications } from '../../../shared/notifications/useNotifications.js';
import { useSession } from '../../../shared/session/useSession.js';
import { useWorkspace } from '../../../workspace/hooks/useWorkspace.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { getServiceRefusalMessage } from '../../../services/apiErrors.js';
import {
  MY_GRAPHS_PAGE_SIZE, MY_GRAPH_NAME_MAX, MY_GRAPH_SORTS, cleanMyGraphName, deleteMyGraph, fetchMyGraphVersions, listMyGraphs, myGraphRefusal, renameMyGraph,
} from '../../../services/myGraphsApi.js';
import { forgetGraphForRestore } from '../../graph/lib/graphRestore.js';
import { loadMyGraphWindow, myGraphOf, myGraphVersionsKept, myGraphsTabUi, myGraphsUsage, rememberMyGraphLimits } from '../lib/myGraphs.js';
import { formatReportDate } from '../lib/reportModel.js';

const ICONS = {
  search: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  refresh: ['M21 4v6h-6', 'M3 20v-6h6', 'M5.1 9a8 8 0 0 1 13.3-3L21 10M3 14l2.6 4a8 8 0 0 0 13.3-3'],
  graph: ['M5 6a2 2 0 1 0 0-.01', 'M19 6a2 2 0 1 0 0-.01', 'M12 18a2 2 0 1 0 0-.01', 'M7 6h10', 'M6 8l5 8', 'M18 8l-5 8'],
  empty: ['M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'],
  info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5', 'M12 8h.01'],
  lock: ['M6 11h12v10H6z', 'M8 11V7a4 4 0 0 1 8 0v4'],
  prev: 'M15 18l-6-6 6-6',
  next: 'm9 18 6-6-6-6',
};
function StrokeIcon({ d, className = 'reports_icon' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {(Array.isArray(d) ? d : [d]).map((path) => <path key={path} d={path} />)}
    </svg>
  );
}
const SEARCH_DELAY_MS = 350;
const count = (value) => (Number.isInteger(value) ? value.toLocaleString('en-GB') : '–');
// action: what was asked (myGraphsApi REFUSED_ACTIONS), so a 403 names it.
const whyNot = (error, fallback, action) => myGraphRefusal(error, action) || getServiceRefusalMessage(error) || error?.message || fallback;
// Why a control is greyed (reports-C gap 8, 2026-12-25).
const WAIT_LOADING = 'Wait: the list is loading.';
const WAIT_BUSY = 'Wait: the last action on this graph is still running.';
// Reports ▸ My graphs (B-67; owner's decision 2026-12-03): the graphs this
// account saved from a Graph window. Search and sort are the Service's;
// open, rename, delete, and the versions of each. Not evidence.
export default function MyGraphsTab({ windowId = '' } = {}) {
  const kept = myGraphsTabUi.get(windowId) || {};
  const { apiFetch } = useSession();
  const { notify, requestConfirmation } = useNotifications();
  const workspace = useWorkspace();
  const [search, setSearch] = useState(kept.applied || '');
  const [applied, setApplied] = useState(kept.applied || '');
  const [sort, setSort] = useState(kept.sort || MY_GRAPH_SORTS[0].id);
  const [offset, setOffset] = useState(kept.offset || 0);
  useEffect(() => {
    if (windowId) myGraphsTabUi.set(windowId, { applied, sort, offset });
  }, [windowId, applied, sort, offset]);
  const [page, setPage] = useState(null); // { graphs, count, usage, limits }
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(''); // the list's
  const [denied, setDenied] = useState(false); // the list refused (403)
  // How many versions the Service keeps of each graph, from its versions
  // answer (only the newest are kept, so current_version is not the count).
  const [versionCounts, setVersionCounts] = useState({}); // id -> n
  const [busyId, setBusyId] = useState('');
  const [selectedId, setSelectedId] = useState(''); // the graph shown in the popup
  const [renaming, setRenaming] = useState(null); // { id, name }
  const [history, setHistory] = useState(null); // { id, state, versions, message }
  const loadRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => { setApplied(search); setOffset(0); }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    loadRef.current?.abort();
    const controller = new AbortController();
    loadRef.current = controller;
    setLoading(true);
    setError('');
    setDenied(false);
    try {
      const loaded = await listMyGraphs(apiFetch, { q: applied, sort, offset, signal: controller.signal });
      if (!controller.signal.aborted) {
        rememberMyGraphLimits(loaded.limits);
        setPage(loaded);
      }
    } catch (loadError) {
      if (loadError?.name !== 'AbortError') {
        setDenied(Number(loadError?.status) === 403);
        setError(whyNot(loadError, 'The request failed.', 'list'));
      }
    } finally {
      if (loadRef.current === controller) setLoading(false);
    }
  }, [apiFetch, applied, sort, offset]);
  useEffect(() => {
    load();
    return () => loadRef.current?.abort();
  }, [load]);

  const open = async (entry, version) => {
    const existing = workspace.windows.find((item) => item.type === WORKSPACE_WINDOW_TYPES.GRAPH && myGraphOf(item)?.id === entry.id);
    if (existing && (version === undefined || version === entry.currentVersion)) {
      workspace.focusWindow(existing.id);
      return;
    }
    setBusyId(entry.id);
    try {
      const result = await loadMyGraphWindow(apiFetch, entry, version ?? entry.currentVersion);
      if (!result.ok) {
        notify({ title: 'Could not open the graph', message: result.message, level: 'error', source: 'Reports' });
        return;
      }
      const older = version !== undefined && version !== entry.currentVersion;
      const opened = workspace.openWindow(WORKSPACE_WINDOW_TYPES.GRAPH, {
        ...result.window,
        customTitle: older ? `${entry.name} (version ${version})` : result.window.customTitle,
      });
      // Not opened (the window limit, said by the workspace): nothing more
      // is said, and its kept body goes (reports-C gap 6, 2026-12-25).
      if (opened === false) {
        forgetGraphForRestore(result.window.metadata.graphRestore);
        return;
      }
      if (older) notify({ title: 'An older version', message: `Version ${version} of “${entry.name}” is drawn. Saving it makes it the newest version; the ones after it stay in the history.`, level: 'info', source: 'Reports' });
    } finally {
      setBusyId('');
    }
  };

  const rename = async (event) => {
    event.preventDefault();
    const name = cleanMyGraphName(renaming.name);
    if (!name) return;
    setBusyId(renaming.id);
    try {
      await renameMyGraph(apiFetch, renaming.id, name);
      // Windows showing it follow the new name.
      workspace.windows.forEach((item) => {
        const tied = myGraphOf(item);
        if (tied?.id === renaming.id) workspace.updateWindowMetadata(item.id, { metadata: { myGraph: { ...tied, name } }, customTitle: name });
      });
      setRenaming(null);
      load();
    } catch (renameError) {
      notify({ title: 'Not renamed', message: whyNot(renameError, 'The graph could not be renamed.', 'rename'), level: 'error', source: 'Reports' });
    } finally {
      setBusyId('');
    }
  };

  // The number of versions kept, from the Service's versions answer. null
  // when it could not be read.
  const versionCountOf = async (entry) => {
    if (Number.isInteger(versionCounts[entry.id])) return versionCounts[entry.id];
    try {
      const { versions } = await fetchMyGraphVersions(apiFetch, entry.id);
      setVersionCounts((current) => ({ ...current, [entry.id]: versions.length }));
      return versions.length;
    } catch {
      return null;
    }
  };

  const remove = async (entry) => {
    setBusyId(entry.id);
    const kept = await versionCountOf(entry);
    setBusyId('');
    const versionsSaid = kept === null ? 'all of its versions are' : kept === 1 ? 'its one version is' : `all ${count(kept)} of its versions are`;
    const confirmed = await requestConfirmation({
      title: 'Delete this graph?',
      icon: 'warning',
      message: `“${entry.name}” and ${versionsSaid} removed from My graphs for good. A Graph window showing it stays open, and can be saved again as a new graph.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
    });
    if (!confirmed) return;
    setBusyId(entry.id);
    try {
      await deleteMyGraph(apiFetch, entry.id);
      // A window showing it is no longer tied: its next save is a new graph.
      workspace.windows.forEach((item) => {
        if (myGraphOf(item)?.id === entry.id) workspace.updateWindowMetadata(item.id, { metadata: { myGraph: null } });
      });
      if (history?.id === entry.id) setHistory(null);
      if (selectedId === entry.id) setSelectedId('');
      if (page?.graphs.length === 1 && offset > 0) setOffset(Math.max(0, offset - MY_GRAPHS_PAGE_SIZE));
      else load();
    } catch (deleteError) {
      notify({ title: 'Not deleted', message: whyNot(deleteError, 'The graph could not be deleted.', 'delete'), level: 'error', source: 'Reports' });
    } finally {
      setBusyId('');
    }
  };

  const toggleHistory = async (entry) => {
    if (history?.id === entry.id) {
      setHistory(null);
      return;
    }
    setHistory({ id: entry.id, state: 'loading', versions: [] });
    try {
      const { versions, limits } = await fetchMyGraphVersions(apiFetch, entry.id);
      rememberMyGraphLimits(limits);
      setVersionCounts((current) => ({ ...current, [entry.id]: versions.length }));
      setHistory((current) => (current?.id === entry.id ? { id: entry.id, state: 'ready', versions, kept: myGraphVersionsKept(limits) } : current));
    } catch (historyError) {
      setHistory((current) => (current?.id === entry.id ? { id: entry.id, state: 'error', versions: [], message: whyNot(historyError, 'The versions could not be loaded.', 'versions') } : current));
    }
  };

  const graphs = page?.graphs || [];
  const total = page?.count ?? 0;
  const usage = myGraphsUsage(page?.usage, page?.limits);

  const select = (entry) => {
    if (entry.id !== selectedId) { setRenaming(null); setHistory(null); }
    setSelectedId(entry.id);
  };
  // The popup's "Versions saved": the real count, asked once per graph
  // shown (a newer save is counted when the list loads again).
  useEffect(() => {
    if (!selectedId || versionCounts[selectedId] !== undefined) return undefined;
    // null: being asked (not asked again meanwhile); unread stays null ("–").
    setVersionCounts((current) => ({ ...current, [selectedId]: null }));
    fetchMyGraphVersions(apiFetch, selectedId)
      .then(({ versions }) => setVersionCounts((current) => ({ ...current, [selectedId]: versions.length })))
      .catch(() => {});
    return undefined;
  }, [apiFetch, selectedId, versionCounts]);
  // A new list (a save, a rename, a delete elsewhere) may change the counts.
  useEffect(() => { setVersionCounts({}); }, [page]);

  const renderBody = () => {
    if (error && denied) {
      return (
        <div className="reports_state is-denied" role="alert">
          <StrokeIcon d={ICONS.lock} className="reports_state_icon" />
          <h4>Access denied</h4>
          <p>{error}</p>
        </div>
      );
    }
    if (error) {
      return (
        <div className="reports_state is-error" role="alert">
          <h4>Could not load My graphs</h4>
          <p>{error}</p>
          <button type="button" className="reports_action" onClick={load}>Retry</button>
        </div>
      );
    }
    if (!page) return <WindowLoadScreen className="is-block" label="Loading My graphs…" />;
    return (
      <div className="reports_table_wrap">
        <table className="reports_table is-mine">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col" className="is-number">Version</th>
              <th scope="col" className="is-number">Entities</th>
              <th scope="col" className="is-number">Links</th>
              <th scope="col">Last saved</th>
            </tr>
          </thead>
          <tbody>
            {graphs.length === 0 ? (
              <tr className="reports_table_empty">
                <td colSpan={5}>
                  <StrokeIcon d={ICONS.empty} className="reports_state_icon" />
                  <strong>{applied ? 'No saved graph has that in its name' : 'No graphs saved yet'}</strong>
                  <span>{applied ? 'Try another word, or clear the search.' : 'In a Graph window, choose the save icon (Save to My graphs) beside Redo to keep a graph here.'}</span>
                </td>
              </tr>
            ) : graphs.map((entry) => {
              const isSelected = entry.id === selectedId;
              return (
                <tr
                  key={entry.id}
                  tabIndex={0}
                  aria-selected={isSelected}
                  className={`reports_row${isSelected ? ' is-selected' : ''}`}
                  onClick={() => select(entry)}
                  onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); select(entry); } }}
                >
                  <td><span className="reports_cell_icon" title={entry.name}><StrokeIcon d={ICONS.graph} className="reports_icon" /><strong>{entry.name}</strong></span></td>
                  <td className="is-number">{count(entry.currentVersion)}</td>
                  <td className="is-number">{count(entry.counts.nodes)}</td>
                  <td className="is-number">{count(entry.counts.edges)}</td>
                  <td className="reports_cell_date">{entry.updatedAt ? formatReportDate(entry.updatedAt) : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  // The chosen graph in the reports' popup (owner, 2026-12-03: as the other
  // tabs' records), its actions in the footer.
  const renderPopup = () => {
    const entry = graphs.find((item) => item.id === selectedId);
    if (!entry) return null;
    const busy = busyId === entry.id;
    const editing = renaming?.id === entry.id;
    const shown = history?.id === entry.id;
    const close = () => { setSelectedId(''); setRenaming(null); setHistory(null); };
    const footer = editing ? (
      <>
        <button type="button" className="graph_customize_button" disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => setRenaming(null)}>Cancel</button>
        <button type="submit" form="my-graph-rename" className="graph_customize_button is-primary" disabled={busy || !cleanMyGraphName(renaming.name)} title={busy ? WAIT_BUSY : !cleanMyGraphName(renaming.name) ? 'Type a name first.' : undefined}>{busy ? 'Saving…' : 'Save name'}</button>
      </>
    ) : (
      <>
        <button type="button" className="graph_customize_button" disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => remove(entry)}>Delete</button>
        <button type="button" className="graph_customize_button" disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => setRenaming({ id: entry.id, name: entry.name })}>Rename</button>
        <button type="button" className="graph_customize_button" aria-expanded={shown} disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => toggleHistory(entry)}>{shown ? 'Hide versions' : 'Versions'}</button>
        <button type="button" className="graph_customize_button is-primary" disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => open(entry)}>{busy ? 'Working…' : 'Open'}</button>
      </>
    );
    return (
      <SettingsPopup
        hostSelector=".reports_window"
        backdropClassName="reports_detail_backdrop"
        title={entry.name}
        subtitle={`My graph · version ${count(entry.currentVersion)}`}
        hint={editing ? 'Windows showing it take the new name.' : 'Open draws the newest version in a Graph window.'}
        busy={busy}
        onClose={close}
        footer={footer}
      >
        {editing ? (
          <form id="my-graph-rename" className="graph_customize_field" onSubmit={rename}>
            <span className="graph_customize_field_label">Name</span>
            <input
              className="graph_customize_input"
              type="text"
              aria-label="New name"
              autoFocus
              maxLength={MY_GRAPH_NAME_MAX}
              value={renaming.name}
              onChange={(event) => setRenaming({ id: entry.id, name: event.target.value })}
            />
          </form>
        ) : null}
        <section className="rdx_section" aria-label="Graph">
          <h5 className="rdx_head_label">Graph</h5>
          <dl className="rdx_stats">
            <div><dd>{count(versionCounts[entry.id])}</dd><dt>Versions saved</dt></div>
            <div><dd>{count(entry.counts.nodes)}</dd><dt>Entities</dt></div>
            <div><dd>{count(entry.counts.edges)}</dd><dt>Links</dt></div>
          </dl>
        </section>
        <section className="rdx_section" aria-label="Saved">
          <h5 className="rdx_head_label">Saved</h5>
          <dl className="rdx_facts">
            <div><dt>Created</dt><dd>{entry.createdAt ? formatReportDate(entry.createdAt) : '–'}</dd></div>
            <div><dt>Last saved</dt><dd>{entry.updatedAt ? formatReportDate(entry.updatedAt) : '–'}</dd></div>
          </dl>
        </section>
        {shown ? (
          <section className="rdx_section reports_mine_history" aria-label="Versions">
            <h5 className="rdx_head_label">Versions</h5>
            {history.state === 'loading' ? <span role="status">Loading the versions…</span> : null}
            {history.state === 'error' ? <span role="alert">{history.message}</span> : null}
            {history.state === 'ready' ? (
              <ul aria-label={`Versions of ${entry.name}`}>
                {history.versions.map((item) => (
                  <li key={item.version}>
                    <strong>Version {item.version}</strong>
                    <span>{item.savedAt ? formatReportDate(item.savedAt) : '–'}</span>
                    <span>{count(item.counts.nodes)} entities, {count(item.counts.edges)} links</span>
                    <span className="reports_mine_note">{item.note || 'No note'}</span>
                    <button type="button" className="reports_action" disabled={busy} title={busy ? WAIT_BUSY : undefined} onClick={() => open(entry, item.version)}>
                      {item.version === entry.currentVersion ? 'Open (newest)' : 'Open this version'}
                    </button>
                  </li>
                ))}
                <li className="reports_mine_kept">{history.kept ? `The Service keeps the newest ${history.kept} versions of a graph.` : 'The Service keeps only the newest versions of a graph.'}</li>
              </ul>
            ) : null}
          </section>
        ) : null}
      </SettingsPopup>
    );
  };

  return (
    <>
      <div className="reports_toolbar" role="search">
        <label className="reports_search">
          <StrokeIcon d={ICONS.search} className="reports_icon" />
          <input type="search" value={search} placeholder="Search by name" aria-label="Search My graphs" onChange={(event) => setSearch(event.target.value)} />
        </label>
        <select className="reports_select" aria-label="Sort" value={sort} onChange={(event) => { setSort(event.target.value); setOffset(0); }}>
          {MY_GRAPH_SORTS.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
        </select>
      </div>
      <p className="reports_policy_note" role="note">
        <StrokeIcon d={ICONS.info} className="reports_icon" />
        <span><strong>Your own graphs, not evidence.</strong> Saved from a Graph window with the save icon (Save to My graphs), and seen by your account only. To pass one to a colleague, export it as a JSON file from its Graph window.</span>
      </p>
      <div className="reports_window_main">
        <section className="reports_list" aria-label="My graphs" aria-busy={loading}>
          {renderBody()}
        </section>
      </div>
      {renderPopup()}
      <footer className="reports_footer">
        <span className="reports_footer_summary">
          {total ? `Showing ${count(offset + 1)} to ${count(offset + graphs.length)} of ${count(total)}` : 'No graphs'}
          {usage ? ` · ${usage}` : ''}
        </span>
        <div className="reports_footer_actions">
          <button type="button" className="reports_action" onClick={load} disabled={loading} title={loading ? WAIT_LOADING : undefined}>
            <StrokeIcon d={ICONS.refresh} className={`reports_icon${loading ? ' is-spinning' : ''}`} /> Refresh
          </button>
          <span className="reports_pager">
            <button type="button" className="reports_icon_button linkx_tooltip_anchor" data-tooltip={loading ? `Previous page: ${WAIT_LOADING}` : offset === 0 ? 'Previous page: this is the first page.' : 'Previous page'} aria-label="Previous page" disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - MY_GRAPHS_PAGE_SIZE))}>
              <StrokeIcon d={ICONS.prev} className="reports_icon" />
            </button>
            <button type="button" className="reports_icon_button linkx_tooltip_anchor" data-tooltip={loading ? `Next page: ${WAIT_LOADING}` : offset + MY_GRAPHS_PAGE_SIZE >= total ? 'Next page: this is the last page.' : 'Next page'} aria-label="Next page" disabled={offset + MY_GRAPHS_PAGE_SIZE >= total || loading} onClick={() => setOffset(offset + MY_GRAPHS_PAGE_SIZE)}>
              <StrokeIcon d={ICONS.next} className="reports_icon" />
            </button>
          </span>
        </div>
      </footer>
    </>
  );
}
