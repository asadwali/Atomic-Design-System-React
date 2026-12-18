import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useForm } from 'react-hook-form';
import {
  AvatarGroup, Badge, BadgeGroup, Button, CardCheckboxWithHeader, CheckBoxGroup, ComboboxDropdown,
  DropdownSelect, Dropdowns, Input, InputWithDropDown, Modal, OTPInput, PaymentCheckBoxCard,
  SocialMediaButton, Textarea, Toggle,
} from '../src/index.js';

const people = [{ name: 'Al' }, { name: 'Bo' }, { name: 'Cy' }];

describe('refs reach the native element (#19)', () => {
  it.each([
    ['Button', Button, HTMLButtonElement, {}],
    ['SocialMediaButton', SocialMediaButton, HTMLButtonElement, { label: 'Google' }],
    ['Input', Input, HTMLInputElement, {}],
    ['Textarea', Textarea, HTMLTextAreaElement, {}],
    ['Toggle', Toggle, HTMLInputElement, {}],
    ['InputWithDropDown', InputWithDropDown, HTMLInputElement, {}],
    ['CheckBoxGroup', CheckBoxGroup, HTMLInputElement, { label: 'x' }],
    ['CardCheckboxWithHeader', CardCheckboxWithHeader, HTMLInputElement, { title: 'x' }],
    ['PaymentCheckBoxCard', PaymentCheckBoxCard, HTMLInputElement, { title: 'x' }],
    ['ComboboxDropdown', ComboboxDropdown, HTMLInputElement, { items: people }],
    ['DropdownSelect', DropdownSelect, HTMLButtonElement, { items: people }],
  ])('%s', (_name, Component, Element, props) => {
    const ref = createRef();
    render(<Component ref={ref} {...props} />);
    expect(ref.current).toBeInstanceOf(Element);
  });
});

describe('buttons never submit a form (#4, #5)', () => {
  it('no component button submits', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <Button>Plain</Button>
        <AvatarGroup avatars={['Al', 'Bo', 'Cy', 'Di', 'Ed', 'Fy']} maxVisible={2} showAddButton onMoreClick={() => {}} />
        <BadgeGroup label="New" showButton buttonLabel="Go" />
        <PaymentCheckBoxCard title="Visa" />
        <Badge closable>Chip</Badge>
        <SocialMediaButton label="Google" />
      </form>
    );
    for (const button of screen.getAllByRole('button')) {
      expect(button).toHaveAttribute('type', 'button');
      await user.click(button);
    }
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('Button type="submit" still submits', async () => {
    const onSubmit = vi.fn((e) => e.preventDefault());
    render(<form onSubmit={onSubmit}><Button type="submit">Send</Button></form>);
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('PaymentCheckBoxCard Edit does not toggle the checkbox', async () => {
    const onButtonClick = vi.fn();
    render(<PaymentCheckBoxCard title="Visa" buttonLabel="Edit" onButtonClick={onButtonClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Edit' }));
    expect(onButtonClick).toHaveBeenCalled();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });
});

describe('checkbox cards work uncontrolled (#3)', () => {
  it.each([
    ['CheckBoxGroup', CheckBoxGroup, { label: 'Pro plan' }],
    ['CardCheckboxWithHeader', CardCheckboxWithHeader, { title: 'Pro plan' }],
    ['PaymentCheckBoxCard', PaymentCheckBoxCard, { title: 'Pro plan' }],
    ['Toggle', Toggle, { label: 'Pro plan' }],
  ])('%s toggles, honours defaultChecked and calls onChange with the event', async (_n, Component, props) => {
    const onChange = vi.fn();
    const { unmount } = render(<Component {...props} onChange={onChange} />);
    const box = screen.getByLabelText('Pro plan');
    expect(box).not.toBeChecked();
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(onChange.mock.calls[0][0].target).toBe(box);
    unmount();
    render(<Component {...props} defaultChecked />);
    expect(screen.getByLabelText('Pro plan')).toBeChecked();
  });
});

function RhfForm({ onSubmit }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { email: 'a@b.c', bio: 'Hello', notify: true, plan: true, card: true, pay: true, amount: '5' },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Input label="Email" {...register('email')} />
      <Textarea label="Bio" {...register('bio')} />
      <Toggle label="Notify" {...register('notify')} />
      <CheckBoxGroup label="Plan" {...register('plan')} />
      <CardCheckboxWithHeader title="Card" {...register('card')} />
      <PaymentCheckBoxCard title="Pay" {...register('pay')} />
      <InputWithDropDown label="Amount" {...register('amount')} />
      <button type="submit">Submit</button>
    </form>
  );
}

describe('react-hook-form register (#2, #3, #19)', () => {
  it('shows defaults and submits edited values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<RhfForm onSubmit={onSubmit} />);
    expect(screen.getByLabelText('Email')).toHaveValue('a@b.c');
    expect(screen.getByLabelText('Bio')).toHaveValue('Hello');
    expect(screen.getByLabelText('Notify')).toBeChecked();
    expect(screen.getByLabelText('Plan')).toBeChecked();
    expect(screen.getByLabelText('Card')).toBeChecked();
    expect(screen.getByLabelText('Pay')).toBeChecked();
    expect(screen.getByLabelText('Amount')).toHaveValue('5');

    await user.clear(screen.getByLabelText('Bio'));
    await user.type(screen.getByLabelText('Bio'), 'New bio');
    await user.click(screen.getByLabelText('Notify'));
    await user.click(screen.getByLabelText('Plan'));
    await user.click(screen.getByRole('button', { name: 'Submit' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0]).toEqual({
      email: 'a@b.c', bio: 'New bio', notify: false, plan: false, card: true, pay: true, amount: '5',
    });
  });
});

describe('Input / Textarea labelling (#10, #12)', () => {
  it('links label, error and aria-invalid', () => {
    render(<><Input label="Email" error="Required" /><Textarea label="Bio" helperText="Short" /></>);
    const email = screen.getByLabelText('Email');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Required');
    expect(screen.getByRole('alert')).toHaveClass('text-red-600');
    expect(screen.getByLabelText('Bio')).toHaveAccessibleDescription('Short');
  });

  it('two Textareas with the same name get distinct ids', () => {
    render(<><Textarea label="A" name="bio" /><Textarea label="B" name="bio" /></>);
    expect(screen.getByLabelText('A').id).not.toBe(screen.getByLabelText('B').id);
  });
});

describe('ComboboxDropdown (#1, #14)', () => {
  it('selects with the keyboard and reports the item', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(<ComboboxDropdown label="Person" items={people} onChange={onChange} name="person" />);
    const input = screen.getByRole('combobox', { name: 'Person' });
    await user.click(input);
    await user.type(input, 'B');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ name: 'Bo' });
    expect(container.querySelector('input[type="hidden"][name="person"]')).toHaveValue('Bo');
  });

  it('follows a controlled value', () => {
    const { rerender } = render(<ComboboxDropdown label="Person" items={people} value={people[0]} />);
    expect(screen.getByRole('combobox')).toHaveValue('Al');
    rerender(<ComboboxDropdown label="Person" items={people} value={people[2]} />);
    expect(screen.getByRole('combobox')).toHaveValue('Cy');
  });
});

describe('DropdownSelect (#9, #11)', () => {
  it('opens, moves and selects with the keyboard', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<DropdownSelect label="Owner" items={people} onChange={onChange} name="owner" />);
    const trigger = screen.getByRole('combobox', { name: /Owner/ });
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByRole('option')).toHaveLength(3);
    await user.keyboard('{ArrowDown}{Enter}');
    expect(onChange).toHaveBeenLastCalledWith({ name: 'Bo' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('follows a controlled value', () => {
    function Controlled() {
      const [value, setValue] = useState(people[1]);
      return <><DropdownSelect label="Owner" items={people} value={value} onChange={setValue} /><button type="button" onClick={() => setValue(people[2])}>pick Cy</button></>;
    }
    render(<Controlled />);
    expect(screen.getByRole('combobox')).toHaveTextContent('Bo');
    fireEvent.click(screen.getByText('pick Cy'));
    expect(screen.getByRole('combobox')).toHaveTextContent('Cy');
  });
});

describe('Dropdowns menu (#13)', () => {
  it('arrow keys move, Enter selects, Escape closes', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onClose = vi.fn();
    render(<Dropdowns ariaLabel="Actions" autoFocus items={[{ label: 'Edit' }, { label: 'Copy' }]} onSelect={onSelect} onClose={onClose} />);
    expect(screen.getByRole('menu', { name: 'Actions' })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ label: 'Copy' }));
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});

describe('InputWithDropDown (#6)', () => {
  it('reports and respects the unit', async () => {
    const onChange = vi.fn();
    render(<InputWithDropDown label="Price" dropdown={{ options: ['USD', 'EUR'], onChange }} />);
    const select = screen.getByRole('combobox', { name: 'Unit' });
    await userEvent.selectOptions(select, 'EUR');
    expect(onChange).toHaveBeenCalledWith('EUR');
    expect(select).toHaveValue('EUR');
  });
});

describe('Badge / AvatarGroup (#7, #8)', () => {
  it('Badge calls onClose and stays rendered', async () => {
    const onClose = vi.fn();
    render(<Badge closable onClose={onClose}>Filter</Badge>);
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByText('Filter')).toBeInTheDocument();
  });

  it('AvatarGroup treats dotted names as names', () => {
    render(<AvatarGroup avatars={['J. Doe', { name: 'Ann', imageUrl: 'https://x.test/a.png' }]} showAddButton />);
    expect(screen.getByRole('img', { name: 'J. Doe' }).tagName).not.toBe('IMG');
    expect(screen.getByRole('img', { name: 'Ann' })).toHaveAttribute('src', 'https://x.test/a.png');
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });
});

describe('OTPInput (#15, #17)', () => {
  it('has named boxes and fills from paste', () => {
    const onChange = vi.fn();
    render(<OTPInput length={6} value="" onChange={onChange} />);
    expect(screen.getByRole('group', { name: 'Verification code' })).toBeInTheDocument();
    const first = screen.getByLabelText('Digit 1 of 6');
    expect(first).toHaveAttribute('autocomplete', 'one-time-code');
    fireEvent.paste(first, { clipboardData: { getData: () => '12-34 56' } });
    expect(onChange).toHaveBeenLastCalledWith('123456');
  });
});

describe('Modal focus return (#18)', () => {
  it('returns focus to the opener after Escape', async () => {
    const user = userEvent.setup();
    function Demo() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>Open</button>
          <Modal isOpen={open} onClose={() => setOpen(false)} title="Delete?" description="Sure?"
            primaryAction={{ label: 'Delete', onClick: () => setOpen(false) }} />
        </>
      );
    }
    render(<Demo />);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    await user.keyboard('{Escape}');
    await act(async () => {});
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(opener).toHaveFocus();

    await user.click(opener);
    await user.click(await screen.findByRole('button', { name: 'Delete' }));
    await act(async () => {});
    expect(opener).toHaveFocus();
  });
});
