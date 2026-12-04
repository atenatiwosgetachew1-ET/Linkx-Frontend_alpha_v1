// What a quick analysis would use, from the session configuration (the
// defaults the Source window uses, features/source/lib/sourceConfig.js).
// Read only: it says what is saved, not whether a server can be reached.
// Passwords are never shown.

import { formatDomainPillarLabel } from '../../features/configuration/lib/configModel.js';

const NOT_SET = 'Not set';

// input: 'upload', a protocol card's id, or null (none chosen yet).
export const quickReview = ({ defaults, input = null }) => {
  const { domain = '', broker = {}, tool = {}, dataframe = {}, storage = {} } = defaults || {};
  // The rule a quick run uses: the active one.
  const rule = dataframe.activeRule || '';
  const inputs = {
    upload: ['Input', 'File'],
    kafka: ['Kafka broker', [broker.address, broker.topic].filter(Boolean).join(' · ') || NOT_SET],
    batch_kafka: ['Kafka broker', [broker.address, broker.topic].filter(Boolean).join(' · ') || NOT_SET],
    rest_api: ['REST API', broker.apiAddress || NOT_SET],
    batch_storage: ['Storage', storage.path ? `Path ${storage.path}` : storage.address ? 'Configured' : NOT_SET],
  };
  const [label, value] = inputs[input] || ['Input', 'Not chosen'];
  // id: which setting (its icon); missing: not set in the configuration.
  const items = [
    { id: input === 'upload' ? 'file' : 'input', label, value },
    { id: 'domain', label: 'Domain', value: domain ? formatDomainPillarLabel(domain) : NOT_SET },
    { id: 'rule', label: 'Active rule', value: rule || NOT_SET },
    { id: 'tool', label: 'Graph tool', value: tool.url ? [tool.name, tool.database].filter(Boolean).join(' · ') || 'Saved' : NOT_SET },
  ];
  return items.map((item) => ({ ...item, missing: item.value === NOT_SET || item.value === 'Not chosen' }));
};
