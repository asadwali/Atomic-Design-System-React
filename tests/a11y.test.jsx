import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as lib from '../src/index.js';

const people = [{ name: 'Al' }, { name: 'Bo' }];

// Minimal props so each export renders something meaningful.
const PROPS = {
  AvatarGroup: { avatars: ['J. Doe', { name: 'Ann' }, 'Bo', 'Cy', 'Di', 'Ed'], showAddButton: true, onMoreClick() {} },
  Badge: { children: 'Chip', closable: true },
  Button: { children: 'Save' },
  BadgeGroup: { label: 'New', showButton: true, buttonLabel: 'Go' },
  CalendarDatePicker: { onDateSelect() {} },
  CheckBox: { label: 'Accept' },
  CheckBoxGroup: { label: 'Plan' },
  CardCheckboxWithHeader: { title: 'Card' },
  PaymentCheckBoxCard: { title: 'Visa' },
  ComboboxDropdown: { label: 'Person', items: people },
  DataTable: { items: [{ name: 'Bo' }], columns: [{ accessor: 'name', header: 'Name' }] },
  DataTableGrid: { columns: [{ accessorKey: 'name', header: 'Name' }], data: [{ name: 'Bo' }] },
  DatePicker: { onDateChange() {}, label: 'Due date' },
  DropdownSelect: { label: 'Owner', items: people },
  Dropdowns: { items: [{ label: 'Edit' }], ariaLabel: 'Actions' },
  Input: { label: 'Email' },
  InputWithDropDown: { label: 'Price', dropdown: { options: ['USD', 'EUR'] } },
  Modal: { isOpen: true, title: 'Delete?', description: 'Sure?' },
  OTPInput: { value: '', onChange() {} },
  Pagination: { onPageChange() {}, totalPages: 5 },
  PaginationGroup: { currentPage: 1, totalPages: 3, onPageChange() {} },
  PaginationInfoBar: { onPageChange() {}, totalPages: 5 },
  SocialMediaButton: { label: 'Google', showLabel: false },
  Stepper: { steps: [{ id: 1, label: 'Account', status: 'done' }, { id: 2, label: 'Plan', status: 'active' }] },
  Tabs: { tabs: [{ name: 'One', current: true }, { name: 'Two' }] },
  TabPanel: { id: 'p', tabId: 't', children: 'Panel' },
  Textarea: { label: 'Bio' },
  Toast: { open: true, title: 'Saved' },
  Toggle: { label: 'Notify' },
  Tooltip: { label: 'Help', children: <button type="button">?</button> },
};
const SKIP = new Set(['LabelsProvider', 'DEFAULT_LABELS', 'useLabels', 'useToast', 'getTabId']);

async function expectNoViolations(container = document.body) {
  const { violations } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false }, region: { enabled: false } },
  });
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
}

describe('axe: every export, closed state', () => {
  const entries = Object.entries(lib).filter(([name]) => !SKIP.has(name));
  it.each(entries)('%s', async (name, exported) => {
    const Component = exported;
    const { ToastProvider } = lib;
    const element = <Component {...(PROPS[name] ?? {})} />;
    render(<main>{name === 'Toast' || name === 'ToastProvider' ? element : <ToastProvider>{element}</ToastProvider>}</main>);
    await expectNoViolations();
  });
});

describe('axe: open popups', () => {
  it('DropdownSelect open', async () => {
    render(<main><lib.DropdownSelect {...PROPS.DropdownSelect} /></main>);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await expectNoViolations();
  });

  it('ComboboxDropdown open', async () => {
    render(<main><lib.ComboboxDropdown {...PROPS.ComboboxDropdown} /></main>);
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await expectNoViolations();
  });
});
