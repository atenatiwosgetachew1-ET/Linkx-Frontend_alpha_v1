import { useRef, useState } from 'react';
import { recordExport } from '../../../services/exportAudit.js';
import { GRAPH_FILE_MAX_BYTES, buildGraphExport, downloadBlob, downloadDataUrl, exportFileName, parseGraphFile, printImage, readFileText, snapshotFileName } from '../lib/graphFile.js';
import { runRemark } from '../../../shared/runSettings.js';
import { layoutSignatureOf, normalizeGraphSettings } from '../lib/graphSettings.js';
import { profileOf } from '../lib/nodeProfile.js';
import { entityName } from '../report/graphReportModel.js';
import { MAX_CARDS, readProfileCards, withCapturedCards, withProfileCards } from '../lib/graphSnap.js';
import { framePicture, pagesToPdf } from '../../chart/lib/chartSnaps.js';
import { annotationBoxKind } from '../lib/graphAnnotations.js';
import { normalizeElementFilters } from '../lib/graphAnalysis.js';
import { applyAnalystWork, collectAnalystWork } from '../lib/analystWork.js';
import { NBE_LOGO_URL, formatCount, graphPdfFileName } from './graphWindowShared.js';

// Graph files (G4.1): import, export, the snap and print popups. Moved whole out of
// GraphWindowBody (2026-12-07), behaviour unchanged.
export function useGraphFiles(context) {
  const {
    canvasRef, notify, view, windowItem, lastProfileRef, profiles, snapshot, store,
    setProfiles, profileSettings, settings, isCdr, remark, dataCaveat, requestConfirmation, openReport,
    settingsRef, elementFilters, source, handleUnlink, updateWindowMetadata, windowId,
  } = context;
  /* ── Files (G4.1; production sidebar Upload Graph, Take a snap, Print
     Graph, Export JSON; toolbar placement, analyst decision 2026-11-15) ── */
  const fileInputRef = useRef(null);
  // Take a snap… / Print graph… (analyst decision 2026-11-18): a popup, the
  // view on an A4 page in the image template (the NBE frame), with a node's
  // actor profile card drawn in if wanted. The view is captured once, when
  // the popup opens (it covers the canvas, so the view stays as it was).
  const SNAP_SCALE = 3;
  const [snapPopup, setSnapPopup] = useState(null); // { purpose, candidates, initialCard, at: { id: { x, y } } }
  const snapBaseRef = useRef(null);
  const openSnap = (purpose) => {
    const what = purpose === 'print' ? 'Print graph' : 'Take a snap';
    const url = canvasRef.current?.snapshot?.({ scale: SNAP_SCALE });
    if (!url) {
      notify({ title: what, message: view.nodeIds.length ? 'The graph is not ready to capture yet.' : 'Graph is empty. Nothing to capture.', level: 'warning', source: windowItem.title });
      return;
    }
    snapBaseRef.current = url;
    // The card that was open (a click on Export may just have closed it),
    // then the selected nodes, each where it is drawn now.
    const last = lastProfileRef.current;
    const open = profiles.length ? profiles : (Date.now() - last.closedAt < 4000 ? last.profiles : []);
    const openIds = new Set(open.map((card) => card.id));
    // Cards for the selected nodes only; those whose card was open ticked.
    const ids = [...new Set(snapshot.selection)].filter((id) => store.getNode(id) && !annotationBoxKind(store.getNode(id))).slice(0, 50);
    const at = {};
    ids.forEach((id) => {
      const card = open.find((entry) => entry.id === id);
      const place = canvasRef.current?.renderedPositionOf?.(id) || (card ? { x: card.x, y: card.y } : null);
      if (place) at[id] = place;
    });
    const candidates = ids.filter((id) => at[id]).map((id) => ({ id, name: entityName(store.graph(), id), open: openIds.has(id) }));
    snapPrevProfilesRef.current = profiles;
    setSnapPopup({ purpose, candidates, initialCards: open.map((card) => card.id).filter((id) => at[id]).slice(0, MAX_CARDS), at });
  };
  // The cards on the canvas while the popup is open are the ticked ones (laid
  // out as the canvas lays them out, behind the popup); the analyst's own
  // come back when it closes.
  const snapPrevProfilesRef = useRef([]);
  const closeSnap = () => {
    setProfiles(snapPrevProfilesRef.current || []);
    setSnapPopup(null);
  };
  // The cards as laid out on the canvas, once they all are (a few frames).
  const readLiveCards = async (ids) => {
    const nextFrame = () => new Promise((resolve) => { requestAnimationFrame(() => resolve()); });
    let captured = null;
    for (let frame = 0; frame < 30; frame += 1) {
      await nextFrame();
      const container = canvasRef.current?.container?.();
      if (!container) return null;
      let root = container.parentElement;
      while (root && !root.querySelector('.graph_profile_cards')) root = root.parentElement;
      if (!root) continue;
      captured = readProfileCards(root, container.getBoundingClientRect());
      if (ids.every((id) => captured.cards.some((card) => card.id === String(id)))) return captured;
    }
    return captured?.cards.length ? captured : null;
  };
  const cardsEnabled = Boolean(profileSettings.enabled && settings.actorProfile);
  const composeSnap = async ({ orientation, cardIds = [] }) => {
    let picture = snapBaseRef.current;
    if (!picture) return null;
    const ids = (cardsEnabled ? cardIds : []).filter((id) => store.getNode(id) && snapPopup?.at?.[id]).slice(0, MAX_CARDS);
    // The ticked cards opened on the canvas, then drawn as it shows them.
    setProfiles(ids.map((id) => ({ id, ...snapPopup.at[id] })));
    if (ids.length) {
      const captured = await readLiveCards(ids);
      picture = captured
        ? await withCapturedCards(picture, { scale: SNAP_SCALE, captured })
        // Not laid out (no layout to read): drawn in the card's proportions.
        : await withProfileCards(picture, { scale: SNAP_SCALE, cards: ids.map((id) => ({ at: snapPopup.at[id], profile: profileOf(store.getNode(id), profileSettings, { isCdr }) })) });
    }
    return framePicture(picture, {
      title: 'LINK ANALYSIS \u00b7 GRAPH SNAP',
      logoUrl: NBE_LOGO_URL,
      source: `Source: ${windowItem.title} \u00b7 ${formatCount(view.nodeIds.length)} nodes \u00b7 ${formatCount(view.edgeIds.length)} links drawn`,
      details: new Date().toLocaleString('en-GB'),
      remark: remark?.marked ? remark.short : '',
      orientation,
    });
  };
  const submitSnap = async (choice) => {
    const page = await composeSnap(choice);
    if (!page) {
      notify({ title: snapPopup?.purpose === 'print' ? 'Print graph' : 'Take a snap', message: 'The picture could not be drawn on a page.', level: 'warning', source: windowItem.title });
      return;
    }
    recordExport({ kind: 'snap', rows: 1 }); // B-64: a snap, a print or its PDF
    if (snapPopup?.purpose === 'print' && choice.action === 'download') {
      // Print ▸ Download PDF: the page as a PDF.
      const doc = await pagesToPdf([page], { orientation: choice.orientation, title: `${windowItem.title} \u00b7 graph` });
      downloadBlob(graphPdfFileName(windowItem.title), doc.output('blob'));
    } else if (snapPopup?.purpose === 'print') printImage([page], { pages: true, orientation: choice.orientation });
    else downloadDataUrl(snapshotFileName(), page);
    closeSnap();
  };
  const runFileAction = async (id) => {
    const { state } = store.getStatus();
    if (state === 'loading' || state === 'queued' || state === 'error') {
      notify({ title: 'Graph not ready', message: state === 'error' ? 'The graph could not be loaded completely. Load it again first.' : 'Wait until the graph has loaded.', level: 'warning', source: windowItem.title });
      return;
    }
    const caveat = dataCaveat();
    if (caveat && !(await requestConfirmation({ title: 'Incomplete graph', icon: 'warning', message: `${caveat} Continue?`, confirmText: 'Continue', cancelText: 'Cancel' }))) return;
    if (id === 'snapshot' || id === 'print') {
      openSnap(id === 'print' ? 'print' : 'snap');
    } else if (id === 'report') {
      openReport();
    } else if (id === 'json') {
      if (!view.nodeIds.length) {
        notify({ title: 'Export JSON', message: 'Graph is empty. Nothing to export.', level: 'warning', source: windowItem.title });
        return;
      }
      try {
        // With what the analyst made beside the nodes and links: the pins on
        // what is drawn, this graph's saved views and the element filter
        // (owner decision 2026-12-03).
        const work = collectAnalystWork(store.graph(), { nodeIds: new Set(view.nodeIds), edgeKeys: new Set(view.edgeIds) });
        const data = buildGraphExport(store, view, settingsRef.current, { ...work, elementFilters });
        recordExport({ kind: 'graph_file', rows: view.nodeIds.length }); // B-64
        downloadBlob(exportFileName('json'), new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      } catch (error) {
        notify({ title: 'Export JSON', message: `Could not export the graph: ${error?.message || error}`, level: 'error', source: windowItem.title });
      }
    }
  };
  // Production Upload Graph: replaces what the window shows (after
  // "Any unsaved progress will be lost"); the window is no longer linked.
  const importGraphFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const fail = (message) => notify({ title: 'Could not open the graph file', message, level: 'error', source: windowItem.title });
    if (file.size > GRAPH_FILE_MAX_BYTES) {
      fail(`${file.name} is larger than ${Math.round(GRAPH_FILE_MAX_BYTES / (1024 * 1024))} MB.`);
      return;
    }
    if (store.getSnapshot().nodes > 0) {
      const confirmed = await requestConfirmation({ title: 'Confirm Replace', icon: 'warning', message: 'Any unsaved progress will be lost. Continue?', confirmText: 'Continue', cancelText: 'Cancel' });
      if (!confirmed) return;
    }
    let parsed;
    try {
      parsed = parseGraphFile(file.name, await readFileText(file));
    } catch (error) {
      fail(error?.message || 'It may be corrupted or invalid.');
      return;
    }
    if (source.kind === 'session') await handleUnlink();
    store.abortFetch();
    updateWindowMetadata(windowId, {
      metadata: {
        evidence: null, graphLinkSource: null, graphTaskId: null, graphLinkAction: null, graphRelationship: null, graphSearch: null, graphBlank: true, graphImported: file.name.slice(0, 200),
        // Our own file brings the settings it was drawn with (formatting
        // rules, labels, layout…) and its element filter (owner decision
        // 2026-12-03). Another file says nothing: the window's stay.
        ...(parsed.settings ? { graphSettings: normalizeGraphSettings(parsed.settings) } : {}),
        ...(parsed.elementFilters ? { graphElementFilters: normalizeElementFilters(parsed.elementFilters) } : {}),
      },
    });
    store.replace({ nodes: parsed.nodes, edges: parsed.edges });
    store.setRunSettings(parsed.runSettings);
    // A file with every position (ours) is drawn as it was.
    if (parsed.positions) {
      store.setPositions(parsed.positions);
      store.setLayoutSignature(layoutSignatureOf(settingsRef.current.layout));
    }
    // The file's pins and saved views, for the graph as it is now: added to
    // this device's (lib/analystWork.js).
    const fileRemark = runRemark(parsed.runSettings);
    const brought = applyAnalystWork(store.graph(), parsed.analyst, fileRemark?.marked ? fileRemark.text : '');
    store.setStatus({ state: 'ready', source: 'import' });
    notify({ title: 'Graph imported', message: `${file.name}: ${store.getSnapshot().nodes} nodes, ${store.getSnapshot().edges} links${brought.pins ? `, ${brought.pins} pinned` : ''}${brought.views ? `, ${brought.views} saved ${brought.views === 1 ? 'view' : 'views'}` : ''}.`, level: 'success', source: windowItem.title });
  };

  return { fileInputRef, importGraphFile, runFileAction, snapPopup, cardsEnabled, composeSnap, submitSnap, closeSnap };
}
