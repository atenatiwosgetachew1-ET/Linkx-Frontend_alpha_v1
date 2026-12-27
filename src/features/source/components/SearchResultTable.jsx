import React from 'react';

import { SourceModeIcon } from './sourceUi.jsx';
import WindowLoadScreen from '../../../shared/components/WindowLoadScreen.jsx';
import { t, tn } from '../../../shared/i18n/index.js';

// The Storage and Elasticsearch pages' search row and results while the Source window's flow
// pages are on (sourceFrame.js). Same props as SearchResultBrowser, drawn as
// a tight search row over a table like Configuration ▸ Rules ▸ Column
// mapping. The selection sits beside the date; Load more is under the table.
//
// `dateRange` ({ from, to, onFromChange, onToChange, fromLabel, toLabel,
// disabled }) replaces the single date with a start / end range.
// rows: [{ key, selected, title, icon?, cells: [primary, second, third, …] }]
// columnClasses: one class per column (default name, date, number); a row's
// `icon` is drawn before its name (ClickHouse tables, 2026-12-04).
// searchBlockedReason: the search button's title while it is greyed (2026-12-24).
// disabledReason: why the search box, its dates and its button are greyed
// while nothing can be searched (not connected).
const DEFAULT_COLUMN_CLASSES = ['is-name', 'is-date', 'is-number'];

export default function SearchResultTable({
  label,
  dateRange,
  query,
  queryLabel,
  queryPlaceholder,
  queryDisabled,
  canSearch,
  searchBlockedReason = '',
  disabledReason = '',
  onQueryChange,
  onSearch,
  date,
  dateLabel,
  dateTitle,
  dateDisabled,
  onDateChange,
  selectedCount,
  selectedKey,
  onClearSelection,
  columns,
  columnClasses = DEFAULT_COLUMN_CLASSES,
  rows,
  searching,
  hasMore,
  loadingMore,
  onToggle,
  onLoadMore,
  emptyMessage,
  validationMessage,
}) {
  const submit = () => { if (canSearch) onSearch(); };
  const listed = rows.length > 0 && !searching;
  return (
    <div className="source_window_flow_results" role="group" aria-label={label} aria-busy={searching || loadingMore}>
      <div className="source_window_flow_search">
        <div className="source_window_flow_search_box">
          <input
            type="text"
            aria-label={queryLabel}
            value={query || ''}
            placeholder={queryPlaceholder}
            title={queryDisabled && disabledReason ? disabledReason : undefined}
            disabled={queryDisabled}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                submit();
              }
            }}
          />
          <button type="button" aria-label={t('source.search.run')} title={!canSearch ? (searchBlockedReason || disabledReason || t('source.search.run')) : t('source.search.run')} disabled={!canSearch} onClick={submit}>
            <SourceModeIcon type="search" />
          </button>
        </div>
        {dateRange ? (
          <div className="source_window_flow_search_range" role="group" aria-label={dateRange.groupLabel || t('source.search.dateRange')}>
            <input
              type="date"
              className="source_window_flow_search_date"
              aria-label={dateRange.fromLabel || t('source.search.startDate')}
              title={dateRange.disabled && disabledReason ? disabledReason : (dateRange.fromLabel || t('source.search.startDate'))}
              value={dateRange.from || ''}
              max={dateRange.to || undefined}
              disabled={dateRange.disabled}
              onChange={(event) => dateRange.onFromChange(event.target.value)}
            />
            <b aria-hidden="true">→</b>
            <input
              type="date"
              className="source_window_flow_search_date"
              aria-label={dateRange.toLabel || t('source.search.endDate')}
              title={dateRange.disabled && disabledReason ? disabledReason : (dateRange.toLabel || t('source.search.endDate'))}
              value={dateRange.to || ''}
              min={dateRange.from || undefined}
              disabled={dateRange.disabled}
              onChange={(event) => dateRange.onToChange(event.target.value)}
            />
          </div>
        ) : (
          <input
            type="date"
            className="source_window_flow_search_date"
            aria-label={dateLabel}
            title={dateDisabled && disabledReason ? disabledReason : dateTitle}
            value={date || ''}
            disabled={dateDisabled}
            onChange={(event) => onDateChange(event.target.value)}
          />
        )}
        {/* Quiet while nothing is picked; then a tinted pill with its ×. */}
        <span className={'source_window_flow_table_picked' + (selectedCount > 0 ? ' is-on' : '')}>
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><polyline points="5 12.5 10 17 19 7" /></svg>
          <span className="source_window_flow_table_count" role="status">{tn(selectedKey, selectedCount)}</span>
          <button
            type="button"
            className="source_window_flow_table_clear"
            aria-label={t('source.search.discardSelection')}
            title={selectedCount === 0 ? t('source.search.nothingSelected') : t('source.search.discardSelection')}
            disabled={selectedCount === 0}
            onClick={onClearSelection}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 7l10 10M17 7L7 17" /></svg>
          </button>
        </span>
      </div>

      <div className="source_window_flow_table_box">
        <div className="source_window_flow_table_scroll">
          <table className="source_window_flow_table" aria-label={label}>
            <thead>
              <tr>
                <th className="is-check" aria-label={t('source.search.selected')} />
                <th className="is-index">#</th>
                {columns.map((column, index) => <th key={column} className={columnClasses[index]}>{column}</th>)}
              </tr>
            </thead>
            {listed ? (
              <tbody>
                {rows.map((row, index) => (
                  // The whole row picks it; the checkbox is for the keyboard.
                  <tr key={row.key} className={row.selected ? 'is-selected' : undefined} title={row.title} onClick={() => onToggle(row)}>
                    <td className="is-check">
                      <input
                        type="checkbox"
                        aria-label={row.cells[0]}
                        checked={row.selected}
                        onClick={(event) => event.stopPropagation()}
                        onChange={() => onToggle(row)}
                      />
                    </td>
                    <td className="is-index">{index + 1}</td>
                    {row.cells.map((cell, cellIndex) => (
                      <td key={cellIndex} className={columnClasses[cellIndex]}>
                        {cellIndex === 0 && row.icon ? <span className="source_window_flow_table_icon"><SourceModeIcon type={row.icon} /></span> : null}
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            ) : null}
          </table>
          {listed ? null : searching
            ? <WindowLoadScreen className="is-block" label={emptyMessage} />
            : <p className="source_window_flow_table_empty" role="status" aria-live="polite">{emptyMessage}</p>}
        </div>

        {listed && hasMore ? (
          <div className="source_window_flow_table_foot">
            <button type="button" className="source_window_flow_table_more" disabled={loadingMore} onClick={onLoadMore}>
              {loadingMore ? t('source.search.loadingMore') : t('source.search.loadMore')}
            </button>
          </div>
        ) : null}
      </div>
      {validationMessage ? <p className="source_window_validation" role="alert">{validationMessage}</p> : null}
    </div>
  );
}
