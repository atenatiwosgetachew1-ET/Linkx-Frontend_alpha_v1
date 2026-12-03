import React from 'react';

import { createLogger } from '../logger.js';

const log = createLogger('ui');

// Catches an error thrown while a part of the screen is drawn (an answer in a
// shape nobody expected, a window's code that failed to load after an update)
// and shows `fallback` in its place, so the rest of the app keeps working.
// Without one, a single such error empties the whole page (quality audit
// F-005, 2026-12-03).
//
// Only the error's name goes to the log: its message can quote the value that
// broke the drawing, and that value may come from a record.
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    log.error(`${this.props.scope || 'screen'} failed to draw`, { name: error?.name || 'Error' });
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// One window's body failed: the window says so, and the others go on.
export function WindowFailedScreen() {
  return (
    <div className="workspace_window_body">
      <div className="linkx_window_loader" role="alert">
        <span className="linkx_window_loader_word" aria-hidden="true">Linkx</span>
        <p className="linkx_window_loader_label"><strong>This window ran into a problem.</strong></p>
        <p className="linkx_window_loader_label">Close it and open it again. Your other windows are not affected.</p>
      </div>
    </div>
  );
}

// The app itself failed. The sign-in is kept by the browser, so a reload
// brings the workspace back without signing in again.
export function AppFailedScreen() {
  return (
    <main className="linkx_login_shell">
      <div className="linkx_login_content">
        <section className="linkx_login_panel" role="alert" aria-label="Linkx ran into a problem">
          <div className="linkx_login_brand">
            <div className="linkx_login_brand_mark"><span>Linkx</span></div>
            <small>Linkx ran into a problem.</small>
          </div>
          <p className="linkx_login_note">Reload the page to go on. You stay signed in.</p>
          <button type="button" className="linkx_login_secondary" onClick={() => window.location.reload()}>Reload</button>
        </section>
      </div>
    </main>
  );
}
