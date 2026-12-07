import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readAlertRules, writeAlertRules } from '../lib/analysisPrefs.js';
import {
  ALERT_AUTO_SCAN_LIMITS, ALERT_RULE_FIELDS, ALERT_SCAN_DELAY_MS, alertFocusNode, alertNameMissing, alertPropertyKeys, describeGraphAlert, generateGraphAlerts,
  normalizeAlertRules,
} from '../lib/graphAlerts.js';
import { requestContextTab } from '../../../workspace/state/contextTabRequests.js';
import { setOverlayPref } from '../lib/overlayPrefs.js';
import { ALERTS_AUTO_OPENED, useWindowUiState } from './graphWindowShared.js';

// The Graph Alerts card's state and actions (G2.4; production GA:4776-5015):
// the rules, the scan, its results and their names; and the edge bundling
// switches kept beside them. Moved whole out of GraphWindowBody (2026-12-07),
// behaviour unchanged.
export function useGraphAlerts(context) {
  const {
    store, settings, view, snapshot, setFrontCard, updateWindowMetadata, windowId, settingsRef,
    setDialog, report, canvasRef,
  } = context;
  /* ── Graph alerts (G2.4; production GA:4776-5015) ───────────────────── */
  // Rules are kept on the device (production linkx_alert_rules_v1); on / off
  // is a window setting (production currentSettings.alertRules).
  const [alertRules, setAlertRules] = useState(readAlertRules);
  const [alerts, setAlerts] = useWindowUiState(store, 'alerts', []);
  // A rescan cut short by a remount is not resumed: it shows the last results.
  const [alertsPanel, setAlertsPanel] = useWindowUiState(store, 'alertsPanel', { open: false, scanning: false }, (kept) => ({ ...kept, scanning: false }));
  const [alertNameKey, setAlertNameKey] = useWindowUiState(store, 'alertNameKey', '');
  const [alertsScanned, setAlertsScanned] = useState(true);
  const alertMarkerKey = useRef('');
  // Both overlay cards start folded to their header (analyst decision 2026-11-15).
  const [alertsCollapsed, setAlertsCollapsed] = useWindowUiState(store, 'alertsCollapsed', true);
  const alertsEnabled = settings.alertRules;

  // Production applyAlertHighlight. Markers are only rewritten when the
  // flagged set changes: writing them bumps the store version, which
  // rebuilds the view and would otherwise scan again forever.
  const applyAlerts = useCallback((found) => {
    const nodes = found.filter((item) => item.nodeId != null).map((item) => String(item.nodeId));
    const edges = found.filter((item) => item.edgeId != null).map((item) => String(item.edgeId));
    const key = JSON.stringify([nodes, edges]);
    setAlerts(found);
    if (key === alertMarkerKey.current) return;
    alertMarkerKey.current = key;
    if (nodes.length || edges.length) store.setMarkers('alert', { nodes, edges });
    else store.clearMarkers('alert');
  }, [setAlerts, store]);

  const scanAlerts = useCallback(
    () => (alertsEnabled ? generateGraphAlerts(store.graph(), view, alertRules) : []),
    [alertRules, alertsEnabled, store, view],
  );

  // Production scheduleAlertScan: 180 ms after the view changes, skipped for
  // very large views. The first scan after a graph has finished loading opens
  // the panel, flagged or not, so a clean graph is reported too (production
  // opened it only when something was flagged; analyst decision 2026-11-15).
  // It waits for the whole graph, since chunks stream in.
  const loadStatus = snapshot.status;
  useEffect(() => {
    if (!alertsEnabled) {
      applyAlerts([]);
      return undefined;
    }
    if (view.nodeIds.length > ALERT_AUTO_SCAN_LIMITS.nodes || view.edgeIds.length > ALERT_AUTO_SCAN_LIMITS.edges) {
      // Too large to scan by itself: an earlier view's alerts are not this one's.
      applyAlerts([]);
      setAlertsScanned(false);
      return undefined;
    }
    const timer = setTimeout(() => {
      const found = scanAlerts();
      applyAlerts(found);
      setAlertsScanned(true);
      if (loadStatus.state === 'ready' && view.nodeIds.length > 0 && !ALERTS_AUTO_OPENED.has(loadStatus)) {
        ALERTS_AUTO_OPENED.add(loadStatus);
        setAlertsPanel({ open: true, scanning: false });
      }
    }, ALERT_SCAN_DELAY_MS);
    return () => clearTimeout(timer);
  }, [alertsEnabled, applyAlerts, loadStatus, scanAlerts, setAlertsPanel, view]);

  // Production triggerAlertRescan / runAlertScan(true): a short "Scanning…"
  // state, then the results in the panel.
  const rescanTimer = useRef(null);
  useEffect(() => () => clearTimeout(rescanTimer.current), []);
  const runAlertScan = useCallback(() => {
    setAlertsPanel({ open: true, scanning: true });
    setOverlayPref('alerts', true); // asked for: shown even if hidden
    setFrontCard('alerts');
    clearTimeout(rescanTimer.current);
    rescanTimer.current = setTimeout(() => {
      applyAlerts(scanAlerts());
      setAlertsScanned(true);
      setAlertsPanel({ open: true, scanning: false });
    }, ALERT_SCAN_DELAY_MS);
  }, [applyAlerts, scanAlerts, setAlertsPanel, setFrontCard]);

  const toggleAlertRules = useCallback(() => {
    updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, alertRules: !alertsEnabled } } });
  }, [alertsEnabled, settingsRef, updateWindowMetadata, windowId]);

  // Production toggleEdgeBundlingLite / configureEdgeBundlingLite: a window
  // setting (saved with views as production's edgeBundling) applied when
  // drawing; the minimum group is asked for (at least 2).
  const toggleEdgeBundling = useCallback(() => {
    updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, edgeBundling: !settingsRef.current.edgeBundling } } });
  }, [settingsRef, updateWindowMetadata, windowId]);
  const configureEdgeBundling = useCallback(() => {
    const current = Math.max(2, parseInt(settingsRef.current.edgeBundleMin, 10) || 2);
    setDialog({
      title: 'Configure Edge Bundling',
      description: 'Links between the same two nodes are drawn as one, labelled with how many, once there are at least this many.',
      okText: 'Apply',
      fields: [{ name: 'min', label: 'Minimum parallel edges to bundle (>=2)', type: 'number', min: 2, step: 1, value: current }],
      onSubmit: ({ min }) => {
        const next = Math.max(2, parseInt(min, 10) || current);
        updateWindowMetadata(windowId, { metadata: { graphSettings: { ...settingsRef.current, edgeBundleMin: next } } });
      },
    });
  }, [setDialog, settingsRef, updateWindowMetadata, windowId]);

  // Production asked for JSON; this is the same configuration as a form.
  const configureAlertRules = useCallback(() => {
    setDialog({
      title: 'Configure Alert Rules',
      description: 'Values outside a range are set to its nearest limit.',
      okText: 'Save rules',
      fields: ALERT_RULE_FIELDS.map((field) => ({
        ...field,
        label: field.type === 'number' ? `${field.label} (${field.min}–${field.max === Number.MAX_SAFE_INTEGER ? 'any' : field.max})` : field.label,
        step: field.step ?? (field.type === 'number' && !field.integer ? 'any' : 1),
        value: alertRules[field.name],
      })),
      onSubmit: (values) => {
        const next = normalizeAlertRules(values);
        writeAlertRules(next);
        setAlertRules(next);
        report('Alert rules updated.');
      },
    });
  }, [alertRules, report, setDialog]);

  // Production focusAlertNode / focusAlertEdge: centre the node, select it
  // (a heavy edge and its source node) and show its details in Info.
  const focusAlert = useCallback((alert) => {
    const nodeId = alertFocusNode(store.graph(), alert);
    if (nodeId == null) return;
    canvasRef.current?.select(alert.edgeId != null ? [String(alert.edgeId), nodeId] : [nodeId]);
    canvasRef.current?.focus(nodeId);
    requestContextTab('info');
  }, [canvasRef, store]);

  const alertNameKeys = useMemo(() => alertPropertyKeys(store.graph(), alerts), [alerts, store]);
  // Production falls back to Auto when the chosen key is gone.
  const activeNameKey = alertNameKeys.includes(alertNameKey) ? alertNameKey : '';
  const describedAlerts = useMemo(() => {
    const graph = store.graph();
    return alerts.map((alert) => ({
      key: `${alert.type}:${alert.nodeId ?? alert.edgeId}`,
      alert,
      ...describeGraphAlert(graph, alert, activeNameKey),
      nameMissing: alertNameMissing(graph, alert, activeNameKey) ? activeNameKey : '',
    }));
  }, [alerts, activeNameKey, store]);
  return {
    setAlertsPanel, alerts, describedAlerts, activeNameKey, alertRules, alertsEnabled, toggleAlertRules, configureAlertRules,
    toggleEdgeBundling, configureEdgeBundling, runAlertScan, alertsScanned, alertsPanel, alertNameKeys, setAlertNameKey, alertsCollapsed,
    setAlertsCollapsed, focusAlert,
  };
}
