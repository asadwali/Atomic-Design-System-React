import { createContext, useContext, useMemo } from 'react';

/**
 * Built-in UI strings (English). Every component that renders interface text
 * (button labels, aria-labels, placeholders, empty states) resolves it as:
 *
 *   explicit prop  →  <LabelsProvider labels>  →  DEFAULT_LABELS
 *
 * Wrap your app once with <LabelsProvider labels={...}> and pass translated
 * strings (e.g. from your i18n `t()`), so no English text leaks through.
 * Entries that take arguments are functions.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const DEFAULT_LABELS = {
  // Pagination
  pagination: 'Pagination',
  previous: 'Previous',
  next: 'Next',
  goToPage: (page) => `Page ${page}`,
  pageInfo: (page, total) => `Page ${page} of ${total}`,
  morePages: 'More pages',

  // Tables
  rowsPerPage: 'Rows per page:',
  actions: 'Actions',
  rowActions: 'Row actions',
  selectAllRows: 'Select all rows',
  selectRow: 'Select row',
  noResults: 'No results found',
  loading: 'Loading…',
  filterBy: (columns) => `Filter by ${columns.join(', ')}...`,

  // Filter panel
  filters: 'Filters',
  filterRecords: 'Filter records',
  search: 'Search',
  reset: 'Reset',
  name: 'Name',
  namePlaceholder: 'Enter name',
  email: 'Email',
  emailPlaceholder: 'Enter email',
  status: 'Status',
  statusPlaceholder: 'Select a status',
  date: 'Date',

  // Inputs / dropdowns
  searchPlaceholder: 'Search...',
  selectPlaceholder: 'Select an option',
  messagePlaceholder: 'Type your message...',
  send: 'Send',
  attach: 'Attach file',
  emoji: 'Insert emoji',

  // Date pickers
  selectDate: 'Select date',
  datePlaceholder: 'Tomorrow or next week',
  month: 'Month',
  year: 'Year',
  presets: {
    today: 'Today',
    yesterday: 'Yesterday',
    thisWeek: 'This Week',
    lastWeek: 'Last Week',
    last7Days: 'Last 7 Days',
    thisMonth: 'This Month',
    lastMonth: 'Last Month',
    thisYear: 'This Year',
    lastYear: 'Last Year',
  },

  // Navbar
  navigation: 'Main',
  themeToggle: 'Toggle dark mode',
  notifications: 'Notifications',
  userMenu: 'User menu',

  // Misc
  close: 'Close',
  add: 'Add',
  clear: 'Clear selection',
  morePeople: (count) => `${count} more`,
  unit: 'Unit',
  otpDigit: (index, length) => `Digit ${index} of ${length}`,
  verificationCode: 'Verification code',
  tabs: 'Tabs',
  progress: 'Progress',
  messages: 'Messages',
  participants: 'Participants',
  you: 'You',
};

const LabelsContext = createContext(DEFAULT_LABELS);

/** Supplies translated UI strings to every component below it. */
export const LabelsProvider = ({ labels, children }) => {
  const parent = useContext(LabelsContext);
  const value = useMemo(
    () => ({
      ...parent,
      ...labels,
      presets: { ...parent.presets, ...(labels?.presets || {}) },
    }),
    [parent, labels]
  );
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
};

/** Resolved labels: DEFAULT_LABELS merged with the nearest LabelsProvider. */
// eslint-disable-next-line react-refresh/only-export-components
export const useLabels = () => useContext(LabelsContext);
