// What an account may do in a Source window (owner's rule 2026-11-29: what
// it cannot use is hidden, and stays disabled where it is shown). A Source
// window is a path of steps, so the rule is applied to whole paths: only a
// mode and an input the account can take to the end (the analysis) are
// offered, and no step on that path is then refused for want of permission.
//
//   every path:      source:connect (the source and the Neo4j tool), analysis:run,
//                    batch:upload (every path makes a dataframe, live too:
//                    the Service checks batch:upload on every create_DF,
//                    whatever the input; answer S-1, 2026-12-27)
//   storage and search pages: batch:query too (the Service checks it on
//                    id "search")
// The Service enforces each of them itself.
import { SOURCE_MODES } from './sourceModel.js';

export const sourceAccess = (can) => {
  const canConnect = can('source:connect');
  const canDisconnect = can('source:disconnect');
  const canRun = can('analysis:run');
  const canQuery = can('batch:query');
  const canUpload = can('batch:upload');
  const base = canConnect && canRun && canUpload;
  const connections = {
    upload: base,
    storage: base && canQuery,
    search: base && canQuery,
    broker: base,
  };
  const realtime = base;
  const batch = Object.values(connections).some(Boolean);
  return {
    canConnect,
    canDisconnect,
    canRun,
    canQuery,
    canUpload,
    // Analysts switch the session's domain with config:read and analysis:run
    // (Service R2-18); config:write holders too.
    canSwitchDomain: can('config:write') || (can('config:read') && canRun),
    modes: { [SOURCE_MODES.BATCH]: batch, [SOURCE_MODES.REALTIME]: realtime },
    // Batch inputs (realtime reads from the broker only).
    connections,
    usable: batch || realtime,
  };
};

// The launcher's rule for the Source window: source:create, and at least one
// path the account can finish.
export const canUseSourceWindow = (can) => can('source:create') && sourceAccess(can).usable;
