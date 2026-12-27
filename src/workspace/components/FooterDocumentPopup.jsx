import React, { Suspense, lazy } from 'react';

import { SettingsPopup } from '../../features/settings/components/SettingsPage.jsx';
import StrokeIcon from '../../shared/icons/StrokeIcon.jsx';
import { FOOTER_DOCUMENTS, FOOTER_ICONS } from '../lib/footerDocuments.js';

// Help carries the whole manual: loaded when Help is first opened, not with
// the app (quality audit F-018, 2026-12-03).
const HelpPopup = lazy(() => import('./HelpPopup.jsx'));

// A footer link's document (Privacy Policy, …) in the popup the windows use,
// over the central panel (owner, 2026-12-01). Esc, × or the backdrop close it.
// helpTopic: the Help chapter to open at (the co-analyst's Open in Help).
// helpOverWindows: Help asked for from a window, shown over the windows.
// Help's popup opens at once, with the loading screen, while the manual is
// fetched the first time (owner, 2026-12-27: the wait looked like nothing
// happened). The same popup, host and size as Help itself.
function HelpLoading({ overWindows, onClose }) {
  return (
    <SettingsPopup
      wide
      title="Help"
      subtitle="Using Linkx"
      icon={<StrokeIcon d={FOOTER_ICONS.help} />}
      hint="The same text as the Linkx user manual."
      hostSelector={overWindows ? '.workspace_canvas' : '.workspace_home'}
      backdropClassName={overWindows ? 'footer_document_backdrop is-over-windows' : 'footer_document_backdrop'}
      onClose={onClose}
      footer={<button type="button" className="graph_customize_button" onClick={onClose}>Close</button>}
    >
      <div className="help_popup">
        <div className="linkx_window_loader" role="status" aria-live="polite" aria-busy="true" style={{ gridColumn: '1 / -1' }}>
          <span className="linkx_window_loader_word" aria-hidden="true">Linkx</span>
          <span className="linkx_window_loader_track" aria-hidden="true" />
          <p className="linkx_window_loader_label">Loading the manual…</p>
        </div>
      </div>
    </SettingsPopup>
  );
}

export default function FooterDocumentPopup({ id, helpTopic = '', helpSection = '', helpOverWindows = false, release, onClose }) {
  // Help is the manual's chapters, with topics and a search (HelpPopup).
  if (id === 'help') return <Suspense fallback={<HelpLoading overWindows={helpOverWindows} onClose={onClose} />}><HelpPopup key={`${helpTopic}|${helpSection}|${helpOverWindows}`} startId={helpTopic} startSection={helpSection} overWindows={helpOverWindows} onClose={onClose} /></Suspense>;
  const document = id === 'release' ? release : FOOTER_DOCUMENTS[id];
  if (!document) return null;
  return (
    <SettingsPopup
      wide
      title={document.title}
      subtitle={document.subtitle}
      icon={id === 'release' ? <StrokeIcon d="M8 3H5v18h14V8l-5-5H8Zm6 0v5h5M8 12h8m-8 4h8" /> : FOOTER_ICONS[id] ? <StrokeIcon d={FOOTER_ICONS[id]} /> : null}
      hint={document.updated ? `Last updated ${document.updated}` : undefined}
      hostSelector={id === 'release' ? '.workspace_canvas' : '.workspace_home'}
      backdropClassName={id === 'release' ? 'footer_document_backdrop is-release' : 'footer_document_backdrop'}
      onClose={onClose}
      footer={<button type="button" className="graph_customize_button is-primary" onClick={onClose}>Close</button>}
    >
      <article className="footer_document" aria-label={document.title}>
        {document.draft ? <p className="footer_document_draft" role="note">{document.draft}</p> : null}
        {document.sections.map((section) => (
          <section key={section.heading} className={'footer_document_section' + (section.toConfirm ? ' is-to-confirm' : '')}>
            <h4>
              {section.heading}
              {section.toConfirm ? <span className="footer_document_tag">To be completed</span> : null}
            </h4>
            {(section.paragraphs || []).map((text) => <p key={text}>{text}</p>)}
            {section.items ? <ul>{section.items.map((text) => <li key={text}>{text}</li>)}</ul> : null}
          </section>
        ))}
      </article>
    </SettingsPopup>
  );
}
