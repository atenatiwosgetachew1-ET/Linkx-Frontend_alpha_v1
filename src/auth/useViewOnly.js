import { useContext } from 'react';

import { AuthContext } from './authContext.js';
import { SOURCE_PERMISSIONS } from './permissions.js';

// View only (analyst decision 2026-11-27): a signed-in account without
// graph:create (the Viewer role) sees Graph, Table and Chart windows but
// changes no graph and takes no data out (export, print, snaps, copy). How a
// window shows what it reads stays the viewer's to set: the Table window's
// tab, scope, columns, sort, filter and Follow selection are changed and kept
// with the window as for any account. Outside a sign-in (isolated component
// tests) windows stay editable.
export const VIEW_ONLY_HINT = 'Your account can view this, not change or export it.';

export function useViewOnly() {
  const auth = useContext(AuthContext);
  return Boolean(auth?.hasPermission) && !auth.hasPermission(SOURCE_PERMISSIONS.GRAPH_CREATE);
}
