# react-atomic-design-system

[![npm version](https://img.shields.io/npm/v/react-atomic-design-system.svg)](https://www.npmjs.com/package/react-atomic-design-system)
[![npm downloads](https://img.shields.io/npm/dm/react-atomic-design-system.svg)](https://www.npmjs.com/package/react-atomic-design-system)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](./CONTRIBUTING.md)

A React component library built with [Tailwind CSS v4](https://tailwindcss.com/) and [Radix UI](https://www.radix-ui.com/) primitives, organized around atomic design. It ships **atoms** (the smallest building blocks — buttons, inputs, avatars, ...) and **molecules** (small compositions of atoms — checkbox groups, dropdowns, data tables, ...), each fully documented with its props.

## Live demo

- 🖥️ **Component demo (web view)** — [atomic-design-system-react.vercel.app](https://atomic-design-system-react.vercel.app/)
- 📖 **Storybook** — [atomic-design-system-react.vercel.app/storybook](https://atomic-design-system-react.vercel.app/storybook/)
- 📦 **npm package** — [npmjs.com/package/react-atomic-design-system](https://www.npmjs.com/package/react-atomic-design-system)
- 💻 **Source / GitHub** — [github.com/asadwali/Atomic-Design-System-React](https://github.com/asadwali/Atomic-Design-System-React)

## Contributing

Contributions are welcome! Fork the repo, make your changes, and open a pull request. See [CONTRIBUTING.md](./CONTRIBUTING.md) for local setup, coding conventions, and the PR process.

## Installation

```bash
npm install react-atomic-design-system react react-dom
```

Using `DataTableGrid`? It is built on TanStack Table v8, which is a peer dependency so your app and the library share one copy:

```bash
npm install @tanstack/react-table@^8.21.0
```

## Usage

Import the stylesheet once, anywhere near the root of your app (e.g. `main.jsx` / `App.jsx` / `layout.jsx`):

```js
import 'react-atomic-design-system/style.css';
```

Then import any component:

```jsx
import { Button, Avatar, DataTable } from 'react-atomic-design-system';

function Example() {
  return (
    <Button variant="primary" size="lg">
      Click me
    </Button>
  );
}
```

The stylesheet is fully pre-compiled, so no Tailwind configuration is required in your project — it works in plain Vite/CRA apps as well as Next.js.

### Which stylesheet?

| File | Contains | Use when |
| --- | --- | --- |
| `react-atomic-design-system/style.css` | Tailwind v4 reset (preflight) + theme variables + utilities | Your app uses Tailwind v4, or has no CSS of its own yet. |
| `react-atomic-design-system/style-no-reset.css` | Theme variables + utilities, **no reset** | Your app uses plain CSS, MUI, Bootstrap, Tailwind v3, or its own reset. |

Things to know about both files:

- `style.css` includes Tailwind's global reset (`*{margin:0;padding:0;border:0 solid}`, unstyled headings, lists and buttons). It applies to the **whole page**, not only library components. Use `style-no-reset.css` if that would restyle your app.
- Class names are unprefixed Tailwind utilities (`flex`, `rounded-md`, ...) and theme values are global CSS variables (`--color-primary`, `--spacing`, ...). They can collide with a host app's own classes and variables of the same name.
- Everything is inside CSS cascade layers (`@layer theme, base, utilities`). **Any unlayered CSS in your app wins** over layered CSS. In a Tailwind v3 app (unlayered), utilities whose meaning changed in v4 (`rounded`, `rounded-sm`, `shadow`, `shadow-sm`, `outline-none`) take your app's values. To keep the library's values, import the stylesheet after yours, or put your own CSS in a layer too.

### Bundle size

The package ships one file per component (`dist/esm/**.mjs`, `dist/cjs/**.cjs`) with `"sideEffects": ["**/*.css"]`, so bundlers drop the components you don't import: `import { Button }` alone adds about 1 KB gzipped. Source maps are included.

## TypeScript

The package ships its own declarations: `types/index.d.ts` for ESM and `types/index.d.cts` for CommonJS, wired up through conditional `exports`. Form components (`Button`, `Input`, `Textarea`, `Toggle`, `CheckBoxGroup`, `ComboboxDropdown`, ...) are typed as `forwardRef` components, so `ref` is typed with the right element. The generic components `DataTable<T>` and `DataTableGrid<T>` type their rows: `DataTable` column `accessor`s must be keys of `T` (use `{ id, header, render }` for computed columns), and `DataTableGrid` columns are TanStack v8 `ColumnDef<T, any>` (exported as `GridColumnDef<T>`), so `createColumnHelper<T>()` columns can be passed directly.

```tsx
import { DataTable } from 'react-atomic-design-system';

type User = { id: number; name: string };
<DataTable<User> items={users} columns={[{ accessor: 'name', header: t('name') }]} />;
```

## Localization

Components contain no fixed user-facing text.

- **Content** (titles, descriptions, button labels, checkbox labels) has **no default** and must be passed as props.
- **Interface text** (pagination, table chrome, placeholders, aria-labels, date presets) is resolved in this order:
  1. the explicit prop (e.g. `prevLabel`, `closeLabel`, `ariaLabel`), else
  2. the nearest `<LabelsProvider labels={...}>`, else
  3. the built-in English `DEFAULT_LABELS`.

Wrap the app once and pass your translations, so no English leaks through:

```jsx
import { LabelsProvider } from 'react-atomic-design-system';

<LabelsProvider
  labels={{
    previous: t('pagination.previous'),
    next: t('pagination.next'),
    pageInfo: (page, total) => t('pagination.pageInfo', { page, total }),
    rowsPerPage: t('table.rowsPerPage'),
    close: t('common.close'),
    presets: { today: t('date.today') },
    // ...see DEFAULT_LABELS for every key
  }}
>
  <App />
</LabelsProvider>
```

`DEFAULT_LABELS` and `useLabels()` are exported too. For dates, `DatePicker` takes a BCP 47 `locale` and `CalendarDatePicker` takes a date-fns `locale`, which covers month names and formatting.

## Accessibility

- **Modal** is built on Radix Dialog: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (title) / `aria-describedby` (description), focus trap, Escape to close. On close, focus returns to the element that was focused when the modal opened (usually your trigger button).
- **Tabs** follow the WAI-ARIA tabs pattern: `role="tablist"` / `role="tab"`, `aria-selected`, `aria-controls`, roving `tabindex`, and Arrow / Home / End keys. Pair each tab with a `TabPanel`.
- **Tooltip** renders `role="tooltip"`, links it to the trigger with `aria-describedby`, opens on hover **and** keyboard focus, and closes on Escape.
- **Toast** uses `role="alert"` for errors and warnings and `role="status"` otherwise.
- **Icon-only buttons** (pagination arrows, table actions, chat, navbar, badge close, avatar group add/more) get their accessible names from props or labels. In development, `Button` warns when it is icon-only and has no `aria-label` / `aria-labelledby`.
- **Form fields** (`Input`, `Textarea`, `InputWithDropDown`, `OTPInput`, checkbox cards, `Toggle`) link their label with `htmlFor`, set `aria-invalid` on error and point `aria-describedby` at the error or helper text. Errors use `role="alert"`.
- **DropdownSelect** follows the WAI-ARIA select-only combobox pattern and **ComboboxDropdown** the editable combobox pattern (`role="combobox"` / `listbox` / `option`, `aria-activedescendant`, Arrow / Home / End / Enter / Escape and type-ahead).
- **Dropdowns** is a `role="menu"` with `menuitem` / `menuitemcheckbox` items, roving focus and Arrow / Home / End keys; Escape calls `onClose`.
- **OTPInput** is a named `role="group"`, each box has an `aria-label` ("Digit 1 of 6"), pasting a code fills every box, and the first box has `autoComplete="one-time-code"` for SMS autofill.
- **Buttons never submit forms by accident**: every internal button has `type="button"`, and so does `Button` unless you pass `type="submit"`.

## Theming

No component reads or writes the DOM to switch themes. Components use Tailwind `dark:` classes and leave setting the `dark` class to your app's own theming method. `Navbar` only renders a theme button when you pass `onThemeToggle`, and passes the requested theme to it.

## Migrating from 0.4.x

0.5.0 fixes form, keyboard and React 18 bugs. A few fixes change behaviour; check these when you upgrade (full list in [CHANGELOG.md](./CHANGELOG.md)):

- **Button** now defaults to `type="button"`. Pass `type="submit"` to submit a form.
- **Install `@tanstack/react-table` v8** yourself if you use `DataTableGrid`: it moved from `dependencies` to `peerDependencies`.
- **Stylesheet**: unchanged by default; a new `style-no-reset.css` leaves out Tailwind's reset (see [Which stylesheet?](#which-stylesheet)).
- **Checkbox cards** (`CheckBoxGroup`, `CardCheckboxWithHeader`, `PaymentCheckBoxCard`): they now work uncontrolled (`defaultChecked`) as well as controlled (`checked` + `onChange`). Extra props (`...rest`) such as `name`, `value`, `required` and `onBlur` now go to the native `<input>`, **not** the card wrapper; `className` still styles the card. The `ref` points at the input, so `react-hook-form`'s `register()` works.
- **Badge**: pass `onClose` to handle the close button yourself (the badge then stays rendered and your app removes it). Without `onClose` it still hides itself.
- **AvatarGroup**: `avatars` accepts `{ name, imageUrl }` objects. Strings still work, but only strings starting with `http:`, `https:`, `data:`, `blob:` or `/` are treated as image URLs (names such as `"J. Doe"` used to render as broken images). New: `onMoreClick`, `addLabel`, `moreLabel`.
- **ComboboxDropdown**: new `value`, `onChange(item)`, `name`, `id`, `onBlur`, `required`. The inner search box (`searchable`) and the never-used `showSecondaryText` / `showRightAvatar` props were removed; the input itself filters.
- **DropdownSelect**: new `value`, `name`, `id`, `onBlur`, `required`, `clearable`, `clearLabel`. The trigger is a `role="combobox"` button; the clear "X" is a separate button.
- **Dropdowns**: rendered as a `role="menu"` with `<button>` items; new `onClose`, `autoFocus`, `ariaLabel`, `ariaLabelledBy`. With `withCheckbox`, the check mark is drawn rather than being a nested `CheckBox`.
- **Input**: the unused `as` prop was removed; `fixedRightText` now renders.
- **InputWithDropDown**: `dropdown` accepts `value`, `defaultValue`, `onChange(value)` and `label` (the select's accessible name, default `labels.unit`). `...rest` goes to the text input.
- **Textarea**: all native props (`onBlur`, `maxLength`, `defaultValue`, `required`, `aria-*`, ...) and `ref` reach the `<textarea>`. Its id comes from `id` (or is generated), not from `name`. No forced empty `placeholder`.
- **Modal**: now sets `aria-modal="true"` and returns focus to the previously focused element on close.
- **CalendarDatePicker**: the trigger id is generated (or comes from `id`) instead of the hardcoded `"date"`; the source file was renamed `RangeCalendar.jsx`.
- **OTPInput**: new `id` prop; see Accessibility for paste and autofill.
- **New labels**: `add`, `clear`, `morePeople(count)`, `unit`, `otpDigit(index, length)` and `verificationCode`.
- **Package layout**: `main` / `module` now point at `dist/cjs/index.cjs` / `dist/esm/index.mjs`. Import from `react-atomic-design-system` (not from `dist/...` paths) and nothing changes for you.

## Migrating from 0.3.x

- **Navbar**: no longer toggles `document.body.classList` and no longer contains demo data. Pass `theme`, `onThemeToggle`, `user`, `menuItems` and `onMenuSelect`.
- **Modal**: now a Radix dialog rendered in a portal.
  - `title` is required, because it is the dialog's accessible name.
  - There are no default action labels: pass `primaryAction` / `secondaryAction` explicitly.
  - The checkbox now also renders in the `default` layout.
- **Toast**: no default `title` / `description`. The close button renders only when `onClose` is set, and needs `closeLabel` (or `labels.close`). New: `open`, `duration`, `ToastProvider` and `useToast()`.
- **Tabs**: pass `ariaLabel` (or `ariaLabelledBy`). New: `TabPanel`.
- **DataTable / DataTableGrid**: no default title or description. New server-side mode (`serverSide`, `totalItems` / `rowCount`, `onPageChange` / `onPaginationChange`, …). `DataTableGrid` now defaults to 10 rows per page.
- **DatePicker**: the hardcoded "Schedule Date" label and the `"In 2 days"` starting value are gone; pass `label`.
- **BadgeGroup, PaymentCheckBoxCard, ChatMessage, ComboboxDropdown, DropdownSelect, Avatar**: English default text was removed or moved to labels.
- **CalendarDatePicker**: it threw a `ReferenceError` in 0.3.x because of a missing React import; this is fixed.

## Components

Full prop reference (type, default, required/optional, description) and a usage example for every component:

**Atoms** — [Avatar](#avatar) · [Badge](#badge) · [Button](#button) · [ButtonGroup](#buttongroup) · [DatePicker](#datepicker) · [CalendarDatePicker](#calendardatepicker) · [Input](#input) · [OTPInput](#otpinput) · [CircularProgressBar](#circularprogressbar) · [ProgressBar](#progressbar) · [SemiCircularProgressBar](#semicircularprogressbar) · [Textarea](#textarea)

**Molecules** — [AvatarGroup](#avatargroup) · [AvatarWithInfo](#avatarwithinfo) · [BadgeGroup](#badgegroup) · [ChatMessage](#chatmessage) · [CheckBox](#checkbox) · [CheckBoxGroup](#checkboxgroup) · [CardCheckboxWithHeader](#cardcheckboxwithheader) · [PaymentCheckBoxCard](#paymentcheckboxcard) · [ComboboxDropdown](#comboboxdropdown) · [DataTableGrid](#datatablegrid) · [DataTable](#datatable) · [Dropdowns](#dropdowns) · [DropdownSelect](#dropdownselect) · [InputWithDropDown](#inputwithdropdown) · [Modal](#modal) · [Navbar](#navbar) · [Pagination](#pagination) · [PaginationGroup](#paginationgroup) · [PaginationInfoBar](#paginationinfobar) · [SocialMediaButton](#socialmediabutton) · [Stepper](#stepper) · [Tabs](#tabs) · [Toast](#toast) · [Toggle](#toggle) · [Tooltip](#tooltip)

### Atoms

Atoms are the smallest, most reusable building blocks of the design system — single-purpose UI primitives (buttons, inputs, badges, etc.) that molecules are composed from.

#### Avatar

Displays a user or company avatar as an image, initials, or a placeholder icon, with optional size variants, a focus/hover ring state, a notification dot, and a small overlaid company icon/image badge.

**Import**

```jsx
import { Avatar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| size | string | `''` | No | Controls the avatar's outer dimensions and the notification/company badge size. One of `xs`, `sm`, `md`, `lg`, `xl`, `2xl`. Any other value (including the default) falls back to a `size-4` box. |
| imageUrl | string | `''` | No | URL of the main avatar image. When set, it takes priority over `type` and is rendered in an `<img>`. |
| state | string | `'default'` | No | Visual interaction state applied as a ring around the avatar. One of `default`, `hover`, `focused`. |
| type | string | `'image'` | No | Which fallback content to render when `imageUrl` is empty. One of `image`, `initials`, `icon`. With `initials`, the first letter of each word in `userName` is shown; with `icon`, `placeholderIcon` is shown; otherwise a `?` placeholder is shown. |
| userName | string | `''` | No | Full name used to derive initials (e.g. `"John Doe"` → `"JD"`) when `type="initials"`. |
| placeholderIcon | node | `null` | No | Icon/element rendered when `type="icon"` and no `imageUrl` is set. |
| companyIcon | node | `null` | No | Icon/element rendered in the small company badge when `showCompanyIcon` is true and no `companyImageUrl` is set. |
| companyImageUrl | string | `''` | No | Image URL rendered in the small company badge when `showCompanyIcon` is true; takes priority over `companyIcon`. |
| alt | string | `userName` | No | `alt` text of the main avatar `<img>`. Pass `""` for a decorative avatar. |
| companyAlt | string | `''` | No | `alt` text of the company image (decorative by default). |
| showNotification | bool | `false` | No | Shows a small colored dot in the bottom-right corner of the avatar. |
| notificationColor | string | `'bg-green-500'` | No | Tailwind background-color class applied to the notification dot. |
| showCompanyIcon | bool | `false` | No | Shows the small company badge (only rendered when `companyIcon` or `companyImageUrl` is also provided). |

**Example**

```jsx
<Avatar
  size="md"
  userName="John Doe"
  type="initials"
  showNotification
  notificationColor="bg-green-500"
/>
```

#### Badge

A small inline label ("chip") used to tag or categorize content, with color variants, optional left/right icons or dots, an optional embedded `Avatar` image, and an optional close button for dismissible chips.

**Import**

```jsx
import { Badge } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| children | node | `—` | No | Label content of the badge. When omitted and an icon prop is set, the badge switches to a smaller icon-only layout. |
| variant | string | `'primary'` | No | Color style of the badge. One of `primary`, `success`, `warning`, `error`, `gray`, `blueGray`, `sky`, `blue`, `indigo`, `pink`, `rose`, `orange`. |
| size | string | `'md'` | No | Size of the badge (padding/font, or the icon-only square size). One of `sm`, `md`, `lg`. |
| leftIcon | node | `—` | No | Icon rendered before the content. |
| rightIcon | node | `—` | No | Icon rendered after the content. |
| dotLeft | bool | `false` | No | Renders a small filled dot before the content (in the current text color). |
| dotRight | bool | `false` | No | Renders a small filled dot after the content. |
| className | string | `''` | No | Additional classes merged onto the root `<span>`. |
| image | string | `—` | No | Image URL rendered as a small `Avatar` (`imageUrl`) at the start of the badge. |
| closable | bool | `false` | No | Shows a close (`X`) button. Without `onClose`, clicking it hides the badge internally; with `onClose`, the badge stays rendered and your handler decides. |
| onClose | `(event) => void` | `—` | No | Called when the close button is clicked. Use it to remove the badge (e.g. a filter chip) from your state. |
| closeLabel | string | `labels.close` | No | Accessible name of the close button. |
| ...props | — | — | No | Any other native `<span>` attributes are spread onto the root element. |

**Example**

```jsx
<Badge variant="success" leftIcon={<CheckIcon />} closable>
  Active
</Badge>
```

#### Button

A standard clickable button with filled/outline/ghost color variants (including red "danger" variants), size options, and optional left/right icons, including an icon-only layout when no `children` are passed.

**Import**

```jsx
import { Button } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| children | node | `—` | No | Button label content. When omitted and an icon prop is set, the button switches to a compact icon-only layout (no gap between icons). |
| variant | string | `'primary'` | No | Color/style of the button. One of `primary`, `secondary`, `outline`, `ghost`, `primaryRed`, `secondaryRed`, `outlineRed`, `ghostRed`. |
| size | string | `'lg'` | No | Button size (padding/text size). One of `sm`, `md`, `lg`, `xl`, `2xl`. |
| leftIcon | node | `—` | No | Icon rendered before the label. |
| rightIcon | node | `—` | No | Icon rendered after the label. |
| className | string | `''` | No | Additional classes merged onto the `<button>`. |
| disabled | bool | `false` | No | Disables the button and applies disabled styling/cursor. |
| type | string | `'button'` | No | Native button type. Defaults to `button`, so it never submits a form unless you pass `type="submit"`. |
| ref | ref | `—` | No | Forwarded to the native `<button>`. |
| ...props | — | — | No | Any other native `<button>` attributes (e.g. `onClick`, `aria-label`) are spread onto the element. Icon-only buttons need an `aria-label`. |

**Example**

```jsx
<Button variant="primary" size="md" leftIcon={<PlusIcon />}>
  Add item
</Button>
```

#### ButtonGroup

A segmented group of buttons rendered from a `buttons` array, with one item highlighted as active by index, shared color/size variants, and per-button optional icons or icon-only buttons.

**Import**

```jsx
import { ButtonGroup } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| buttons | array | `[]` | No | Array of button descriptors, each shaped like `{ label, leftIcon, rightIcon }`. `label` is required per-item for a button to render text; if a button has no `label` but has `leftIcon`/`rightIcon`, it renders as a square icon-only button. |
| activeIndex | number | `0` | No | Index into `buttons` of the item to render as active/highlighted. |
| variant | string | `'primary'` | No | Color style applied to every button in the group. One of `primary`, `secondary`, `tertiary`. |
| size | string | `'md'` | No | Size applied to every button in the group. One of `sm`, `md`, `lg`. |
| className | string | `''` | No | Additional classes merged onto the wrapping `<div>` (`role="group"`). |
| onClick | func | `() => {}` | No | Called with the clicked button's index, e.g. `onClick(index)`. |
| ...props | — | — | No | Any other native `<div>` attributes are spread onto the wrapping element. |

**Example**

```jsx
<ButtonGroup
  buttons={[{ label: 'Day' }, { label: 'Week' }, { label: 'Month' }]}
  activeIndex={1}
  onClick={(index) => setActiveIndex(index)}
/>
```

#### DatePicker

A single-date picker that combines a free-text input with a calendar popover. Text is parsed with `chrono-node`, which understands English phrases such as "next week". The component has no fixed text: the label, placeholder and calendar-button name all come from props or `LabelsProvider`.

**Import**

```jsx
import { DatePicker } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| date | `Date` | `—` | No | The currently selected date. When it changes, the text field and calendar month are synced to it. |
| onDateChange | func | `—` | Yes | Called with a `Date` whenever the user picks a day on the calendar or types text that `chrono-node` can parse into a date. |
| label | node | `—` | No | Visible label above the field (linked to the input). |
| placeholder | string | `labels.datePlaceholder` | No | Input placeholder. |
| calendarButtonLabel | string | `labels.selectDate` | No | Accessible name of the calendar button. |
| locale | string | `'en-US'` | No | BCP 47 locale used to display the chosen date. |
| id | string | auto | No | Id of the input. |

**Example**

```jsx
<DatePicker label={t('schedule')} date={selectedDate} onDateChange={setSelectedDate} locale="de-DE" />
```

#### CalendarDatePicker

A date-range (or single-date) picker button that opens a popover containing quick preset ranges ("Today", "This Week", "Last Month", etc.), month/year dropdown selectors, and a range calendar. Supports scrolling the mouse wheel over the day/month/year segments of the trigger label to nudge the selected date. Forwards its `ref` to the underlying trigger `Button`.

**Import**

```jsx
import { CalendarDatePicker } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| id | string | `'calendar-date-picker'` | No | Base id used to build ids for the internal day/month/year hover targets (`firstDay-${id}`, etc.) and passed to the trigger button. |
| className | string | `—` | No | Additional classes merged into the trigger button's variant classes, and also passed through to the underlying `Calendar`. |
| date | object | `—` | No | Current range, shaped `{ from: Date, to: Date }`. In single mode (`numberOfMonths={1}`) only `from` is meaningfully used. |
| closeOnSelect | bool | `false` | No | When true, selecting one of the quick preset ranges closes the popover immediately. |
| numberOfMonths | number | `2` | No | `2` shows two calendar months and range-selection UI (from/to); `1` shows a single month and single-date behavior. |
| yearsRange | number | `10` | No | Number of years (centered on the current year) available in the year dropdown/scroll-select. |
| onDateSelect | func | `—` | Yes | Called with `{ from, to }` (`Date` objects) whenever the range/date changes via presets, calendar selection, dropdowns, or wheel scrolling. |
| variant | string | `—` | No | Passed to the internal `cva`-based style variants for the trigger button. One of `default`, `destructive`, `outline`, `secondary`, `ghost`, `link`. |
| locale | date-fns `Locale` | `—` | No | Translates month names and the formatted range. |
| labels | object | `—` | No | Overrides for `presets`, `month` and `year` (otherwise taken from `LabelsProvider`). |
| ...props | — | — | No | Any other native `<button>` attributes are spread onto the trigger `Button`. |

**Example**

```jsx
<CalendarDatePicker
  date={dateRange}
  onDateSelect={(range) => setDateRange(range)}
  numberOfMonths={2}
/>
```

#### Input

A labeled text input with size and color/variant styling, optional left/right icons, fixed left prefix text, and helper/error messaging below the field. The label is linked to the input, and errors set `aria-invalid` and `aria-describedby`.

**Import**

```jsx
import { Input } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `—` | No | Label text rendered above the field. |
| id | string | generated | No | Id of the `<input>`; the label, helper and error text are linked to it. |
| type | string | `'text'` | No | Passed straight through as the native `<input type>`. |
| size | string | `'default'` | No | Field height/padding/text size. One of `sm`, `default`, `lg`. |
| variant | string | `'default'` | No | Color style of the field border/background/focus ring. One of `default`, `primary`, `secondary`, `destructive`. |
| iconLeft | node | `—` | No | Icon rendered inside the field on the left; also adds left padding to the input. |
| iconRight | node | `—` | No | Icon rendered inside the field on the right; also adds right padding to the input. |
| error | string | `—` | No | Error message shown below the field (in place of `helperText`) and applies destructive border/ring styling to the input. |
| fixedLeftText | string | `—` | No | Fixed prefix text (e.g. `"http://"`) rendered inside the field on the left; reserves left padding on the input for it. |
| fixedRightText | string | `—` | No | Fixed suffix text (e.g. `".com"`) rendered inside the field on the right. |
| helperText | string | `—` | No | Helper text shown below the field when there is no `error`. |
| className | string | `—` | No | Additional classes merged onto the native `<input>`. |
| ref | ref | `—` | No | Forwarded to the native `<input>` (works with `react-hook-form`'s `register`). |
| ...props | — | — | No | Any other native `<input>` attributes (e.g. `name`, `value`, `onChange`, `onBlur`, `placeholder`, `disabled`, `aria-*`) are spread onto the input. |

**Example**

```jsx
<Input
  label="Website"
  fixedLeftText="http://"
  placeholder="example.com"
  helperText="Enter your site URL"
/>
```

#### OTPInput

A one-time-passcode entry field made of individually boxed digit inputs, with auto-advance to the next box on entry, backspace-to-previous-box behavior, an optional visual separator (for 6-digit codes), and error/helper text.

**Import**

```jsx
import { OTPInput } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| value | string | `''` | No | Current OTP value as a string of digits, one character per box. |
| onChange | func | `—` | Yes | Called with the updated OTP string whenever a digit is entered or removed. |
| length | number | `4` | No | Number of digit boxes to render. Intended for `4` or `6`; when `6`, a `-` separator is rendered after the 4th box. |
| size | string | `'md'` | No | Size of each digit box. One of `sm`, `md`, `lg`. |
| label | string | `—` | No | Label text rendered above the boxes. |
| helperText | string | `—` | No | Helper text shown below the boxes when there is no `error`. |
| error | string | `''` | No | Error message shown below the boxes; also applies red border/ring styling to every box. |
| disabled | bool | `false` | No | Disables all digit inputs and applies disabled styling. |
| name | string | `'otp'` | No | Name of a hidden input carrying the full code, for plain form posts. |
| id | string | generated | No | Base id; the label and message are linked to the group of boxes. |

**Example**

```jsx
<OTPInput
  value={otp}
  onChange={setOtp}
  length={6}
  label="Verification code"
/>
```

#### CircularProgressBar

A circular (ring) progress indicator built from an SVG `<circle>`, showing a percentage value and an optional label, in a fixed set of preset sizes.

**Import**

```jsx
import { CircularProgressBar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| size | string | `'md'` | No | Preset diameter/stroke/font-size combination. One of `xs`, `sm`, `md`, `lg`, `xl`. |
| percentage | number | `0` | No | Progress value (0–100) shown as text in the center and used to compute the filled arc length. |
| label | string | `''` | No | Optional caption shown alongside the percentage (below the ring for `xs`, overlaid above center for other sizes). |
| variant | string | `'primary'` | No | Color of the progress arc. Only `primary` is defined in the current implementation. |
| bgColor | string | `'stroke-gray-200'` | No | Tailwind `stroke-*` class for the background (track) circle. |
| className | string | `—` | No | Additional classes merged onto the root wrapping `<div>`. |

**Example**

```jsx
<CircularProgressBar size="md" percentage={72} label="Storage" />
```

#### ProgressBar

A horizontal linear progress bar with several ways to display the percentage value: inline next to the bar, as a tooltip above or below the fill position, or as text below the bar.

**Import**

```jsx
import { ProgressBar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| progress | number | `0` | No | Progress value; clamped to the 0–100 range before rendering. |
| variant | string | `'primary'` | No | Color of the filled bar and percentage text. Only `primary` is defined in the current implementation. |
| showPercentage | string | `'none'` | No | Where (if at all) to display the percentage text. One of `'none'`, `'inline-right'`, `'tooltip-top'`, `'tooltip-bottom'`, `'below-right'`. |
| className | string | `''` | No | Additional classes merged onto the root wrapping `<div>`. |

**Example**

```jsx
<ProgressBar progress={45} showPercentage="tooltip-top" />
```

#### SemiCircularProgressBar

A half-circle (gauge-style) progress indicator built from an SVG arc `<path>`, showing a percentage value and an optional label, in a fixed set of preset sizes.

**Import**

```jsx
import { SemiCircularProgressBar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| size | string | `'md'` | No | Preset diameter/stroke/font-size combination. One of `xs`, `sm`, `md`, `lg`, `xl`. |
| percentage | number | `0` | No | Progress value (0–100) shown as text inside the arc and used to compute the filled arc length. |
| label | string | `''` | No | Optional caption. Rendered inside the SVG above the percentage for non-`xs` sizes, or below the arc as a separate `<span>` for `xs`. |
| variant | string | `'primary'` | No | Color of the progress arc. Only `primary` is defined in the current implementation. |
| bgColor | string | `'stroke-gray-200'` | No | Tailwind `stroke-*` class for the background (track) arc. |
| className | string | `—` | No | Additional classes merged onto the root wrapping `<div>`. |

**Example**

```jsx
<SemiCircularProgressBar size="lg" percentage={60} label="Battery" />
```

#### Textarea

A labeled multi-line text field with color/variant styling and helper/error messaging below the field.

**Import**

```jsx
import { Textarea } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `—` | No | Label text rendered above the field, linked to the `<textarea>` with `htmlFor`. |
| id | string | generated | No | Id of the `<textarea>` (no longer derived from `name`). |
| name | string | `—` | No | Native `name` of the `<textarea>`. |
| placeholder | string | `—` | No | Native placeholder text. |
| value | string | `—` | No | Controlled value of the `<textarea>`. |
| onChange | func | `—` | No | Change handler passed straight through to the native `<textarea>`. |
| variant | string | `'primary'` | No | Color style of the field border/focus ring/messages. One of `primary`, `danger`. |
| disabled | bool | `false` | No | Disables the field and applies disabled styling. |
| error | string | `''` | No | Error message shown below the field (in place of `helperText`) and applies red border/ring styling. |
| helperText | string | `''` | No | Helper text shown below the field when there is no `error`. |
| rows | number | `4` | No | Native `rows` attribute controlling the field's visible height. |
| className | string | `''` | No | Additional classes merged onto the native `<textarea>`. |
| ref | ref | `—` | No | Forwarded to the native `<textarea>` (works with `react-hook-form`'s `register`). |
| ...props | — | — | No | Any other native `<textarea>` attributes (`onBlur`, `maxLength`, `defaultValue`, `required`, `aria-*`, ...) are spread onto it. |

**Example**

```jsx
<Textarea
  label="Comments"
  name="comments"
  placeholder="Add any additional notes"
  rows={5}
/>
```

### Molecules

Molecules are composed by combining atoms (and other primitives, such as Radix UI parts or `@tanstack/react-table`) into more complete, self-contained UI patterns like avatar groups, checkboxes, dropdowns, tables, modals, and navigation elements.

#### AvatarGroup

Renders a stack of overlapping avatars (images or initials derived from a name string), optionally collapsing extra avatars into a "+N" indicator and/or showing an "add" button at the end of the stack.

**Import**

```jsx
import { AvatarGroup } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| avatars | array of `{ name, imageUrl? }` or string | `[]` | No | Avatar entries. Objects render `imageUrl` (with `alt={name}`) or the name's initials. Strings are treated as image URLs only when they start with `http:`, `https:`, `data:`, `blob:` or `/`; any other string is a name. |
| size | string enum: `sm`, `md`, `lg` | `'md'` | No | Controls the diameter, border thickness, and text size of each avatar. |
| maxVisible | number | `5` | No | Maximum number of avatars shown before the rest are collapsed into a "+N" badge. |
| showMoreButton | bool | `true` | No | When `true` and there are more avatars than `maxVisible`, shows a "+N" badge for the remaining count. |
| showAddButton | bool | `false` | No | When `true`, renders a dashed circular button with a plus icon after the avatar stack. |
| onAddClick | function | `() => {}` | No | Click handler for the add button. Called with no documented arguments (the raw click event). |
| onMoreClick | `(event) => void` | `—` | No | When set, the "+N" indicator is a button that calls it (e.g. to open the full list). |
| addLabel | string | `labels.add` | No | Accessible name of the add button. |
| moreLabel | string | `labels.morePeople(n)` | No | Accessible name of the "+N" indicator. |
| className | string | `—` | No | Additional classes merged onto the root element. |

**Example**

```jsx
<AvatarGroup
  avatars={['https://i.pravatar.cc/100', 'Jane Doe', 'John Smith']}
  size="md"
  maxVisible={2}
  showAddButton
  onAddClick={() => console.log('add clicked')}
/>
```

#### AvatarWithInfo

Pairs an `Avatar` with a name and optional email/subtitle text, used for user identity rows in lists, headers, and menus.

**Import**

```jsx
import { AvatarWithInfo } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| size | string enum: `sm`, `md`, `lg`, `xl` | `'md'` | No | Controls both the avatar size (forwarded to `Avatar`) and the text sizes for the name/email. |
| userName | string | `''` | No | Display name rendered next to the avatar and passed through to `Avatar` for initials fallback. |
| email | string | `''` | No | Secondary line of text shown under the name; only rendered when non-empty. |
| ...avatarProps | object | `—` | No | Any other prop is spread onto the underlying `Avatar` atom (e.g. `imageUrl`, `showNotification`, `notificationColor`, `type`, `state`, `alt`, `showCompanyIcon`, `companyIcon`, `companyImageUrl`, `placeholderIcon`). |

**Example**

```jsx
<AvatarWithInfo
  size="sm"
  userName="Jese Leos"
  email="jese@example.com"
  imageUrl="https://i.pravatar.cc/100"
  showNotification
/>
```

#### BadgeGroup

An inline pill/badge that combines a label, an optional leading/trailing icon, and an optional embedded action button on either side of the label. Used for tags, statuses, or filter chips that also need a small inline action.

**Import**

```jsx
import { BadgeGroup } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `''` | No | Text shown in the badge. |
| icon | node | `—` | No | Icon element rendered next to the label. |
| iconPosition | string enum: `left`, `right` | `'left'` | No | Which side of the badge the `icon` appears on. |
| variant | string enum: `primary`, `success`, `warning`, `error`, `gray`, `blueGray`, `sky`, `blue`, `indigo`, `pink`, `rose`, `orange` | `'primary'` | No | Controls the badge's background/text color scheme. |
| size | string enum: `sm`, `md`, `lg` | `'md'` | No | Controls padding and font size of the badge and its embedded button. |
| showButton | bool | `false` | No | Whether to render the embedded action button. |
| buttonPosition | string enum: `left`, `right` | `'right'` | No | Which side of the label the embedded button appears on. |
| buttonLabel | node | `—` | No | Text shown on the embedded button (no default: pass translated text). |
| buttonIcon | node | `—` | No | Icon element rendered inside the embedded button. |
| buttonIconPosition | string enum: `left`, `right` | `'right'` | No | Which side of `buttonLabel` the `buttonIcon` appears on. |
| onButtonClick | `(event) => void` | `—` | No | Called when the embedded button is clicked. |

**Example**

```jsx
<BadgeGroup
  label="In review"
  variant="warning"
  size="md"
  showButton
  buttonLabel="Undo"
  buttonPosition="right"
/>
```

#### ChatMessage

A self-contained chat panel with a header (title/subtitle and optional "Messages"/"Participants" tabs), a scrollable message thread (with date dividers and file-attachment rendering), a participants list, and a message input with attach/emoji/send actions. It manages its own text-input and active-tab state internally.

**Import**

```jsx
import { ChatMessage } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| currentUser | string | `—` | No | Name used to determine which messages are rendered as "sent by me" (right-aligned, violet bubble) vs. others. |
| labels | object | `—` | No | Overrides for `messages`, `participants`, `messagePlaceholder`, `send`, `attach`, `emoji` (otherwise taken from `LabelsProvider`). |
| messages | array of object | `[]` | No | Each item: `{ id, name, message, time, dateString, avatar, attachment: { url, name, size } }`. `dateString` drives the "Today"/"Yesterday"/weekday date dividers; if `attachment` is present its `url`/`name`/`size` are rendered as a downloadable link instead of `message`. |
| onSend | function | `() => {}` | No | Called with the trimmed message string when the user submits the input (Enter key or send button). |
| chatTitle | string | `''` | No | Title text shown in the header. |
| chatSubtitle | string | `''` | No | Subtitle text shown under the title. |
| participants | array of object | `[]` | No | Each item: `{ name, email, imageUrl }`. Rendered in the "Participants" tab via `AvatarWithInfo`, and its length is shown as a count badge next to the "Participants" tab label. |
| showTabs | bool | `false` | No | When `true`, shows the "Messages" / "Participants" tab switcher in the header. |
| onAttach | function | `() => {}` | No | Click handler for the paperclip (attach) button. |
| onEmoji | function | `() => {}` | No | Click handler for the emoji button. |
| className | string | `''` | No | Additional classes merged onto the root container. |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the root `<div>`. |

**Example**

```jsx
<ChatMessage
  chatTitle="Team Chat"
  chatSubtitle="3 members"
  currentUser="You"
  showTabs
  messages={[
    { id: 1, name: 'Jane', message: 'Hey there!', time: '9:00 AM', dateString: '2026-09-16' },
  ]}
  participants={[{ name: 'Jane', email: 'jane@example.com' }]}
  onSend={(text) => console.log(text)}
/>
```

#### CheckBox

A single checkbox or radio input with a custom styled control (check mark, radio dot, or indeterminate dash), an optional label and description, and forwarded ref access to the underlying native input.

**Import**

```jsx
import { CheckBox } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| type | string enum: `checkbox`, `radio` | `'checkbox'` | No | Native input type; also determines which custom mark (tick vs. dot) is drawn and the control's shape (rounded vs. circular). |
| label | string | `—` | No | Primary label text shown next to the control. |
| description | string | `—` | No | Secondary helper text shown under the label. |
| name | string | `—` | No | Native `name` attribute of the input. |
| value | string | `—` | No | Native `value` attribute of the input. |
| checked | bool | `—` | No | Whether the input is checked (controlled). |
| onChange | function | `—` | No | Native `onChange` handler, called with the change event. |
| disabled | bool | `false` | No | Disables the input and dims/greys out the control. |
| id | string | `—` | No | Native `id`, also used as the wrapping `<label>`'s `htmlFor`. |
| indeterminate | bool | `false` | No | When `type="checkbox"`, sets the native `indeterminate` DOM property (via a `useEffect`) and renders a dash instead of a check mark. |
| size | string enum: `sm`, `md` | `'md'` | No | Controls the control, label, description, and icon sizing. |
| variant | string enum: `primary`, `secondary`, `tertiary` | `'primary'` | No | Controls the checked/hover/focus color scheme (violet, rose, or green). |
| className | string | `''` | No | Additional classes merged onto the visually-hidden native `<input>`. |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the native `<input>`. |

Forwards its ref to the underlying `<input>` element via `forwardRef`.

**Example**

```jsx
<CheckBox
  id="terms"
  label="Accept terms"
  description="You agree to our terms of service"
  checked={accepted}
  onChange={(e) => setAccepted(e.target.checked)}
  variant="primary"
/>
```

#### CheckBoxGroup

A card-style checkbox or radio item: a bordered, clickable card containing a label, optional helper label and description, an optional leading icon/avatar, and a check/radio control positioned on the left or right.

**Import**

```jsx
import { CheckBoxGroup } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| id | string | generated | No | Id of the native `<input>`; the visible label is linked to it. |
| type | string enum: `checkbox`, `radio` | `'checkbox'` | No | Determines the native input type, the drawn control shape/icon, and whether indeterminate state applies. |
| label | string | `—` | No | Primary label text. |
| name | string | `—` | No | Native `name` attribute of the input. |
| helperLabel | string | `—` | No | Small extra text rendered next to the label. |
| description | string | `—` | No | Secondary description text under the label. |
| iconholder | node | `—` | No | Icon element rendered as leading/trailing media (takes priority over `image`). |
| image | string | `—` | No | Image URL rendered via an `Avatar` (`size="xs"`) when `iconholder` is not provided. |
| checkboxPosition | string enum: `left`, `right` | `'right'` | No | Which side of the card the check/radio control is rendered on. |
| mediaPosition | string enum: `left`, `right` | `'left'` | No | Which side the icon/avatar media is rendered on. |
| checked | bool | `—` | No | Controlled checked state (use with `onChange`). |
| defaultChecked | bool | `false` | No | Initial checked state when uncontrolled. |
| indeterminate | bool | `false` | No | For `type="checkbox"`, renders a dash mark and indeterminate styling; also sets the native DOM `indeterminate` property. |
| onChange | `(event) => void` | `—` | No | Native `onChange` handler; read `event.target.checked`. |
| disabled | bool | `false` | No | Disables the card and greys it out. |
| size | string enum: `sm`, `md` | `'md'` | No | Controls control/label/description sizing. |
| variant | string enum: `primary`, `secondary` | `'primary'` | No | Controls the checked color scheme (violet vs. gray). |
| squareCheckbox | bool | `false` | No | For `type="checkbox"`, renders a square/rounded control instead of a circular one. |
| className | string | `—` | No | Additional classes merged onto the card `<div>`. |
| ref | ref | `—` | No | Forwarded to the native `<input>` (works with `react-hook-form`'s `register`). |
| ...props | object | `—` | No | Any other native `<input>` attributes (`name`, `value`, `required`, `onBlur`, `aria-*`, ...) are passed to the input. |

**Example**

```jsx
<CheckBoxGroup
  id="plan-basic"
  name="plan"
  type="radio"
  label="Basic plan"
  description="Great for individuals"
  checked={selected === 'basic'}
  onChange={() => setSelected('basic')}
/>
```

#### CardCheckboxWithHeader

A checkbox card with a distinct header row (icon, title, and the check control) separated from a body section (label, helper label, description, and an optional badge).

**Import**

```jsx
import { CardCheckboxWithHeader } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| id | string | generated | No | Id of the native `<input>`; the visible label is linked to it. |
| name | string | `—` | No | Native `name` attribute of the hidden checkbox input. |
| title | string | `''` | No | Text shown in the header row, next to the optional `icon`. |
| label | string | `''` | No | Main body text (rendered as a large heading-like line). |
| description | string | `''` | No | Secondary body text under `label`. |
| helperLabel | string | `''` | No | Extra inline text appended after `label`. |
| icon | node | `—` | No | Icon rendered in the header, before `title`. |
| badge | node or string | `—` | No | If a string, rendered as `<Badge {...badgeProps}>{badge}</Badge>`; if any other node, rendered as-is. |
| badgeProps | object | `{}` | No | Props spread onto the `Badge` atom when `badge` is a string. |
| checked | bool | `—` | No | Controlled checked state (use with `onChange`). |
| defaultChecked | bool | `false` | No | Initial checked state when uncontrolled. |
| indeterminate | bool | `false` | No | Renders a dash mark instead of a check, and sets the native DOM `indeterminate` property. |
| onChange | `(event) => void` | `—` | No | Native `onChange` handler; read `event.target.checked`. |
| disabled | bool | `false` | No | Disables the card and dims it. |
| shape | string (Tailwind class) | `'rounded-full'` | No | Tailwind class applied to the check control's shape (e.g. `rounded-full`, `rounded-md`). |
| size | string enum: `sm`, `md` | `'md'` | No | Controls title/label/description/icon sizing. |
| variant | string enum: `primary`, `secondary` | `'primary'` | No | Controls the checked/header/border color scheme (violet vs. gray). |
| className | string | `—` | No | Additional classes merged onto the card. |
| ref | ref | `—` | No | Forwarded to the native `<input>` (works with `react-hook-form`'s `register`). |
| ...props | object | `—` | No | Any other native `<input>` attributes (`name`, `value`, `required`, `onBlur`, `aria-*`, ...) are passed to the input. |

**Example**

```jsx
<CardCheckboxWithHeader
  id="addon-storage"
  title="Extra Storage"
  label="100GB"
  description="Additional cloud storage for your account"
  badge="Popular"
  checked={hasStorage}
  onChange={(e) => setHasStorage(e.target.checked)}
/>
```

#### PaymentCheckBoxCard

A checkbox card tailored for payment-method selection: an icon, title, description, optional helper text, and an inline "Edit" button, with the check control on the right.

**Import**

```jsx
import { PaymentCheckBoxCard } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| id | string | generated | No | Id of the native `<input>`; the visible label is linked to it. |
| name | string | `—` | No | Native `name` attribute of the hidden checkbox. |
| checked | bool | `—` | No | Controlled checked state (use with `onChange`). |
| defaultChecked | bool | `false` | No | Initial checked state when uncontrolled. |
| indeterminate | bool | `false` | No | Renders a dash mark instead of a check, and sets the native DOM `indeterminate` property. |
| onChange | `(event) => void` | `—` | No | Native `onChange` handler; read `event.target.checked`. |
| disabled | bool | `false` | No | Disables the card and dims it. |
| size | string enum: `sm`, `md` | `'md'` | No | Controls control and text sizing. |
| variant | string enum: `primary` | `'primary'` | No | Controls the checked color scheme; only `primary` is defined in `variantStyles`. |
| squareCheckbox | bool | `false` | No | Renders a square/rounded control instead of a circular one. |
| icon | node | `—` | No | Leading icon (e.g. a card-brand logo). |
| title | string | `—` | No | Title text, e.g. the card name. |
| description | string | `—` | No | Description text, e.g. masked card number. |
| helperText | string | `—` | No | Extra text shown next to the edit button (e.g. "Expires 12/26"). |
| buttonLabel | node | `—` | No | Label of the inline action button; the button is only rendered if `helperText` or `buttonLabel` is truthy. No default. |
| onButtonClick | `(event) => void` | `—` | No | Called when the inline button is clicked. The button sits outside the checkbox's label, so it never toggles the card or submits a form. |
| className | string | `—` | No | Additional classes merged onto the card `<div>`. |
| ref | ref | `—` | No | Forwarded to the native `<input>` (works with `react-hook-form`'s `register`). |
| ...props | object | `—` | No | Any other native `<input>` attributes (`name`, `value`, `required`, `onBlur`, `aria-*`, ...) are passed to the input. |

**Example**

```jsx
<PaymentCheckBoxCard
  id="card-visa"
  title="Visa ending in 4242"
  description="Expires 08/27"
  buttonLabel="Edit"
  checked={defaultCard === 'visa'}
  onChange={() => setDefaultCard('visa')}
  onButtonClick={() => openEditCard('visa')}
/>
```

#### ComboboxDropdown

A searchable/selectable combobox: a text input that opens a list of items on focus/click, supports client-side filtering by name/tag, optional in-list search, and renders each item as plain text, with an avatar, a generic user icon, or a status indicator dot.

**Import**

```jsx
import { ComboboxDropdown } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `''` | No | Label text shown above the combobox, linked to the input. |
| id | string | generated | No | Id of the input. |
| name | string | `—` | No | Name of a hidden input carrying the selected item's `name`, for plain form posts. |
| value | object or `null` | `—` | No | Controlled selected item. |
| onChange | `(item) => void` | `—` | No | Called with the selected item. |
| onBlur | `(event) => void` | `—` | No | Called when focus leaves the component. |
| required | bool | `false` | No | Marks the input as required. |
| placeholder | string | `labels.selectPlaceholder` | No | Placeholder text for the input. |
| searchPlaceholder | string | `labels.searchPlaceholder` | No | Fallback placeholder when `placeholder` is not set. |
| noResultsText | node | `labels.noResults` | No | Shown when the search matches nothing. |
| leftIcon | node | `null` | No | Icon rendered at the start of the input. |
| items | array of object | `[]` | No | Each item: `{ name, tag, disabled, url, statusColor }`. `name`/`tag` are used for filtering and display; `url` is used as the avatar image when `variant="avatar"`; `statusColor` is a Tailwind text-color class used as the status dot color when `variant="statusIndicator"`. |
| inputClassName | string | `''` | No | Additional classes appended to the input's container. |
| variant | string enum: `simple`, `avatar`, `userIcon`, `statusIndicator` | `'simple'` | No | Controls what leading visual is rendered per item (`simple` renders nothing extra). |
| hoverClass | string (Tailwind classes) | `'hover:bg-gray-100'` | No | Classes applied on hover to the trigger and list items. |
| focusClass | string (Tailwind classes) | `'focus:ring-2 focus:ring-violet-300'` | No | Classes applied on focus to the trigger. |
| disabledClass | string (Tailwind classes) | `'opacity-50 cursor-not-allowed'` | No | Classes applied when `disabled` is `true` or an individual item has `disabled: true`. |
| disabled | bool | `false` | No | Disables the whole combobox. |
| showTag | bool | `false` | No | When `true`, renders each item's `tag` next to its `name`. |
| defaultSelected | object | `null` | No | Initial selected item when uncontrolled, matching the `items` shape. |
| ref | ref | `—` | No | Forwarded to the text input. |

**Example**

```jsx
<ComboboxDropdown
  label="Assignee"
  variant="avatar"
  items={[
    { name: 'Jane Doe', tag: '@jane', url: 'https://i.pravatar.cc/100' },
    { name: 'John Smith', tag: '@john', url: 'https://i.pravatar.cc/101' },
  ]}
  searchable
/>
```

#### DataTableGrid

A data grid built on `@tanstack/react-table`. It includes:

- an optional title and description
- a global filter input and a rows-per-page select
- an optional `FilterPanel`
- sticky left/right column pinning and top/bottom row pinning
- striped rows, pagination, and loading and empty states

**Data modes**

- **Client (default)**: pass every row in `data`. Filtering, sorting and pagination happen in the browser, so use this only for small, fully loaded data sets.
- **Server** (`serverSide`, or the individual `manualPagination` / `manualFiltering` / `manualSorting` flags): pass only the current page in `data` and the total in `rowCount`. The grid does no filtering, sorting or slicing itself. It reports every change through `onPaginationChange`, `onGlobalFilterChange`, `onSortingChange` and `onFilterPanelSearch`, so you can query the server.

**Import**

```jsx
import { DataTableGrid } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| title | node | `—` | No | Heading above the table (the header is hidden when both title and description are empty). |
| description | node | `—` | No | Subtext under the title. |
| columns | array of object (`@tanstack/react-table` `ColumnDef`) | `—` | Yes | Passed directly to `useReactTable`. |
| data | array of object | `—` | Yes | All rows (client mode) or the current page (server mode). |
| filterColumnKey | array of string | `[]` | No | Column keys for the global filter (and its placeholder via `labels.filterBy`). |
| showFilterInput | bool | `true` | No | Shows the global filter input (only when `filterColumnKey` is non-empty). |
| showFilteration | bool | `true` | No | Shows the `FilterPanel` (name/email/status). |
| stripedRows | bool | `false` | No | Alternates background color on odd non-pinned rows. |
| enableRowPinning | bool | `false` | No | Passed to `useReactTable`. |
| leftpinnedColumnCount | number | `0` | No | Number of leading sticky columns. |
| rightPinnedColumnCount | number | `0` | No | Number of trailing sticky columns. |
| topPinnedRowCount | number | `0` | No | Number of leading rows pinned to the top. |
| bottomPinnedRowCount | number | `0` | No | Number of trailing rows pinned to the bottom. |
| serverSide | bool | `false` | No | Shorthand that turns on `manualPagination`, `manualFiltering` and `manualSorting`. |
| manualPagination | bool | `serverSide` | No | `data` is already one page; use with `rowCount`. |
| manualFiltering | bool | `serverSide` | No | Do not filter `data` locally. |
| manualSorting | bool | `serverSide` | No | Do not sort `data` locally. |
| rowCount | number | `—` | No | Total rows on the server (drives the page count with manual pagination). |
| pageSize | number | `10` | No | Initial rows per page. |
| pageSizeOptions | number[] | `[5, 10, 25, 50, 75, 100]` | No | Options of the rows-per-page select. |
| onPaginationChange | `({ pageIndex, pageSize }) => void` | `—` | No | Called when the page or page size changes (`pageIndex` is 0-based). |
| onGlobalFilterChange | `(value: string) => void` | `—` | No | Called when the filter input changes (resets to the first page). |
| onSortingChange | `(sorting: SortingState) => void` | `—` | No | Called when sorting changes. |
| onFilterPanelSearch | `(filters) => void` | `—` | No | If set, the `FilterPanel` values are sent here instead of being applied locally. |
| loading | bool | `false` | No | Shows a loading row (`role="status"`) and sets `aria-busy`. |
| emptyMessage | node | `labels.noResults` | No | Shown when there are no rows. |
| getRowId | `(row, index) => string or number` | `row.id`, else `row.email`, else JSON | No | Row id used for selection and pinning (converted to a string). |
| labels | object | `—` | No | Per-instance label overrides (see [Localization](#localization)). |

**Example (server-side)**

```jsx
const [query, setQuery] = useState({ pageIndex: 0, pageSize: 10, search: '' });
const { rows, total, isLoading } = useUsers(query); // your data fetching

<DataTableGrid
  serverSide
  data={rows}
  rowCount={total}
  loading={isLoading}
  columns={columns}
  filterColumnKey={['name', 'email']}
  onPaginationChange={(p) => setQuery((q) => ({ ...q, ...p }))}
  onGlobalFilterChange={(search) => setQuery((q) => ({ ...q, search, pageIndex: 0 }))}
/>
```

#### DataTable

A simpler HTML table that is not backed by `@tanstack/react-table`. It supports column definitions, optional row selection with an indeterminate "select all" checkbox, an optional per-row action column, striping, pagination, and loading and empty states.

**Data modes**

- **Client (default)**: pass every row in `items`; the table paginates in the browser. Use this only for small, fully loaded data sets.
- **Server** (`serverSide`): pass only the current page in `items` and the total in `totalItems`. `onPageChange(page)` asks you to fetch the next page. Combine it with a controlled `page` and `loading`.

Selection is tracked by row id (`getRowId`), so it survives page changes.

**Import**

```jsx
import { DataTable } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| items | array of object | `[]` | No | All rows (client mode) or the current page (server mode). |
| columns | array of object | `[]` | No | Each item: `{ accessor, header, render? }` where `accessor` is a row key, or `{ id, header, render }` for a computed column. `render(item)` is a custom cell renderer. |
| selectable | bool | `false` | No | Shows a checkbox column with per-row selection and a "select all" checkbox for the current page. |
| pageSize | number | `5` | No | Rows per page. |
| title | node | `—` | No | Heading above the table. |
| description | node | `—` | No | Subtext under the title. |
| actionColumn | object | `null` | No | Shape: `{ header, variant, menuLabel, getActions(item) }`. `variant` is `'menu'` (a `⋮` popover), `'ghost'` (labelled buttons) or `'icon'` (icon buttons whose accessible name is the action `label`). `getActions(item)` returns `{ label, icon, onClick }[]`. `header` defaults to `labels.actions`. |
| striped | bool | `false` | No | Alternates background color on odd rows. |
| serverSide | bool | `false` | No | `items` is already one page; no client slicing. |
| totalItems | number | `items.length` | No | Total rows on the server (server mode). |
| page | number | `—` | No | Controlled 1-based page. |
| onPageChange | `(page: number) => void` | `—` | No | Called when the page changes. |
| loading | bool | `false` | No | Shows a loading row and sets `aria-busy`. |
| emptyMessage | node | `labels.noResults` | No | Shown when there are no rows. |
| getRowId | `(item, index) => string or number` | `item.id ?? item.key ?? index` | No | Row id used for selection and React keys. |
| selectedRowIds | array | `—` | No | Controlled selection (row ids). |
| onSelectionChange | `(ids) => void` | `—` | No | Called with the selected row ids. |
| labels | object | `—` | No | Per-instance label overrides (see [Localization](#localization)). |

**Example (server-side)**

```jsx
<DataTable
  serverSide
  items={pageRows}
  totalItems={total}
  page={page}
  onPageChange={setPage}
  loading={isLoading}
  pageSize={20}
  columns={[{ accessor: 'name', header: t('name') }]}
  actionColumn={{ getActions: (item) => [{ label: t('edit'), icon: <Pencil />, onClick: () => edit(item) }] }}
/>
```

#### Dropdowns

A generic dropdown/menu panel: a list of items with optional checkboxes, leading icons, trailing counts/shortcuts, dividers, and an optional header (string or custom node). Manages its own internal checked-state array when `withCheckbox` is used. Rendered as a `role="menu"` with keyboard support (Arrow / Home / End / type-ahead; Escape calls `onClose`).

**Import**

```jsx
import { Dropdowns } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| items | array of object | `[]` | No | Each item: `{ label, icon, checked, count, shortcut, disabled }`. `label` is the item text; `icon` is shown when `withIcons` is true; `count` shown when `withCount` is true; `shortcut` shown when `withShortcuts` is true; `checked` seeds the initial checkbox state. |
| withDivider | bool | `false` | No | Renders a divider `<hr>` after every 3rd item and before the last item. |
| withIcons | bool | `false` | No | Shows each item's `icon` (if present). |
| withCheckbox | bool | `false` | No | Items become `menuitemcheckbox`es with a drawn check mark; activating one toggles it instead of directly firing `onSelect`. |
| withHeader | string or node | `''` | No | If a string, rendered as a bold header line; if any other node, rendered as-is; falsy values render no header. |
| withShortcuts | bool | `false` | No | Shows each item's `shortcut` text on the right. |
| withCount | bool | `false` | No | Shows each item's `count` on the right (only when `count !== undefined`). |
| onSelect | function | `() => {}` | No | Called with the selected item object when a row is clicked (without `withCheckbox`), or with `{ ...item, checked }` when a checkbox is toggled. |
| onClose | `() => void` | `—` | No | Called when Escape is pressed inside the menu. |
| autoFocus | bool | `false` | No | Focuses the first enabled item on mount (use when the menu opens from a button). |
| ariaLabel | string | `—` | No | Accessible name of the menu. |
| ariaLabelledBy | string | `—` | No | Id of an element naming the menu. |
| className | string | `—` | No | Additional classes merged onto the root `<div>`. |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the root `<div>`. |

**Example**

```jsx
<Dropdowns
  withHeader="Actions"
  withDivider
  withIcons
  withShortcuts
  items={[
    { label: 'New File', icon: <FileIcon />, shortcut: '⌘N' },
    { label: 'Logout', icon: <LogOut />, shortcut: '⌘Q' },
  ]}
  onSelect={(item) => console.log(item)}
/>
```

#### DropdownSelect

A single-select dropdown button: click to open a list of items, optionally search/filter them, select one (rendered back on the trigger), and clear the selection with an "X" button. Follows the WAI-ARIA select-only combobox pattern (Arrow / Home / End / Enter / Space / Escape and type-ahead). Each item can render as plain text, with an avatar, a generic user icon, or a status dot.

**Import**

```jsx
import { DropdownSelect } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `—` | No | Label text shown above the dropdown; it names the trigger. |
| id | string | generated | No | Id of the trigger button. |
| name | string | `—` | No | Name of a hidden input carrying the selected item's `name`, for plain form posts. |
| value | object or `null` | `—` | No | Controlled selected item. |
| onBlur | `(event) => void` | `—` | No | Called when focus leaves the component. |
| required | bool | `false` | No | Sets `aria-required` on the trigger and `required` on the hidden input. |
| clearable | bool | `true` | No | Shows the clear button when an item is selected. |
| clearLabel | string | `labels.clear` | No | Accessible name of the clear button. |
| items | array of object | `[]` | No | Each item: `{ name, tag, disabled, url, statusColor }`, same shape as `ComboboxDropdown`. |
| variant | string enum: `default`, `primary`, `secondary`, `destructive` | `'primary'` | No | Controls the trigger button's border/focus color scheme. |
| type | string enum: `avatar`, `userIcon`, `statusIndicator` (or `''`) | `''` | No | Controls the leading visual rendered for the selected item and each list item. |
| onChange | function | `—` | No | Called with the selected item object, or `null` when cleared. |
| placeholder | string | `labels.selectPlaceholder` | No | Text shown on the trigger when nothing is selected. |
| searchPlaceholder | string | `labels.searchPlaceholder` | No | Placeholder / accessible name of the search box. |
| noResultsText | node | `labels.noResults` | No | Shown when the search matches nothing. |
| placeholderIcon | node | `<Search className="size-5" />` | No | Icon shown next to the placeholder text when `showPlaceholderIcon` is `true`. |
| showPlaceholderIcon | bool | `false` | No | Whether to show `placeholderIcon` next to the placeholder. |
| defaultSelected | object | `null` | No | Initial selected item when uncontrolled (also restored on form reset). |
| ref | ref | `—` | No | Forwarded to the trigger `<button>`. |
| disabled | bool | `false` | No | Disables opening the dropdown. |
| disabledClass | string (Tailwind classes) | `'opacity-50 cursor-not-allowed'` | No | Classes applied to the trigger when `disabled`, and to individual list items with `disabled: true`. |
| className | string | `''` | No | Additional classes appended to the root wrapper's class string. |
| showTag | bool | `false` | No | When `true`, shows each item's `tag` next to its `name`. |
| searchable | bool | `false` | No | When `true`, shows a search input inside the open dropdown panel. |

**Example**

```jsx
<DropdownSelect
  label="Owner"
  type="avatar"
  items={[{ name: 'Jane Doe', url: 'https://i.pravatar.cc/100' }]}
  onChange={(item) => console.log(item)}
  searchable
/>
```

#### InputWithDropDown

A text input that can be combined with a native `<select>` attached to its left or right edge (e.g. a currency or unit picker next to a numeric field), plus optional leading/trailing icons, error and helper text, and size/variant styling.

**Import**

```jsx
import { InputWithDropDown } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `—` | No | Label text shown above the field. |
| name | string | `—` | No | Native `name` of the text input. |
| id | string | generated | No | Id of the text input; the label, helper and error text are linked to it. |
| type | string | `'text'` | No | Native input `type` (e.g. `text`, `number`, `email`). |
| placeholder | string | `—` | No | Native input placeholder. |
| value | string | `—` | No | Controlled input value. |
| onChange | function | `—` | No | Native `onChange` handler. |
| leftIcon | node | `—` | No | Icon rendered before the input (and before an attached dropdown, if the dropdown has no `rightIcon`). |
| rightIcon | node | `—` | No | Icon rendered after the input. When both `dropdown` and `rightIcon` are set, the dropdown is placed on the left instead. |
| dropdown | object | `—` | No | Shape: `{ options, name?, value?, defaultValue?, onChange?(value), label? }` where `options` is an array of strings rendered as `<option>`s, `value`/`onChange` make the select controlled, and `label` is its accessible name (default `labels.unit`). Renders an attached native `<select>` on the left (if `rightIcon` is also set) or the right (otherwise). |
| error | string | `—` | No | Error message shown below the field; also applies destructive border/ring styling. |
| helperText | string | `—` | No | Helper text shown below the field when there is no `error`. |
| className | string | `—` | No | Additional classes merged onto the root wrapper. |
| disabled | bool | `false` | No | Disables the input, the attached dropdown, and dims the field. |
| size | string enum: `sm`, `default`, `lg` | `'default'` | No | Controls field height, padding, and text size. |
| variant | string enum: `default`, `primary`, `secondary`, `destructive` | `'default'` | No | Controls the field's background/border/focus color scheme. |
| ref | ref | `—` | No | Forwarded to the text `<input>`. |
| ...props | — | — | No | Any other native `<input>` attributes (`onBlur`, `required`, `aria-*`, ...) are spread onto the text input. |

Declares PropTypes matching the table above (`name` and `dropdown.name`/`dropdown.options` are marked required).

**Example**

```jsx
<InputWithDropDown
  label="Amount"
  name="amount"
  type="number"
  placeholder="0.00"
  value={amount}
  onChange={(e) => setAmount(e.target.value)}
  dropdown={{ name: 'currency', defaultValue: 'USD', options: ['USD', 'EUR', 'GBP'] }}
/>
```

#### Modal

An accessible confirmation/alert dialog built on Radix Dialog and rendered in a portal.

- **Accessibility**: `role="dialog"`, `aria-modal="true"`, `aria-labelledby` (the title) and `aria-describedby` (the description). It traps focus, closes on Escape and returns focus to the trigger on close.
- **Content**: an icon, a title, a description, an optional checkbox and primary/secondary actions.
- **Layouts**: `default` (stacked) or `inline` (icon beside the content).

It has no built-in text.

**Import**

```jsx
import { Modal } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| isOpen | bool | `false` | Yes | Whether the dialog is open. |
| onClose | function | `—` | No | Called on Escape, on overlay click (when enabled), and as the secondary button's fallback `onClick`. |
| title | node | `—` | Yes | Dialog title; also its accessible name. |
| description | node | `—` | No | Dialog body; also its accessible description. |
| textAlign | string enum: `center`, `left` | `'center'` | No | Text alignment in the `default` layout. |
| variant | string enum: `primary`, `warning`, `danger` | `'primary'` | No | Icon badge color; forwarded as the primary button's `variant`. |
| iconPosition | string enum: `center`, `left` | `'center'` | No | Icon alignment in the `default` layout. |
| layout | string enum: `default`, `inline` | `'default'` | No | `inline` places the icon beside the content. |
| icon | node | `!` | No | Content of the decorative icon badge. |
| showCheckbox | bool | `false` | No | Shows a checkbox (needs `checkboxLabel`). |
| checkboxLabel | node | `—` | No | Label of that checkbox. |
| onCheckboxChange | function | `—` | No | Native `onChange` handler for that checkbox. |
| primaryAction | object | `—` | No | `{ label, onClick }`; hidden if `label` is empty. |
| secondaryAction | object | `—` | No | `{ label, onClick }`; hidden if `label` is empty; falls back to `onClose`. |
| closeOnEscape | bool | `true` | No | Close when Escape is pressed. |
| closeOnOverlayClick | bool | `false` | No | Close when the overlay is clicked. |
| className | string | `—` | No | Extra classes for the dialog panel. |

**Example**

```jsx
<Modal
  isOpen={isOpen}
  onClose={() => setIsOpen(false)}
  title={t('deleteItem.title')}
  description={t('deleteItem.body')}
  variant="danger"
  primaryAction={{ label: t('delete'), onClick: handleDelete }}
  secondaryAction={{ label: t('cancel') }}
/>
```

#### Navbar

A top navigation bar with an optional theme toggle, a notification bell and a user avatar with a dropdown menu.

The host app controls theming. Navbar never reads or writes `document.body` or `documentElement`. Pass the current `theme`. Clicking the toggle calls `onThemeToggle(nextTheme)`, so you can apply the change with your own theming method. The toggle only renders when `onThemeToggle` is provided.

**Import**

```jsx
import { Navbar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| className | string | `''` | No | Additional classes merged onto the root `<nav>`. |
| theme | `'light'` or `'dark'` | `'light'` | No | Current theme (drives the toggle icon and `aria-pressed`). |
| onThemeToggle | `(nextTheme) => void` | `—` | No | Called with the requested theme. The toggle is hidden when omitted. |
| user | `{ name, email?, imageUrl? }` | `—` | No | Signed-in user; the avatar menu is hidden when omitted. |
| menuItems | array of object | `[]` | No | Items of the user menu (same shape as `Dropdowns` items). |
| onMenuSelect | `(item) => void` | `—` | No | Called with the selected menu item. |
| showNotifications | bool | `true` | No | Shows the notification bell. |
| showNotificationDot | bool | `false` | No | Shows the unread dot on the bell. |
| onNotificationsClick | function | `—` | No | Click handler of the bell. |
| labels | object | `—` | No | `{ navigation, themeToggle, notifications, userMenu }` accessible names (default from `LabelsProvider`). |

**Example**

```jsx
<Navbar
  theme={theme}
  onThemeToggle={(next) => setTheme(next)} // e.g. your ThemeProvider / next-themes
  user={{ name: user.name, email: user.email, imageUrl: user.avatar }}
  menuItems={[{ label: t('logout'), icon: <LogOut className="size-4" /> }]}
  onMenuSelect={handleMenu}
/>
```

#### Pagination

A three-column (previous / page numbers / next) pagination control with truncated page-number ranges (showing ellipses for large page counts) and a choice of button style, color, and shape.

**Import**

```jsx
import { Pagination } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| totalPages | number | `10` | No | Total number of pages. |
| currentPage | number | `1` | No | Currently active page (1-indexed). |
| onPageChange | function | `—` | No | Called with the target page number when a page button, or the prev/next button, is clicked. |
| color | string enum: `primary` | `'primary'` | No | Controls the active page number's color scheme; only `primary` is defined in `colorStyles`. |
| arrowStyle | string enum: `ghost`, `outline`, `arrows-only` | `'ghost'` | No | Controls the prev/next button styling; `arrows-only` hides the `prevLabel`/`nextLabel` text and shows only the arrow icons. |
| shape | string enum: `square`, `circle` | `'square'` | No | Shape of the page-number buttons. |
| prevLabel | string | `labels.previous` | No | Text label for the previous button (hidden when `arrowStyle="arrows-only"`; then used as its accessible name). |
| nextLabel | string | `labels.next` | No | Text label for the next button (hidden when `arrowStyle="arrows-only"`; then used as its accessible name). |
| ariaLabel | string | `labels.pagination` | No | Accessible name of the pagination `<nav>`. |
| className | string | `''` | No | Additional classes merged onto the root grid container. |

**Example**

```jsx
<Pagination
  totalPages={12}
  currentPage={page}
  onPageChange={setPage}
  arrowStyle="outline"
  shape="circle"
/>
```

#### PaginationGroup

A single connected button-group pagination control (all buttons share one bordered, divided container), with configurable alignment, a text/arrow/text+arrow button style, and truncated page-number ranges.

**Import**

```jsx
import { PaginationGroup } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| currentPage | number | `—` | No | Currently active page (1-indexed). |
| totalPages | number | `—` | No | Total number of pages; when `<= 7` all page numbers are shown, otherwise a truncated range with `...` is shown. |
| onPageChange | function | `—` | No | Called with the target page number when a page or prev/next button is clicked. |
| alignment | string enum: `left`, `center`, `right` | `'center'` | No | Horizontal alignment of the button group within its container. |
| buttonStyle | string enum: `text`, `arrow`, `text+arrow` | `'text+arrow'` | No | `text` shows only `prevLabel`/`nextLabel`; `arrow` shows only arrow icons; `text+arrow` shows both. |
| color | string enum: `primary`, `secondary`, `tertiary` | `'primary'` | No | Controls the active page button and group border color scheme. |
| prevLabel | string | `labels.previous` | No | Text for the previous button (used when `buttonStyle` includes text). |
| nextLabel | string | `labels.next` | No | Text for the next button (used when `buttonStyle` includes text). |
| ariaLabel | string | `labels.pagination` | No | Accessible name of the pagination `<nav>`. |
| className | string | `''` | No | Additional classes merged onto the root `<div>`. |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the root `<div>`. |

**Example**

```jsx
<PaginationGroup
  currentPage={page}
  totalPages={9}
  onPageChange={setPage}
  buttonStyle="text+arrow"
  color="secondary"
/>
```

#### PaginationInfoBar

A "Page X of Y" indicator combined with previous/next buttons, arranged according to one of four layouts (`top`, `center`, `split`, `mobile`).

**Import**

```jsx
import { PaginationInfoBar } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| totalPages | number | `1` | No | Total number of pages, shown in the "Page X of Y" text. |
| currentPage | number | `1` | No | Currently active page, shown in the "Page X of Y" text. |
| onPageChange | function | `—` | No | Called with the clamped target page number (`Math.max`/`Math.min` against `1`/`totalPages`) when prev/next is clicked. |
| variant | string enum: `ghost`, `outline`, `arrows-only` | `'ghost'` | No | Controls prev/next button styling; `arrows-only` renders only the arrow icons (no text). |
| layout | string enum: `top`, `center`, `split`, `mobile` | `'top'` | No | Controls the relative placement of the page text and the prev/next buttons. |
| prevLabel | string | `labels.previous` | No | Text for the previous button (hidden when `variant="arrows-only"`; then used as its accessible name). |
| nextLabel | string | `labels.next` | No | Text for the next button (hidden when `variant="arrows-only"`; then used as its accessible name). |
| pageInfoLabel | `(page, total) => string` | `labels.pageInfo` | No | Builds the "Page X of Y" text. |
| ariaLabel | string | `labels.pagination` | No | Accessible name of the pagination `<nav>`. |
| className | string | `''` | No | Additional classes merged onto the root `<div>`. |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the root `<div>`. |

**Example**

```jsx
<PaginationInfoBar
  currentPage={page}
  totalPages={5}
  onPageChange={setPage}
  layout="split"
  variant="outline"
/>
```

#### SocialMediaButton

A single social-login/share button with a preset color scheme per provider, an icon, and an optional visible label (falling back to an icon-only square button when there is no label or `showLabel` is `false`).

**Import**

```jsx
import { SocialMediaButton } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| icon | node | `—` | No | Icon element rendered inside the button. |
| label | string | `—` | No | Text label rendered next to the icon (only shown when `showLabel` is also `true`). |
| variant | string enum: `google`, `facebook`, `apple`, `twitter`, `figma`, `dribble` | `''` | No | Selects the provider's color scheme. An unrecognized/empty value results in no variant classes being applied. |
| showLabel | bool | `true` | No | Whether to render `label` (and switch from icon-only to icon+text sizing). |
| onClick | function | `—` | No | Native click handler. |
| disabled | bool | `false` | No | Disables the button and dims it. |
| className | string | `''` | No | Additional classes merged onto the `<button>`. |
| ref | ref | `—` | No | Forwarded to the `<button>`. |
| ...props | object | `—` | No | Any other native HTML button attributes are passed through to the `<button>`. When `showLabel` is `false`, `label` becomes the button's `aria-label`. |

**Example**

```jsx
<SocialMediaButton
  variant="google"
  icon={<GoogleIcon />}
  label="Continue with Google"
  onClick={handleGoogleLogin}
/>
```

#### Stepper

A horizontal (desktop) / stacked (mobile) progress stepper rendered as an ordered list of linked steps, each showing a label, a checkmark when done, a description, and a chevron-style connector between steps.

**Import**

```jsx
import { Stepper } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| steps | array of object | `—` | Yes | Each item: `{ id: number, label: string, description?: string, href?: string, status?: 'done' \| 'active' \| 'inactive' }`. `href` is used as the step link's `href`; `status` drives text color and whether a checkmark icon is shown. Declared required via PropTypes, with `id` and `label` required on each step. |
| ariaLabel | string | `labels.progress` | No | Accessible name of the stepper `<nav>`. |

**Example**

```jsx
<Stepper
  steps={[
    { id: 1, label: 'Account', description: 'Create your account', status: 'done', href: '#' },
    { id: 2, label: 'Profile', description: 'Add your details', status: 'active', href: '#' },
    { id: 3, label: 'Review', description: 'Confirm and finish', status: 'inactive', href: '#' },
  ]}
/>
```

#### Tabs

Responsive tabs: a native `<select>` on mobile and an accessible tab list on desktop. The desktop list follows the WAI-ARIA tabs pattern:

- `role="tablist"` / `role="tab"`, with `aria-selected`, `aria-controls` and a roving `tabindex`.
- ArrowLeft / ArrowRight move between tabs and activate them; Home / End jump to the first / last tab.
- Each tab can carry a badge.

Render the content of each tab in a `TabPanel` (`role="tabpanel"`, `aria-labelledby`).

**Import**

```jsx
import { Tabs, TabPanel, getTabId } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| tabs | array of object | `—` | Yes | Each item: `{ name, label?, current?, disabled?, badge?, badgeProps?, id?, panelId? }`. `name` is the value passed to `onChange`; `label` is the visible (translated) text and defaults to `name`; `panelId` is the id of the matching `TabPanel`; `id` is the tab's DOM id (generated if omitted). |
| onChange | function | `—` | No | Called with the selected tab's `name`. |
| ariaLabel | string | `—` | No | Accessible name of the tab list (or use `ariaLabelledBy`). |
| ariaLabelledBy | string | `—` | No | Id of an element labelling the tab list. |
| id | string | auto | No | Base id for generated tab ids (`getTabId(id, name)`). |
| variant | string enum: `outline`, `filled` | `'outline'` | No | Active/inactive styling. |
| size | string enum: `sm`, `md` | `'md'` | No | Padding/text size. |
| color | string enum: `primary`, `secondary` | `'primary'` | No | Color scheme. |
| className | string | `—` | No | Additional classes on the root `<div>`. |
| badgeComponent | component | `Badge` | No | Component used to render `badge`. |
| ...props | object | `—` | No | Passed through to the root `<div>`. |

`TabPanel` props: `id` (required), `tabId` (required; the id of the tab that controls it), `hidden`, plus any `<div>` attribute.

**Example**

```jsx
<Tabs
  id="settings"
  ariaLabel={t('settings.sections')}
  tabs={[
    { name: 'overview', label: t('overview'), current: tab === 'overview', panelId: 'panel-overview' },
    { name: 'activity', label: t('activity'), current: tab === 'activity', panelId: 'panel-activity', badge: 3 },
  ]}
  onChange={setTab}
/>
<TabPanel id="panel-overview" tabId={getTabId('settings', 'overview')} hidden={tab !== 'overview'}>…</TabPanel>
<TabPanel id="panel-activity" tabId={getTabId('settings', 'activity')} hidden={tab !== 'activity'}>…</TabPanel>
```

#### Toast

A notification card with a colored icon badge (by type), a title, a description and a close button. Use it on its own, or through the built-in central toast system (`ToastProvider` + `useToast`), which handles the queue, showing and hiding, timers and stacking.

- `open` shows or hides the toast. `duration` (ms) dismisses it automatically through `onClose`; the timer pauses while the toast is hovered or focused.
- Errors and warnings use `role="alert"`; other types use `role="status"`.
- It has no built-in text: pass `title`, `description` and `closeLabel` (or set `labels.close`).

**Import**

```jsx
import { Toast, ToastProvider, useToast } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| type | string enum: `primary`, `success`, `warning`, `error` | `'primary'` | No | Color scheme and live-region politeness. |
| title | node | `—` | No | Bold title text. |
| description | node | `—` | No | Body text under the title. |
| icon | node | `—` | No | Decorative icon inside the colored badge. |
| open | bool | `true` | No | Shows / hides the toast. |
| duration | number or `null` | `null` | No | Auto-dismiss delay in ms (calls `onClose`); `null` disables the timer. |
| onClose | function | `—` | No | Called by the close button and the timer. The close button only renders when this is set. |
| closeLabel | string | `labels.close` | No | Accessible name of the close button. |
| showClose | bool | `true` | No | Set to `false` to hide the close button even when `onClose` is set. |
| className | string | `''` | No | Additional classes on the root element. |

**ToastProvider props**

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| duration | number or `null` | `5000` | Default auto-dismiss delay in ms. |
| maxToasts | number | `3` | Maximum number of toasts shown at once. |
| position | `top-right`, `top-left`, `bottom-right`, `bottom-left`, `top-center`, `bottom-center` | `top-right` | Where the toast stack appears. |
| closeLabel | string | `labels.close` | Accessible name of each close button. |
| regionLabel | string | `—` | Accessible name of the toast region. |
| className | string | `—` | Additional classes on the toast region. |

**`useToast()`** returns `{ toast(options) => id, dismiss(id?), toasts }`. `options` accepts the Toast props (except `open`) plus an optional `id`.

**Example**

```jsx
// once, near the root
<ToastProvider closeLabel={t('close')} regionLabel={t('notifications')}>
  <App />
</ToastProvider>

// anywhere below
const { toast } = useToast();
toast({ type: 'success', title: t('saved'), description: t('saved.body'), duration: 4000 });
```

#### Toggle

A styled checkbox rendered as an on/off switch, with an optional label and description and both controlled (`checked`) and uncontrolled (`defaultChecked`) usage.

**Import**

```jsx
import { Toggle } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | string | `—` | No | Label text shown next to the switch. |
| description | string | `—` | No | Secondary text shown under the label. |
| color | string enum: `primary` | `'primary'` | No | Controls the checked-state track color; only `primary` is defined in `COLOR_CLASSES`. |
| size | string enum: `sm`, `md`, `lg` | `'md'` | No | Controls the track/thumb dimensions and label/description text size. |
| checked | bool | `—` | No | Controlled checked state of the underlying checkbox. |
| onChange | function | `—` | No | Native `onChange` handler. |
| disabled | bool | `false` | No | Disables the switch and dims it. |
| name | string | `—` | No | Native `name` attribute. |
| id | string | `—` | No | Native `id` attribute. |
| defaultChecked | bool | `—` | No | Initial checked state for uncontrolled usage. |
| className | string | `—` | No | Additional classes merged onto the root `<label>`. |
| ref | ref | `—` | No | Forwarded to the underlying `<input type="checkbox" role="switch">` (works with `react-hook-form`'s `register`). |
| ...props | object | `—` | No | Any other native HTML attributes are passed through to the underlying `<input type="checkbox">`. |

**Example**

```jsx
<Toggle
  label="Enable notifications"
  description="Receive email updates"
  checked={enabled}
  onChange={(e) => setEnabled(e.target.checked)}
/>
```

#### Tooltip

An accessible tooltip that wraps its trigger (`children`). The bubble has `role="tooltip"` and the trigger points to it with `aria-describedby`. It opens on hover **and** on keyboard focus, and closes on mouse leave, blur or Escape. The trigger should be focusable, for example a `<button>`.

**Import**

```jsx
import { Tooltip } from 'react-atomic-design-system';
```

**Props**

| Prop | Type | Default | Required | Description |
| --- | --- | --- | --- | --- |
| label | node | `—` | Yes | Bold text shown in the tooltip. |
| description | node | `—` | No | Additional text under `label`. |
| arrow | string enum: `top-center`, `bottom-center`, `bottom-left`, `bottom-right`, `right`, `left`, `none`, `auto` | `'auto'` | No | Position of the arrow. `'auto'` applies no position class. |
| variant | string enum: `primary`, `secondary`, `tertiary` | `'primary'` | No | Color scheme. |
| alwaysVisible | bool | `false` | No | Always show the tooltip. |
| className | string | `—` | No | Additional classes on the wrapper. |
| id | string | auto | No | Id of the tooltip element. |
| children | node | `—` | Yes | The trigger. A single element child receives `aria-describedby` directly. |

**Example**

```jsx
<Tooltip label={t('save')} description={t('save.hint')} arrow="top-center">
  <button type="button">{t('save')}</button>
</Tooltip>
```

## Peer dependencies

| Package | Version |
| --- | --- |
| `react` | `^18.0.0 \|\| ^19.0.0` |
| `react-dom` | `^18.0.0 \|\| ^19.0.0` |
| `@tanstack/react-table` | `^8.21.0` (needed for `DataTableGrid`) |

All other runtime dependencies (Radix UI, Lucide icons, date-fns, etc.) are installed automatically. Node 18 or newer is required to build.

## License

MIT
