// @vitest-environment jsdom
// Every greyed control of the Source window says why (2026-12-24, coverage
// sheet manual/coverage/source.md, "Disabled controls with no reason").
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom/vitest';

import DataframeFilterDialog from './DataframeFilterDialog.jsx';
import DataframeMappingDialog from './DataframeMappingDialog.jsx';
import { SourceSteps } from './SourceSteps.jsx';
import { SessionBadge } from './sourceUi.jsx';
import { BrokerFlowStep } from './steps/BrokerFlowStep.jsx';
import { ElasticSearchStep } from './steps/ElasticSearchStep.jsx';
import { StorageStep } from './steps/StorageStep.jsx';
import { ToolConnectionPanel } from './steps/ToolConnectionPanel.jsx';
import { connectionById } from '../lib/sourceConnections.js';
import { resolveSourceDefaults } from '../lib/sourceConfig.js';
import { BATCH_STORAGE_TIMELINE_STEPS, defaultSourceState, SOURCE_STATUSES, STORAGE_KINDS, STREAM_STATUSES } from '../lib/sourceModel.js';

afterEach(cleanup);

const defaults = resolveSourceDefaults({ active_domain: 'bank', domain: 'bank' });
const batch = (fields = {}) => ({ ...defaultSourceState.batch, ...fields });

describe('Filter and Map columns dialogs', () => {
  it('Add condition at the 20-condition limit, and Count rows with nothing filtered', async () => {
    const conditions = Array.from({ length: 20 }, () => ({ column: 'A', operator: 'equals', value: 'x', value2: '' }));
    render(<DataframeFilterDialog columns={['A', 'B']} totalRows={10} used={[]} initial={{ dropColumns: [], rows: { match: 'all', action: 'remove', conditions }, trimWhitespace: false, dropEmptyIn: [], dropDuplicates: false }} onPreview={vi.fn()} onApply={vi.fn()} onCancel={vi.fn()} />);
    const dialog = screen.getByRole('dialog', { name: 'Filter dataframe' });
    await userEvent.click(within(dialog).getByRole('tab', { name: /Rows/ }));
    const add = within(dialog).getByRole('button', { name: 'Add condition' });
    expect(add).toBeDisabled();
    expect(add).toHaveAttribute('title', 'A filter takes up to 20 conditions.');
    cleanup();
    render(<DataframeFilterDialog columns={['A', 'B']} totalRows={10} used={[]} onPreview={vi.fn()} onApply={vi.fn()} onCancel={vi.fn()} />);
    const count = screen.getByRole('button', { name: 'Count rows' });
    expect(count).toBeDisabled();
    expect(count).toHaveAttribute('title', 'Nothing is filtered yet, so there is nothing to count.');
  });

  it('Make it again when nothing changed', () => {
    render(<DataframeMappingDialog info={{ missingFields: ['ACCOUNTNO'], sourceColumns: ['PAYER'], ownMapping: {} }} required={[]} onApply={vi.fn()} onCancel={vi.fn()} />);
    const again = screen.getByRole('button', { name: 'Make it again' });
    expect(again).toBeDisabled();
    expect(again).toHaveAttribute('title', 'Nothing has changed since the dataframe was made.');
  });
});

describe('the window frame', () => {
  it('Copy window ID while the session is Pending', () => {
    render(<SessionBadge sessionId="" onCopySession={vi.fn()} />);
    const copy = screen.getByRole('button', { name: 'Copy window ID' });
    expect(copy).toBeDisabled();
    expect(copy).toHaveAttribute('data-tooltip', 'No window ID yet: the Service is still opening this window\'s session.');
  });

  it('locked steps in the steps panel', () => {
    const draw = (accessibleSteps, activeStep = 'upload') => render(<SourceSteps activeStep={activeStep} steps={BATCH_STORAGE_TIMELINE_STEPS} accessibleSteps={accessibleSteps} connection={connectionById('storage')} domainLabel="Bank · Batch" onStepChange={vi.fn()} />);
    draw(new Set(['upload']));
    expect(screen.getByRole('button', { name: /^Dataframe/ })).toHaveAttribute('title', 'Make the dataframe first: press Continue on the first step.');
    cleanup();
    draw(new Set(['upload', 'dataframe']), 'dataframe');
    expect(screen.getByRole('button', { name: /^Stream/ })).toHaveAttribute('title', 'Choose what the run does on the Dataframe step first.');
    cleanup();
    draw(new Set(['stream']), 'stream');
    expect(screen.getByRole('button', { name: /^Storage/ })).toHaveAttribute('title', 'Not available while the run is going.');
    expect(screen.getByRole('button', { name: /^Stream/ })).not.toHaveAttribute('title');
  });

  it('the Tool list, always greyed', () => {
    render(<ToolConnectionPanel state={batch({ sourceStatus: SOURCE_STATUSES.CONNECTED })} windowId="w" mode="batch" onPatchModeState={vi.fn()} onToolAction={vi.fn()} />);
    expect(screen.getByLabelText('Tool')).toHaveAttribute('title', 'The graph tool comes from the session configuration and cannot be changed here.');
  });
});

describe('the Storage page', () => {
  const connected = (fields = {}) => batch({ selectedConnectionType: 'storage', sourceAddressType: 'storage', sourceStatus: SOURCE_STATUSES.CONNECTED, ...fields });

  it('an account without source:disconnect: no Disconnect, the other storage greyed, and the locked target says a new window is needed', () => {
    render(<StorageStep state={connected()} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={null} onSearch={vi.fn()} onStorageKindChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Disconnect' })).not.toBeInTheDocument();
    const clickHouse = screen.getByRole('button', { name: /ClickHouse/ });
    expect(clickHouse).toBeDisabled();
    expect(clickHouse).toHaveAttribute('title', 'Your account cannot disconnect, so this window keeps its current storage. Open a new Source window to use another one.');
    expect(screen.getByLabelText('Use Default')).toHaveAttribute('title', 'Your account cannot disconnect. Open a new Source window to use another storage target.');
  });

  it('with source:disconnect the locked target still says to disconnect; a busy window greys both storages with the reason', () => {
    render(<StorageStep state={connected({ storageSearchStatus: 'loading' })} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} onSearch={vi.fn()} onStorageKindChange={vi.fn()} />);
    expect(screen.getByLabelText('Use Default')).toHaveAttribute('title', 'Disconnect to change the storage target.');
    ['HDFS', 'ClickHouse'].forEach((name) => {
      const button = screen.getByRole('button', { name: new RegExp(name) });
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('title', 'The storage cannot change while this window is connecting, searching, making a dataframe or running.');
    });
  });

  it('the search button before a keyword is typed (HDFS), but not for ClickHouse', () => {
    render(<StorageStep state={connected()} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} onSearch={vi.fn()} onStorageKindChange={vi.fn()} />);
    const search = screen.getByRole('button', { name: 'Search' });
    expect(search).toBeDisabled();
    expect(search).toHaveAttribute('title', 'Type a keyword to search the storage files.');
    cleanup();
    render(<StorageStep state={connected({ storageKind: STORAGE_KINDS.CLICKHOUSE })} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} onSearch={vi.fn()} onStorageKindChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Search' })).toBeEnabled();
  });
});

describe('the broker and Elasticsearch pages', () => {
  it('Apache Kafka / REST API while connected, with and without source:disconnect', () => {
    const state = batch({ selectedConnectionType: 'broker', sourceAddressType: 'broker', sourceStatus: SOURCE_STATUSES.CONNECTED });
    render(<BrokerFlowStep state={state} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} />);
    expect(screen.getByRole('button', { name: /REST API/ })).toHaveAttribute('title', 'Disconnect to change the broker type.');
    cleanup();
    render(<BrokerFlowStep state={state} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={null} />);
    expect(screen.getByRole('button', { name: /REST API/ })).toHaveAttribute('title', 'Your account cannot disconnect. Open a new Source window to use another broker type.');
    cleanup();
    render(<BrokerFlowStep state={{ ...state, streamStatus: STREAM_STATUSES.RUNNING }} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} />);
    expect(screen.getByRole('button', { name: /Apache Kafka/ })).toHaveAttribute('title', 'The broker type cannot change while a run is going.');
  });

  it('the Hybrid header item is a label, not a button; the column list without configured columns says why', () => {
    const state = batch({ selectedConnectionType: 'search', sourceAddressType: 'storage', searchMode: 'strict' });
    render(<ElasticSearchStep state={state} defaults={defaults} windowId="w" onPatchModeState={vi.fn()} onSourceAction={vi.fn()} onSearch={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Hybrid/ })).not.toBeInTheDocument();
    expect(screen.getByText('Hybrid (Elasticsearch + Apache Hive)')).toBeInTheDocument();
    const column = screen.getByLabelText('Strict column');
    expect(column).toBeDisabled();
    expect(column).toHaveAttribute('title', 'No strict search columns are configured for the Bank domain (Configuration → Connections → Search).');
  });
});
