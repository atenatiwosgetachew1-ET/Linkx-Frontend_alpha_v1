import { useContext, useState } from 'react';
import { formatDomainPillarLabel } from '../../configuration/lib/configModel.js';
import { getGraphState } from '../lib/graphLinkBus.js';
import { graphReportExtras } from '../report/reportExtras.js';
import { WORKSPACE_WINDOW_TYPES } from '../../../workspace/state/workspaceTypes.js';
import { ELEMENT_TYPES } from '../lib/graphAnalysis.js';
import { alertFocusNode, describeAlertRules } from '../lib/graphAlerts.js';
import { describeRule } from '../lib/conditionalFormatting.js';
import { profileOf } from '../lib/nodeProfile.js';
import { AuthContext } from '../../../auth/authContext.js';
import { describeReportDomain, draftFindings, entityName, reportDateTime, reportFacts, reportRangeCounts, reportTimeline, DEFAULT_MARKING } from '../report/graphReportModel.js';
import { downloadGraphReport, systemRuleText } from '../report/graphReportExport.js';
import { describePartial } from './graphWindowShared.js';

// The graph report (G4.2; analyst decisions 2026-11-17): its form, what it
// counts and the PDF it downloads. Moved whole out of GraphWindowBody
// (2026-12-07), behaviour unchanged.
export function useGraphReport(context) {
  const {
    store, viewKey, settings, view, snapshot, describedAlerts, pinnedCards, activeRules,
    combinedCards, profileSettings, isCdr, source, runTask, sessionId, metadata, timelinePeriod,
    elementFilters, activeNameKey, windowItem, alertRules, alertsEnabled, alerts, workspace, windowId,
    canvasRef, notify,
  } = context;
  // What is wrong with the data itself, said before it leaves the window.
  const dataCaveat = () => {
    const status = store.getStatus();
    if (status.partial) return `The graph is incomplete: ${describePartial(status)}.`;
    if (status.midRun) return 'The graph was loaded while its run was still going, so it may lack what came after.';
    return '';
  };
  /* ── Graph report (G4.2; analyst decisions 2026-11-17) ──────────────── */
  const auth = useContext(AuthContext);
  const [reportForm, setReportForm] = useState(null);
  // How many subjects, profiles and pairs the report has in all (the
  // popup's Range shows "of m"), counted once when it opens.
  const [reportCounts, setReportCounts] = useState(null);
  // The report's inputs from this window, as plain data.
  const reportInput = (nameKey = '') => {
    const graph = store.graph();
    const named = (id) => entityName(graph, id, nameKey);
    const markers = store.getMarkers(viewKey);
    const weightKey = settings.linkAggregation?.totalKey || '';
    return {
      // A Graph Report: the analyst may have changed this window's graph.
      kind: 'graph',
      graph,
      view,
      totals: { nodes: snapshot.nodes, edges: snapshot.edges },
      markers,
      weightKey,
      nameKey,
      // Named by the chosen column, as everything else in the report.
      alerts: describedAlerts.map(({ alert, name, category, severity, short }) => {
        const focus = alertFocusNode(graph, alert);
        return { name: focus != null && graph.hasNode(String(focus)) ? named(String(focus)) : name, category, severity, short };
      }),
      pinned: pinnedCards.map(({ item, name, kind, detail }) => ({ name: kind === 'node' ? named(item.id) : name, kind, detail })),
      rules: activeRules.filter((rule) => rule.on).map((rule) => ({ name: rule.name, target: rule.target, description: describeRule(rule) })),
      groups: combinedCards.map(({ id, kind, count, detail }) => ({ name: named(id), kind, count, detail })),
      // The actor profile, as its card shows it: every shown field ("—"
      // when unknown) and the portrait; none for a node with neither.
      profileOf: (id) => {
        if (!profileSettings.enabled) return null;
        const node = store.getNode(id);
        if (!node) return null;
        const profile = profileOf(node, profileSettings, { isCdr });
        if (!profile.portrait && !profile.fields.some((entry) => entry.value)) return null;
        return { fields: profile.fields.map((entry) => [entry.label, entry.value]), portrait: profile.portrait };
      },
      source: { kind: source.kind, evidence: source.evidence, run: source.kind === 'run' || source.kind === 'session' ? runTask : null, sessionId, relationship: metadata.graphRelationship, fileName: metadata.graphImported },
      runSettings: store.getRunSettings(),
      score: source.evidence?.score || null,
      scope: {
        searched: view.searched,
        period: timelinePeriod,
        filtersOff: ELEMENT_TYPES.filter((type) => !elementFilters[type.id]).map((type) => type.label),
      },
    };
  };
  // The findings draft, naming entities by a column.
  const reportDraft = (nameKey) => {
    const input = reportInput(nameKey);
    const facts = reportFacts(input.graph, view, { weightKey: input.weightKey, markers: input.markers });
    return draftFindings({ graph: input.graph, facts, alerts: input.alerts, timeline: reportTimeline(input.graph, view), nameKey }).join('\n');
  };
  const openReport = () => {
    // The alert card's "Name by" column, if one is chosen, to start with.
    const nameKey = activeNameKey || '';
    const user = auth?.user;
    // Two layers of flags (analyst decision 2026-11-17): the System rule is
    // the backend link analysis rule that flagged the evidence at ingestion;
    // the Graph alert is this window's alert configuration.
    // The rules come from the evidence report and from the graph itself
    // (the relationships the analysis drew are labelled with their rule).
    setReportCounts(reportRangeCounts(reportInput(nameKey)));
    setReportForm({
      title: `Graph Report · ${windowItem.title}`,
      caseId: '',
      nameKey,
      reference: String(source.evidence?.externalReferenceId || source.evidence?.reportId || ''),
      dateTime: reportDateTime(),
      analyst: String(user?.display_name || user?.username || ''),
      systemRule: systemRuleText(source.evidence?.systemRules, store.graph()),
      graphAlert: describeAlertRules(alertRules, alertsEnabled, alerts.length),
      purpose: `Link analysis of ${view.nodeIds.length.toLocaleString('en-GB')} entities and ${view.edgeIds.length.toLocaleString('en-GB')} relationships.${dataCaveat() ? ` ${dataCaveat()}` : ''}`,
      findings: reportDraft(nameKey),
      assessment: '',
      actions: '',
      marking: DEFAULT_MARKING,
    });
  };
  // The cover's domain: an evidence graph's own domain (its report payload),
  // else the domain its run was made under (not today's); unknown for an
  // imported file or a run that names none, so it is left out.
  // An evidence spanning several domains (e.g. "all") adds its
  // domain_distribution: "All (Banking 12 · Microfinance 3)".
  const evidenceDomain = source.kind === 'evidence'
    ? describeReportDomain(source.evidence?.domain, source.evidence?.domainDistribution, formatDomainPillarLabel)
    : '';
  const reportDomain = evidenceDomain || (metadata.graphImported || !runTask?.domain ? '' : formatDomainPillarLabel(runTask.domain));
  // This graph's linked Chart and Table windows: the report takes all of
  // their charts and tables (analyst decision 2026-11-19).
  const reportCompanions = () => ({
    chartWindows: workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.CHART && item.metadata?.chartGraph === windowId),
    tableWindows: workspace.windows.filter((item) => item.type === WORKSPACE_WINDOW_TYPES.TABLE && item.metadata?.tableGraph === windowId),
  });
  const generateReport = async (values) => {
    try {
      // The picture names entities as the report does (Identify entities
      // by); nodes drawn without a label keep none.
      const graph = store.graph();
      const nameOf = values.nameKey ? (id) => (graph.hasNode(id) ? entityName(graph, id, values.nameKey) : '') : null;
      const snapshotUrl = canvasRef.current?.snapshot?.({ full: true, maxSide: 2400, format: 'jpg', nameOf }) || null; // print resolution (~350 dpi at full width)
      const { measures, tables } = await graphReportExtras({ store, link: getGraphState(windowId), ...reportCompanions(), nameKey: values.nameKey });
      await downloadGraphReport({ input: reportInput(values.nameKey), values, domain: reportDomain, snapshot: snapshotUrl, measures, tables });
      setReportForm(null);
    } catch (error) {
      notify({ title: 'Graph report', message: `Could not generate the graph report: ${error?.message || error}`, level: 'error', source: windowItem.title });
    }
  };

  return { reportForm, reportDraft, reportCompanions, reportCounts, generateReport, setReportForm, dataCaveat, openReport };
}
