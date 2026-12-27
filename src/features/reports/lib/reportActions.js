// What the details' actions say (ReportDetail, ReportDetailPopup).
export const reportGraphHint = (state) => ({
    unsupported: 'Graph visualization is only available for system and service evidence reports',
    checking: 'Checking graph data availability…',
    loading: 'Fetching and opening the evidence graph…',
    available: 'View the graph in a new Graph window',
    unavailable: 'No graph data was included for this report',
    archived: 'The graph is older than 180 days and was moved to cold storage by the Service',
  }[state]);
export const hasReportActions = (graph, download) => download.available || !['unsupported', 'unavailable'].includes(graph.state);
// An STR alert's details: its graph is built and opened in its own steps, not
// from the footer (2026-12-01: it said graphs were for evidence reports only).
// The steps are on the details' Analysis tab, not above (alerts-A gap 6,
// 2026-12-25).
export const ALERT_DETAIL_HINT = 'This alert’s graph and results are on its Analysis tab: analyse it there to build them.';
