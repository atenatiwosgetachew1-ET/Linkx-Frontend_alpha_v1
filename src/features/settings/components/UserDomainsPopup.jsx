import React, { useEffect, useState } from 'react';

import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { getUserAdminErrorMessage } from '../../../services/apiErrors.js';
import { DEFAULT_REGISTERED_DOMAINS, formatDomainPillarLabel } from '../../configuration/lib/configModel.js';
import { loadDomainRegistry, useDomainRegistry } from '../../../shared/domains/domainRegistry.js';
import { readUserDomains } from '../lib/userDomains.js';
import { readFailureText } from '../lib/userRules.js';
import { SettingsPopup } from './SettingsPage.jsx';

const path = (user) => `/auth/admin/users/${encodeURIComponent(user.id)}/domains`;
// Which domains an account may work in (C10). null = all, new ones too; an
// empty list is refused by the Service (deactivate the account instead).
export default function UserDomainsPopup({ apiFetch, user, onClose, onSaved }) {
  const [status, setStatus] = useState('loading'); // loading | ready | error | saving
  const [error, setError] = useState('');
  const [info, setInfo] = useState(null);
  const [all, setAll] = useState(true);
  const [picked, setPicked] = useState([]);
  // Retry after a failed read reads again (2026-12-25).
  const [attempt, setAttempt] = useState(0);
  // Every domain the Service has (GET /domains), the ones created by a
  // superuser too; the built-in list only while the Service offers none.
  const registry = useDomainRegistry();
  useEffect(() => { if (registry.status === 'idle') loadDomainRegistry(apiFetch); }, [apiFetch, registry.status]);

  useEffect(() => {
    let current = true;
    setStatus('loading');
    setError('');
    Promise.resolve(apiFetch(path(user), { method: 'GET', suppressForbiddenHandler: true })).then((data) => {
      if (!current) return;
      const read = readUserDomains(data);
      if (!read) {
        setError('The Service’s answer could not be read.');
        setStatus('error');
        return;
      }
      setInfo(read);
      setAll(read.domains === null);
      setPicked(read.domains || []);
      setStatus('ready');
    }).catch((failure) => {
      if (!current) return;
      // The app's refusal wording, never the raw error.
      setError(readFailureText(failure, 'The domains could not be read.'));
      setStatus('error');
    });
    return () => { current = false; };
  }, [apiFetch, user, attempt]);

  const roles = user.roles || [];
  // Admins are never restricted (C10, 7).
  const exempt = info?.unrestricted && roles.some((role) => ['admin', 'superuser'].includes(role));
  // A domain the account has and the list does not know stays in it.
  const known = registry.status === 'ready' && registry.domains.length ? registry.domains.map((domain) => domain.id) : DEFAULT_REGISTERED_DOMAINS;
  const domains = [...new Set([...known, ...(info?.domains || [])])];
  const inactive = new Set(registry.status === 'ready' ? registry.domains.filter((domain) => domain.active === false).map((domain) => domain.id) : []);
  const next = all ? null : domains.filter((domain) => picked.includes(domain));
  const before = info ? (info.domains === null ? null : domains.filter((domain) => info.domains.includes(domain))) : null;
  const changed = JSON.stringify(next) !== JSON.stringify(before);
  const empty = Array.isArray(next) && !next.length;
  const busy = status === 'saving';
  // Why Save domains is greyed, when it is (2026-12-25).
  const saveLock = status === 'loading' ? 'The domains are still being read.'
    : status === 'error' ? 'The domains could not be read.'
      : exempt ? 'Administrators always have every domain.'
        : empty ? 'Choose at least one domain.'
          : !changed ? 'Nothing changed.' : '';

  const save = async () => {
    setStatus('saving');
    setError('');
    try {
      const data = await apiFetch(path(user), { method: 'PUT', body: { domains: next } });
      const read = readUserDomains(data);
      onSaved(user, read ? read.domains : next);
    } catch (failure) {
      setError(getUserAdminErrorMessage(failure, 'The domains could not be saved.'));
      setStatus('ready');
    }
  };

  return (
    <SettingsPopup
      narrow
      title="Domain access"
      subtitle={user.username}
      hint={busy ? 'Saving…' : 'Applies from the account’s next request. Runs that go on are not stopped.'}
      busy={busy}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="graph_customize_button" disabled={busy} onClick={onClose}>Cancel</button>
          <button type="button" className="graph_customize_button is-primary" disabled={status !== 'ready' || exempt || !changed || empty} title={busy ? undefined : saveLock || undefined} onClick={save}>{busy ? 'Saving…' : 'Save domains'}</button>
        </>
      )}
    >
      <div className="users_make users_domains_popup">
        {error ? (
          <div className="settings_error users_popup_error" role="alert">
            {error}
            {status === 'error' ? <>{' '}<button type="button" className="settings_link_button" onClick={() => setAttempt((count) => count + 1)}>Retry</button></> : null}
          </div>
        ) : null}
        {status === 'loading' ? <WindowLoadScreen className="is-block" label="Loading the domains…" /> : null}
        {info ? (
          <>
            {exempt ? <p className="users_domains_note">Administrators always have every domain.</p> : null}
            {info.enforced ? null : <p className="users_domains_note">The Service does not enforce domain access at the moment.</p>}
            {/* Organised 2026-11-30: the whole-access switch first, on its
                own row; then every domain as a row, its name left and its
                switch right, all off while All covers them. */}
            <label className={'users_domains_row is-all' + (all ? ' is-on' : '')}>
              <span className="users_domains_text">
                <strong>All domains</strong>
                <small>Every domain, and the ones added later.</small>
              </span>
              <span className="settings_switch">
                <input type="checkbox" role="switch" aria-label="All domains, new ones too" checked={all} disabled={busy || exempt} onChange={(event) => setAll(event.target.checked)} />
              </span>
            </label>
            <div className="users_domains_head">
              <strong>Domains</strong>
              <small>{all ? 'Covered by All domains' : `${next.length} of ${domains.length} chosen`}</small>
            </div>
            <div className={'users_domains' + (all ? ' is-covered' : '')} role="group" aria-label="Domains">
              {domains.map((domain) => {
                const on = all || picked.includes(domain);
                return (
                  <label key={domain} className={'users_domains_row' + (on ? ' is-on' : '')}>
                    <span className="users_domains_text">
                      <strong>{formatDomainPillarLabel(domain)}</strong>
                      {inactive.has(domain) ? <small>Inactive: takes no new work</small> : null}
                    </span>
                    <span className="settings_switch">
                      <input
                        type="checkbox"
                        aria-label={formatDomainPillarLabel(domain)}
                        checked={on}
                        disabled={busy || exempt || all}
                        onChange={(event) => setPicked((list) => (event.target.checked ? [...list, domain] : list.filter((item) => item !== domain)))}
                      />
                    </span>
                  </label>
                );
              })}
            </div>
            {empty ? <p className="users_domains_note is-alert" role="alert">Choose at least one domain. To block the account, deactivate it.</p> : null}
            <p className="graph_customize_hint users_domains_hint">It limits sessions and runs. Tasks, reports, evidence and alerts of other domains stay visible.</p>
          </>
        ) : null}
      </div>
    </SettingsPopup>
  );
}
