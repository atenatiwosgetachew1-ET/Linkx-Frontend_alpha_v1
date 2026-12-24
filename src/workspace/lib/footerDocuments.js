// The documents behind the central panel's footer links (owner, 2026-12-01),
// opened in a popup. Each says only what Linkx and the Service really do
// (checked against the code and the Service's answers); what only the
// organisation can say (who it is, its contact, its legal basis) is marked
// `toConfirm` and shown as such until it is filled in.

export const FOOTER_DOCUMENTS = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How Linkx handles your information',
    updated: '1 December 2026',
    draft: 'Draft for review: your organisation’s compliance or legal team confirms it before it is final.',
    sections: [
      {
        heading: 'Who is responsible',
        toConfirm: true,
        paragraphs: [
          'Linkx is operated by your organisation for its authorised staff. The organisation decides why and how the information below is used, and answers for it.',
          'Organisation name, address and data protection contact: to be completed by the organisation.',
        ],
      },
      {
        heading: 'What Linkx is for',
        paragraphs: [
          'Linkx analyses financial and communication records for anti–money laundering and related investigations: it connects to the sources your organisation configures, builds link analyses, and keeps the evidence and reports made from them.',
        ],
      },
      {
        heading: 'Information about you',
        items: [
          'Your account: username, display name, access level (role), the privileges it gives or that were added or taken away by hand, and the domains you may work in.',
          'Your sign-ins and sessions: when you sign in, lock and sign out. A sign-in lasts at most 12 hours; an unused session ends after 6 hours.',
          'Records of changes made to your account and its privileges: who changed what, when and why. These records are kept permanently, for audit.',
          'Your work: the analyses you run (tasks), the evidence and reports you save, and your analyst note.',
        ],
      },
      {
        heading: 'Information you analyse',
        paragraphs: [
          'The records you analyse come from the sources your organisation has configured (files, storage, streams). They may name people and accounts. Linkx reads them to build each analysis; who may read them is set by access level and domain.',
          'A finished analysis keeps its graph for 24 hours unless it is saved as evidence. Saved evidence and reports are kept as your organisation decides.',
        ],
      },
      {
        heading: 'What stays in your browser',
        items: [
          'Your preferences: theme, layout choices, Help’s pinned topics, and your own inactivity times.',
          'Your last workspace (which windows, where, and their plain settings) for up to 7 days, so it can be offered back after a reload. Never passwords, files, searches, filters or graph contents. Turn it off in Settings ▸ Preferences ▸ Remember window layout.',
          'An identifier of this browser, so a reload continues the same session instead of starting a new one.',
        ],
      },
      {
        heading: 'What the Service keeps for you',
        items: [
          'Your analyst note: private to you, kept for 30 days.',
          'The graph tool login you use, by account and address, so you need not type it again. Only administrators can change saved passwords.',
          'Your Source windows and their work while your session lasts, so a reload brings them back.',
        ],
      },
      {
        heading: 'Who can see it',
        paragraphs: [
          'What a person can see and do in Linkx follows their access level, their privileges and their domains. Administrators manage accounts and the shared configuration; their changes to privileges are recorded with a reason.',
        ],
      },
      {
        heading: 'Keeping it safe',
        items: [
          'An idle workspace warns, then locks, then signs you out, within limits your organisation sets.',
          'Each request is checked against your account’s current privileges.',
          'Locking hides the workspace; unlocking needs a deliberate slide.',
        ],
      },
      {
        heading: 'Your choices',
        items: [
          'Sign out to end your session; your Source windows are closed with it.',
          'Turn off Remember window layout to keep nothing of your workspace in this browser.',
          'Ask your administrator about your account, its privileges, or the records kept about it.',
        ],
      },
      {
        heading: 'Legal basis and your rights',
        toConfirm: true,
        paragraphs: [
          'The legal basis for this processing, how long each kind of record is kept beyond what is stated here, and how to exercise your rights: to be completed by the organisation.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'The rules for using Linkx',
    updated: '1 December 2026',
    draft: 'Draft for review: your organisation’s compliance or legal team confirms it before it is final.',
    sections: [
      {
        heading: 'About these terms',
        toConfirm: true,
        paragraphs: [
          'These terms apply to everyone who signs in to Linkx. They come on top of your organisation’s own policies on information security, confidentiality and conduct, which prevail where they differ.',
          'Name of the organisation that provides Linkx and the policies these terms refer to: to be completed by the organisation.',
        ],
      },
      {
        heading: 'Who may use Linkx',
        items: [
          'Only people given an account by an administrator. Accounts are personal: do not share yours or use another person’s.',
          'What you can see and do follows your access level, the privileges it gives (and any added or taken away for you), and the domains you may work in.',
          'A view-only account reads graphs, reports and settings and changes nothing.',
        ],
      },
      {
        heading: 'Using it properly',
        items: [
          'Use Linkx only for the investigations and analyses your work requires.',
          'The records you analyse may name people and accounts. Keep them, and anything made from them, confidential, and share them only through the channels your organisation approves.',
          'Do not try to reach data, domains or functions your account does not give you, or to get around the limits Linkx sets.',
        ],
      },
      {
        heading: 'Your account and your workstation',
        items: [
          'Keep your password to yourself. If you think someone else has used your account, tell your administrator at once.',
          'Lock or sign out when you leave your workstation. An idle workspace warns, then locks, then signs you out within the limits your organisation sets; you may choose shorter times for yourself.',
        ],
      },
      {
        heading: 'Analyses and their results',
        items: [
          'A verdict or a flag (suspicious, clean, undetermined) is an aid to your judgement, not a conclusion. Check the records behind it before you act on it.',
          'Every run records the settings it was made with, and evidence and exports carry them, so a result can always be traced.',
          'A quick analysis is deliberately limited: one file up to 5 MB, the last hour of a source, or the next 15 minutes of a live one, and at most 20,000 rows. Use a Source window for more.',
        ],
      },
      {
        heading: 'Limits and availability',
        items: [
          'You can have up to 3 analysis sessions at once (Source windows, quick analyses and background runs together).',
          'A session no one uses ends after 6 hours. A run without a seat ends 2 minutes after your last browser is gone; a seat, when granted, lets a batch run go on for up to 60 minutes.',
          'The Service may refuse or end work that goes beyond these limits, and says why.',
        ],
      },
      {
        heading: 'What is recorded',
        paragraphs: [
          'Changes to accounts and privileges, saved evidence versions and other significant actions are recorded with who made them and when. The Privacy Policy says what is kept and for how long.',
        ],
      },
      {
        heading: 'Breaches, changes and contact',
        toConfirm: true,
        paragraphs: [
          'What happens when these terms are broken, how changes to them are announced, and whom to contact about them: to be completed by the organisation.',
        ],
      },
    ],
  },
  contact: {
    title: 'Contact Us',
    subtitle: 'Whom to ask, and for what',
    updated: '1 December 2026',
    draft: 'Contacts to be completed: the teams, addresses and hours below are filled in by your organisation.',
    sections: [
      {
        heading: 'Your account and access',
        toConfirm: true,
        paragraphs: [
          'Signing in, a locked account, your access level, privileges or domains: your Linkx administrator.',
          'Team, e-mail, phone and hours: to be completed by the organisation.',
        ],
      },
      {
        heading: 'Technical support',
        toConfirm: true,
        paragraphs: [
          'Something not working, an error you cannot get past, a source or the graph tool that cannot be reached: technical support.',
          'Team, e-mail, phone and hours: to be completed by the organisation.',
        ],
      },
      {
        heading: 'Security',
        toConfirm: true,
        paragraphs: [
          'You think someone else used your account, or you saw data you should not have: report it at once.',
          'Contact for security incidents: to be completed by the organisation.',
        ],
      },
      {
        heading: 'Privacy and data protection',
        toConfirm: true,
        paragraphs: [
          'Questions about the records kept about you, or about the Privacy Policy: the data protection contact.',
          'Name, e-mail and address: to be completed by the organisation.',
        ],
      },
      {
        heading: 'When you write',
        items: [
          'Say what you were doing, which window, and the exact message you saw.',
          'For a run, give its task: open it in Tasks, where its log and settings are.',
          'Never send a password, and do not paste analysed records (names, account numbers) into an e-mail.',
        ],
      },
    ],
  },
};

// The mark before each footer popup's title (owner, 2026-12-01): stroked
// 24 x 24 paths, as StrokeIcon draws them.
export const FOOTER_ICONS = {
  privacy: ['M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z', 'M9.5 11.5V10a2.5 2.5 0 0 1 5 0v1.5', 'M9 11.5h6v4H9z'],
  terms: ['M6 3h9l4 4v14H6z', 'M14 3v5h5', 'M9 12h7', 'M9 15.5h7', 'M9 19h4'],
  contact: ['M3 6h18v12H3z', 'M3 7l9 6 9-6'],
  help: ['M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0', 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6', 'M12 17.2v.01'],
};
