import React from 'react';

import { storageFileKey } from '../../../../services/sourceApi.js';
import { sanitizeConnectionValue, sanitizeText } from '../../../../utils/inputSecurity.js';
import {
  DATAFRAME_STATUSES,
  displaySourceMessage,
  formatDomainOption,
  formatStorageSize,
  isSourceBusy,
  isStreamActive,
  SOURCE_STATUSES,
  STALE_DATAFRAME_PATCH,
  STORAGE_KINDS,
  usesClickHouse,
} from '../../lib/sourceModel.js';
import { Field, SourceModeIcon, StatusPill, ToolbarToggle } from '../sourceUi.jsx';
import SearchResultBrowser from '../SearchResultBrowser.jsx';
import SearchResultTable from '../SearchResultTable.jsx';
import { t } from '../../../../shared/i18n/index.js';
import { SOURCE_FLOW } from '../../lib/sourceFrame.js';

// The restyled search row and table, or the list it replaced.
const ResultList = SOURCE_FLOW ? SearchResultTable : SearchResultBrowser;

// A ClickHouse count or date the Service could not give (views,
// Distributed tables answer null): "—".
const tableRows = (value) => (value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? '—' : Number(value).toLocaleString());

// Batch > Storage (HDFS or ClickHouse). Mirrors production's batch input
// "Search" page with the Files radio on: connect the storage, raw-search
// files by keyword/date (paged, 50 at a time), pick files, then Continue runs
// create_DF kind 'hdfs'. ClickHouse (Service 2026-12-04) works the same way
// with tables for files.
export function StorageStep({ state, defaults, windowId, validationMessage, toolPanel, onPatchModeState, onSourceAction, onSearch, onStorageKindChange, onSwitchDomain }) {
  const clickHouse = usesClickHouse(state);
  const clickHouseDefaults = defaults.clickhouse || {};
  const suggestionsId = `source-clickhouse-addresses-${windowId}`;
  const domains = defaults.domains || [];
  const selectedFiles = state.selectedStorageFiles || [];
  const selectedKeys = new Set(selectedFiles.map(storageFileKey));
  const results = state.storageSearchResults || [];
  const searchStatus = state.storageSearchStatus || 'idle';
  const storageUsesDefault = state.storageUseDefault !== false;
  const toolbarCollapsed = Boolean(state.storageToolbarCollapsed);
  const toolbarId = `source-storage-toolbar-${windowId}`;
  // Never show the configured storage address/port behind "Use Default"
  // (older windows may still hold prefilled values). A custom target always
  // shows what the analyst typed, even when it equals the default.
  const visibleStorageAddress = storageUsesDefault && state.storageAddress === defaults.storage.address ? '' : (state.storageAddress || '');
  const visibleStoragePort = storageUsesDefault && state.storagePort === defaults.storage.port ? '' : (state.storagePort || '');
  const storageConnected = state.sourceStatus === SOURCE_STATUSES.CONNECTED;
  const storageBusy = isSourceBusy(state);
  const searching = searchStatus === 'loading';
  const loadingMore = searchStatus === 'loading_more';
  // ClickHouse lists every table for an empty keyword.
  const canSearch = storageConnected && !searching && !loadingMore && (clickHouse || Boolean(String(state.storageSearchQuery || '').trim()));
  // The storage is chosen only while nothing of this window is going.
  const domainDiscarded = !clickHouse && storageUsesDefault;
  const kindLocked = storageBusy || searching || loadingMore || state.dataframeStatus === DATAFRAME_STATUSES.CREATING || isStreamActive(state);
  // Without source:disconnect no Disconnect button is offered while
  // connected (SourceWindowBody): the target and the storage stay as they are,
  // and the greyed controls say so (2026-12-24).
  const cannotDisconnect = storageConnected && !onSourceAction;
  const targetLockedTitle = cannotDisconnect
    ? 'Your account cannot disconnect. Open a new Source window to use another storage target.'
    : 'Disconnect to change the storage target.';
  // Why an HDFS / ClickHouse choice is greyed ('' = it is not).
  const kindLockedReason = (kind) => {
    if (!onStorageKindChange) return 'Your account cannot connect a storage.';
    if (kindLocked) return 'The storage cannot change while this window is connecting, searching, making a dataframe or running.';
    if (cannotDisconnect && kind !== (clickHouse ? STORAGE_KINDS.CLICKHOUSE : STORAGE_KINDS.HDFS)) return 'Your account cannot disconnect, so this window keeps its current storage. Open a new Source window to use another one.';
    return '';
  };

  const words = clickHouse ? 'clickhouse' : 'storage';
  const emptyMessage = !storageConnected
    ? (storageBusy ? displaySourceMessage(state.sourceStatus) : t(`source.search.${words}.connectFirst`))
    : searching
      ? t('source.search.searching')
      : searchStatus === 'idle'
        ? t(`source.search.${words}.idle`)
        : state.storageSearchMessage || t(`source.search.${words}.none`);

  const toggleFile = (file) => {
    const key = storageFileKey(file);
    const next = selectedKeys.has(key)
      ? selectedFiles.filter((item) => storageFileKey(item) !== key)
      : [...selectedFiles, file];
    onPatchModeState({ selectedStorageFiles: next, ...STALE_DATAFRAME_PATCH });
  };

  return (
    <div className={'source_window_step_body source_window_step_body_storage' + (SOURCE_FLOW ? ' source_window_flow_storage' : '')}>
      <section className={'source_window_storage_browser' + (toolbarCollapsed ? ' is-toolbar-collapsed' : '')}>
        <header className="source_window_storage_browser_header">
          <div className="source_window_storage_title">
            <h3>Storage source</h3>
            <StatusPill label="Storage" status={state.sourceStatus} />
          </div>
          <div className="source_window_storage_type_buttons" role="group" aria-label="Storage source type">
            {/* HDFS / ClickHouse: one storage at a time; choosing the other
                closes this one's connection. Without the right to connect,
                the choice is not offered. */}
            <button
              type="button"
              className={clickHouse ? '' : 'is-selected'}
              aria-pressed={!clickHouse}
              disabled={Boolean(kindLockedReason(STORAGE_KINDS.HDFS))}
              title={kindLockedReason(STORAGE_KINDS.HDFS) || undefined}
              onClick={() => onStorageKindChange?.(STORAGE_KINDS.HDFS)}
            >
              <SourceModeIcon type="hadoop" />
              <span>HDFS</span>
            </button>
            <button type="button" disabled aria-pressed="false" title="Apache Hive tables are not available yet">
              <SourceModeIcon type="hive" />
              <span>Apache Hive</span>
            </button>
            {onStorageKindChange || clickHouse ? (
              <button
                type="button"
                className={clickHouse ? 'is-selected' : ''}
                aria-pressed={clickHouse}
                disabled={Boolean(kindLockedReason(STORAGE_KINDS.CLICKHOUSE))}
                title={kindLockedReason(STORAGE_KINDS.CLICKHOUSE) || (storageConnected && !clickHouse ? 'Choosing ClickHouse closes the HDFS connection.' : undefined)}
                onClick={() => onStorageKindChange?.(STORAGE_KINDS.CLICKHOUSE)}
              >
                <SourceModeIcon type="clickhouse" />
                <span>ClickHouse</span>
              </button>
            ) : null}
          </div>
          <ToolbarToggle
            collapsed={toolbarCollapsed}
            controlsId={toolbarId}
            onToggle={() => onPatchModeState({ storageToolbarCollapsed: !toolbarCollapsed })}
          />
        </header>

        <div className="source_window_storage_fields" id={toolbarId} hidden={toolbarCollapsed}>
          {clickHouse ? (
            <>
              {/* No login: the Service reads ClickHouse with its own read-only account. */}
              <Field label="ClickHouse address">
                <input
                  type="text"
                  value={state.clickhouseAddress || ''}
                  list={clickHouseDefaults.addresses?.length ? suggestionsId : undefined}
                  placeholder="ClickHouse host address"
                  disabled={storageBusy || storageConnected}
                  title={storageConnected ? targetLockedTitle : undefined}
                  onChange={(event) => onPatchModeState({ clickhouseAddress: sanitizeConnectionValue(event.target.value) })}
                />
                {clickHouseDefaults.addresses?.length ? (
                  <datalist id={suggestionsId}>
                    {clickHouseDefaults.addresses.map((item) => <option key={item} value={item} />)}
                  </datalist>
                ) : null}
              </Field>
              <Field label="HTTP port">
                <input
                  type="text"
                  value={state.clickhousePort || ''}
                  inputMode="numeric"
                  maxLength={5}
                  placeholder={clickHouseDefaults.port || '8123'}
                  title={`Empty: port ${clickHouseDefaults.port || '8123'}.`}
                  disabled={storageBusy || storageConnected}
                  onChange={(event) => onPatchModeState({ clickhousePort: String(event.target.value || '').replace(/\D/g, '').slice(0, 5) })}
                />
              </Field>
            </>
          ) : null}
{clickHouse ? null : (
          <label className="source_window_storage_default_toggle">
            <input
              type="checkbox"
              checked={storageUsesDefault}
              disabled={storageBusy || storageConnected}
              title={storageConnected ? targetLockedTitle : undefined}
              onChange={(event) => onPatchModeState({
                storageUseDefault: event.target.checked,
                // Drop hidden prefilled defaults so a custom connection only
                // uses what the analyst types.
                ...(state.storageAddress === defaults.storage.address ? { storageAddress: '' } : {}),
                ...(state.storagePort === defaults.storage.port ? { storagePort: '' } : {}),
              })}
            />
            <span>Use Default</span>
          </label>
          )}
          {clickHouse ? null : (
          <>
          <Field label="Storage address" className={storageUsesDefault ? 'is-discarded' : ''}>
            <input
              type="text"
              value={visibleStorageAddress}
              title={storageUsesDefault ? 'Not used: "Use Default" connects to the configured storage address.' : undefined}
              placeholder={storageUsesDefault ? 'Default' : 'HDFS host address'}
              disabled={storageUsesDefault || storageBusy || storageConnected}
              onChange={(event) => onPatchModeState({ storageAddress: sanitizeConnectionValue(event.target.value) })}
            />
          </Field>
          <Field label="RPC/Web port" className={storageUsesDefault ? 'is-discarded' : ''}>
            <input
              type="text"
              value={visibleStoragePort}
              inputMode="numeric"
              maxLength={5}
              title={storageUsesDefault ? 'Not used: "Use Default" takes the port from the session configuration.' : undefined}
              placeholder={storageUsesDefault ? 'Default' : 'Port'}
              disabled={storageUsesDefault || storageBusy || storageConnected}
              // Digits only (1-65535 is checked on Connect).
              onChange={(event) => onPatchModeState({ storagePort: String(event.target.value || '').replace(/\D/g, '').slice(0, 5) })}
            />
          </Field>
          </>
          )}
          {/* The backend only searches the session configuration's storage path,
              which follows the domain; switching the domain changes the path.
              ClickHouse has no path, but the domain's date column keeps its
              tables to the searched days. */}
          <Field label={clickHouse ? 'Domain' : 'Domain / path'} className={domainDiscarded ? 'is-discarded' : ''}>
            <select
              value={defaults.domain}
              title={domainDiscarded
                ? 'Not used: "Use Default" keeps the session domain. Untick it to pick another domain here.'
                : (!clickHouse && defaults.storage.path ? `Searches ${defaults.storage.path}` : undefined)}
              // Without the right to switch the domain: the one in use, not offered.
              disabled={domainDiscarded || storageBusy || storageConnected || domains.length < 2 || !onSwitchDomain}
              onChange={(event) => onSwitchDomain?.(event.target.value)}
            >
              {!domains.some((item) => item.key === defaults.domain) ? (
                <option value={defaults.domain}>{formatDomainOption(defaults.domain, clickHouse ? '' : defaults.storage.path)}</option>
              ) : null}
              {domains.map((item) => (
                <option key={item.key} value={item.key}>{formatDomainOption(item.key, clickHouse ? '' : item.storagePath)}</option>
              ))}
            </select>
          </Field>
          {onSourceAction ? (
            <button
              type="button"
              className="source_window_storage_connect_button"
              disabled={storageBusy || searching || loadingMore || !onSourceAction}
              onClick={onSourceAction}
            >
              {storageConnected ? 'Disconnect' : storageBusy ? displaySourceMessage(state.sourceStatus) : 'Connect'}
            </button>
          ) : null}
        </div>

        <ResultList
          label={t(`source.search.${words}.label`)}
          icon="storage"
          query={state.storageSearchQuery}
          queryLabel={t(`source.search.${words}.queryLabel`)}
          queryPlaceholder={t(storageConnected ? `source.search.${words}.placeholder` : 'source.search.connectToSearch')}
          queryDisabled={!storageConnected}
          canSearch={canSearch}
          disabledReason={storageConnected ? '' : t('source.search.storage.connectFirst')}
          // HDFS needs a keyword; ClickHouse lists every table without one.
          searchBlockedReason={storageConnected && !searching && !loadingMore && !clickHouse && !String(state.storageSearchQuery || '').trim() ? t('source.search.storage.emptyKeyword') : ''}
          onQueryChange={(value) => onPatchModeState({ storageSearchQuery: sanitizeText(value, { maxLength: 500 }) })}
          onSearch={onSearch}
          date={state.storageSearchDate}
          dateLabel={t(`source.search.${words}.dateLabel`)}
          dateTitle={t(`source.search.${words}.dateTitle`)}
          dateDisabled={!storageConnected}
          onDateChange={(value) => onPatchModeState({ storageSearchDate: value })}
          selectedCount={selectedFiles.length}
          selectedKey={clickHouse ? 'source.search.selectedTables' : 'source.search.selectedFiles'}
          onClearSelection={() => onPatchModeState({ selectedStorageFiles: [], ...STALE_DATAFRAME_PATCH })}
          // ClickHouse tables: name, rows (of the searched days), last write, size.
          columns={clickHouse
            ? [t('source.search.clickhouse.colName'), t('source.search.clickhouse.colRows'), t('source.search.clickhouse.colDate'), t('source.search.clickhouse.colSize')]
            : [t('source.search.storage.colName'), t('source.search.storage.colDate'), t('source.search.storage.colSize')]}
          columnClasses={clickHouse ? ['is-name', 'is-number', 'is-date', 'is-number'] : undefined}
          rows={results.map((file, index) => ({
            key: storageFileKey(file) + index,
            file,
            selected: selectedKeys.has(storageFileKey(file)),
            title: file.path || file.name,
            icon: file.type === 'clickhouse' ? 'table' : '',
            cells: file.type === 'clickhouse'
              ? [file.name, tableRows(file.rows), file.date || '—', formatStorageSize(file.size)]
              : [file.name, file.date || '—', formatStorageSize(file.size)],
          }))}
          searching={searching}
          hasMore={state.storageSearchHasMore}
          loadingMore={loadingMore}
          onToggle={(row) => toggleFile(row.file)}
          onLoadMore={() => onSearch({ more: true })}
          emptyMessage={emptyMessage}
          validationMessage={validationMessage}
        />
      </section>
      {toolPanel}
    </div>
  );
}
