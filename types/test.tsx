// Type tests for types/index.d.ts. Run with `npm run typecheck`.
// Positive cases must compile; every `@ts-expect-error` line must be an error.
import { useRef } from 'react';
import { createColumnHelper } from '@tanstack/react-table';
import {
  Avatar, AvatarGroup, Badge, BadgeGroup, Button, CardCheckboxWithHeader, CheckBox, CheckBoxGroup,
  CircularProgressBar, ComboboxDropdown, DataTable, DataTableGrid, DropdownSelect, Dropdowns, Input,
  InputWithDropDown, LabelsProvider, Modal, OTPInput, PaymentCheckBoxCard, ProgressBar,
  SocialMediaButton, Textarea, Toggle, DEFAULT_LABELS, type SelectItemData,
} from 'react-atomic-design-system';

type User = { id: number; name: string; email: string };
const users: User[] = [{ id: 1, name: 'Bo', email: 'bo@example.com' }];
const items: SelectItemData[] = [{ name: 'Bo' }];

export function Refs() {
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);
  return (
    <>
      <Button ref={button} type="submit" aria-label="Save">Save</Button>
      <SocialMediaButton ref={button} variant="google" label="Google" showLabel={false} />
      <DropdownSelect ref={button} items={items} value={null} onChange={(item) => item?.name} name="who" />
      <Input ref={input} label="Email" name="email" onBlur={() => {}} error="Required" />
      <InputWithDropDown ref={input} dropdown={{ options: ['USD', 'EUR'], value: 'EUR', onChange: (v: string) => v }} />
      <Toggle ref={input} defaultChecked name="notify" />
      <CheckBox ref={input} label="Accept" />
      <CheckBoxGroup ref={input} label="Plan" defaultChecked onChange={(e) => e.target.checked} value="pro" />
      <CardCheckboxWithHeader ref={input} title="Card" defaultChecked required />
      <PaymentCheckBoxCard ref={input} title="Visa" onButtonClick={(e) => e.preventDefault()} />
      <ComboboxDropdown ref={input} items={items} value={items[0]} onChange={(item) => item} name="who" />
      <Textarea ref={textarea} label="Bio" maxLength={200} defaultValue="hi" />
      {/* @ts-expect-error: Button's ref is a button, not an input */}
      <Button ref={input} />
      {/* @ts-expect-error: Textarea's ref is a textarea */}
      <Textarea ref={input} />
    </>
  );
}

export function Misc() {
  return (
    <LabelsProvider labels={{ add: 'Hinzufügen', otpDigit: (i, n) => `Ziffer ${i}/${n}` }}>
      <Avatar userName="Jane" className="ring-2" data-testid="avatar" />
      <AvatarGroup avatars={[{ name: 'J. Doe' }, 'https://example.com/a.png']} onMoreClick={() => {}} addLabel="Invite" />
      <Badge closable onClose={() => {}} closeLabel="Remove filter">Filter</Badge>
      <BadgeGroup label="New" showButton onButtonClick={() => {}} />
      <OTPInput value="" onChange={(code: string) => code} id="otp" />
      <ProgressBar progress={40} variant="primary" />
      <CircularProgressBar percentage={40} variant="primary" />
      {/* @ts-expect-error: only 'primary' exists */}
      <ProgressBar variant="blue" />
      <Dropdowns items={[{ label: 'Edit' }]} onSelect={(i) => i.label} onClose={() => {}} autoFocus ariaLabel="Actions" />
      <Modal isOpen title="Delete?" onClose={() => {}} primaryAction={{ label: 'Delete', onClick: () => {} }} />
      {DEFAULT_LABELS.morePeople(3)}
    </LabelsProvider>
  );
}

export function Tables() {
  const helper = createColumnHelper<User>();
  const gridColumns = [
    helper.accessor('name', { header: 'Name' }),
    helper.accessor('email', { header: 'Email' }),
  ];
  return (
    <>
      <DataTable<User>
        items={users}
        columns={[
          { accessor: 'name', header: 'Name' },
          { id: 'contact', header: 'Contact', render: (u) => u.email },
        ]}
        getRowId={(u) => u.id}
      />
      <DataTable<User>
        items={users}
        // @ts-expect-error: typo in accessor
        columns={[{ accessor: 'nmae', header: 'Name' }]}
      />
      <DataTable<User>
        items={users}
        // @ts-expect-error: id columns need render
        columns={[{ id: 'x', header: 'X' }]}
      />
      <DataTableGrid<User> columns={gridColumns} data={users} getRowId={(row) => row.id} />
    </>
  );
}
