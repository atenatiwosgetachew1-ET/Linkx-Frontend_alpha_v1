import { useContext } from 'react';

import { AuthContext } from './authContext.js';
import { SOURCE_PERMISSIONS } from './permissions.js';

// View only (analyst decision 2026-11-27): a signed-in account without
// graph:create (the Viewer role) sees Graph, Table and Chart windows but
// changes nothing, takes no data out (export, print, snaps, copy) and keeps
// the windows' settings as they are. Outside a sign-in (isolated component
// tests) windows stay editable.
export const VIEW_ONLY_HINT = 'Your account can view this, not change or export it.';

export function useViewOnly() {
  const auth = useContext(AuthContext);
  return Boolean(auth?.hasPermission) && !auth.hasPermission(SOURCE_PERMISSIONS.GRAPH_CREATE);
}
