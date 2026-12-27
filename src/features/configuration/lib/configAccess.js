// What an account may see and change in the Configuration window (owner's
// decision 2026-11-29). Hidden in layers: the window (launcher and every
// link to it) needs config:read; inside, a tab is shown only when the account
// can read or do something in it; inside a tab, only what it may change is
// offered for change; the footer offers only the actions it may take.
// The Service enforces every one of these permissions itself: this is what
// is shown, not what protects.

export const CONFIG_READ = 'config:read';

// `can`: the signed-in actor's permission check (auth/useCan.js).
export const configurationAccess = (can) => {
  const canRead = can(CONFIG_READ);
  const canManageUsers = can('users:manage');
  // A save without users:manage may change only the five self-service keys
  // (domain, active_domain, the three column lists: R2-18, round 3 §3); every
  // other key, endpoints included, is refused. So config:write alone changes
  // nothing shared, and such an account sees what a reader sees (B-56).
  const canWrite = canRead && can('config:write') && canManageUsers;
  // Analysts switch the domain without config:write (Service R2-18).
  const canSwitchDomain = canWrite || (canRead && can('analysis:run'));
  // One's own search and fetch columns (B-43).
  const canOverrideColumns = canRead && can('columns:override') && can('analysis:run');
  return {
    canRead,
    canWrite,
    canManageUsers,
    canSwitchDomain,
    canOverrideColumns,
    // Classified entities: config:write and users:manage (B-1).
    canEditEntities: canWrite,
    canManageDomains: canRead && canManageUsers,
    canManageProfiles: canRead && can('domains:manage'),
  };
};

const TABS = [
  {
    id: 'system',
    label: 'System',
    description: 'Domain pillar, session timeout policy and service toggles.',
    readerDescription: 'The session’s domain pillar.',
    visible: (access) => access.canRead,
  },
  {
    id: 'connections',
    label: 'Connections',
    description: 'Broker, storage and search endpoints used by Source windows.',
    // Without config:write only one's own columns are there to change.
    readerLabel: 'Your columns',
    readerDescription: 'The search and fetch columns you use in this domain.',
    visible: (access) => access.canWrite || access.canOverrideColumns,
  },
  {
    id: 'tools',
    label: 'Tools',
    description: 'Graph tool (Neo4j) connection defaults.',
    visible: (access) => access.canWrite,
  },
  {
    id: 'rules',
    label: 'Rules',
    description: 'Analysis rules, classified entities, profile mapping and formatting rules.',
    visible: (access) => access.canWrite,
  },
  {
    id: 'domains',
    label: 'Domains',
    description: 'Each domain’s thresholds, sensitivity, score lineage, columns and column mapping.',
    readerDescription: 'Each domain’s thresholds, sensitivity, score lineage, columns and column mapping, to read.',
    // Domains is edited with users:manage (canManageDomains), not
    // config:write: such an account is no reader here.
    isReader: (access) => !access.canManageDomains,
    visible: (access) => access.canRead,
  },
  {
    id: 'profiles',
    label: 'Domain profiles',
    description: 'Create domains and change what each one is: rule set, graph shape, storage.',
    visible: (access) => access.canManageProfiles,
  },
  {
    id: 'activity',
    label: 'Activity log',
    description: 'Session cleanup and cleanup audit trail.',
    visible: (access) => access.canRead && access.canManageUsers,
  },
];

export const CONFIGURATION_TAB_IDS = TABS.map((tab) => tab.id);

// The tabs this account sees, in order, with the label and description that
// fit what it may do there.
export const visibleConfigurationTabs = (access) => TABS
  .filter((tab) => tab.visible(access))
  .map((tab) => {
    const reader = tab.isReader ? tab.isReader(access) : !access.canWrite;
    return {
      id: tab.id,
      label: (reader && tab.readerLabel) || tab.label,
      description: (reader && tab.readerDescription) || tab.description,
    };
  });
