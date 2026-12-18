# Changelog

All notable changes to `react-atomic-design-system`. Versions follow [semver](https://semver.org/); before 1.0, a minor version may contain breaking changes, which are listed under **Changed**.

## 0.5.0

Fixes the bugs found in the 0.4.0 audit: forms, keyboard access, React 18 refs, types and packaging. See [Migrating from 0.4.x](./README.md#migrating-from-04x).

### Changed (check when upgrading)

- `Button` defaults to `type="button"`; pass `type="submit"` to submit a form.
- `@tanstack/react-table` is now a **peer dependency** (`^8.21.0`). Install it yourself if you use `DataTableGrid`.
- Checkbox cards (`CheckBoxGroup`, `CardCheckboxWithHeader`, `PaymentCheckBoxCard`): `...rest` goes to the native `<input>` instead of the card wrapper. `checked` no longer defaults to `false`, so the cards work uncontrolled.
- `Badge`: with `onClose`, the badge no longer hides itself; the parent removes it.
- `AvatarGroup`: a string is an image URL only if it starts with `http:`, `https:`, `data:`, `blob:` or `/`.
- `ComboboxDropdown`: removed `searchable`, `showSecondaryText` and `showRightAvatar`; the input filters directly.
- `Dropdowns`: renders a `role="menu"` of `<button>`s; `withCheckbox` draws its check mark instead of nesting a `CheckBox`.
- `Input`: removed the unused `as` prop.
- `Textarea`: the id comes from `id` (or is generated), not from `name`; no forced empty `placeholder`.
- `CalendarDatePicker`: the trigger id is generated instead of the hardcoded `"date"`.
- Package layout: one file per module in `dist/esm` and `dist/cjs`; `main`/`module` updated. Imports from the package name are unchanged.

### Fixed

- **Forms**
  - `forwardRef` on `Button`, `Input`, `Textarea`, `Toggle`, `SocialMediaButton`, `InputWithDropDown`, `ComboboxDropdown`, `DropdownSelect` and the three checkbox cards: refs work on React 18, and `react-hook-form`'s `register()` shows defaults and submits values.
  - `Textarea` forwards every native prop (`onBlur`, `maxLength`, `defaultValue`, `required`, `aria-*`).
  - Checkbox cards can be checked when uncontrolled; new `defaultChecked`; no read-only-field warning.
  - `ComboboxDropdown`: new `value`, `onChange`, `name` (hidden input), `id`, `onBlur`, `required`.
  - `DropdownSelect`: new `value`, `name` (hidden input), `id`, `onBlur`, `required`, `clearable`, `clearLabel`; form reset restores the default.
  - `InputWithDropDown`: the unit select can be controlled (`dropdown.value` / `dropdown.onChange`).
  - `Badge`: new `onClose` and `closeLabel`.
  - `AvatarGroup`: `{ name, imageUrl }` items, `onMoreClick`, `addLabel`, `moreLabel`, `className`.
  - `BadgeGroup`: new `onButtonClick`.
  - No internal button submits a surrounding form (`AvatarGroup`, `BadgeGroup`, `PaymentCheckBoxCard` Edit, `Modal` actions, `Chat`, sidebar).
  - `PaymentCheckBoxCard`: the Edit button is outside the label and no longer toggles the card.
  - `Input`: error text is red, has an id and `role="alert"`; `fixedRightText` renders.
- **Accessibility**
  - `Input`, `Textarea`, `InputWithDropDown`: label linked with `htmlFor`; `aria-invalid` and `aria-describedby` on error / helper text.
  - `DropdownSelect`: WAI-ARIA select-only combobox with full keyboard support.
  - `ComboboxDropdown`: WAI-ARIA editable combobox with list autocomplete.
  - `Dropdowns`: `role="menu"`, `menuitem` / `menuitemcheckbox`, roving focus, Escape calls the new `onClose`; new `autoFocus`, `ariaLabel`, `ariaLabelledBy`. `Navbar`'s user menu uses them and returns focus to its button.
  - `OTPInput`: named group and digit boxes, paste fills every box, `autoComplete="one-time-code"`, arrow-key navigation; new `id`.
  - Accessible names for the `InputWithDropDown` select, `CalendarDatePicker` month / year selects and both date pickers' popovers, the `Badge` close button, `AvatarGroup` add / "+N", icon-only `SocialMediaButton`, and the `Tabs` mobile `<select>`.
  - `Button` warns in development when icon-only without an `aria-label`.
  - `Modal`: `aria-modal="true"`, and focus returns to the previously focused element on close.
  - `Avatar`: no longer a tab stop; initials have `role="img"` with the name.
  - `ChatMessage`: no empty heading when `chatTitle` is not set.
- **Types**
  - Forward-ref components are typed with `ref` (`ForwardRefExoticComponent<... & RefAttributes<Element>>`).
  - `DataTableColumn` checks `accessor` against the row keys; computed columns use `{ id, header, render }`.
  - `DataTableGrid` accepts `createColumnHelper()` columns (`GridColumnDef<T>`); `getRowId` returns `string | number`.
  - Progress bars: `variant` is `'primary'`.
  - `Avatar` accepts `className` and HTML attributes; new props above are typed; new `Labels` keys.
  - CommonJS consumers get `types/index.d.cts` through `exports`' `require` condition.
- **Packaging**
  - Removed unused dependencies: `@tailwindcss/vite` (which pulled Vite into non-Vite apps), `react-portal`, `tailwind-variants`, `prop-types`, `@radix-ui/react-portal`. Demo-only Radix packages moved to `devDependencies`.
  - Tree-shaking: one output file per module; `import { Button }` alone adds about 1 KB gzipped instead of 73 KB.
  - Source maps, `"engines": { "node": ">=18" }`, and a `"use client"` directive on every module.
  - New `style-no-reset.css` without Tailwind's global reset; the README documents the reset, unprefixed classes and cascade-layer caveats.
  - `RangeCalander.jsx` renamed to `RangeCalendar.jsx` and uses refs instead of `document.getElementById`.

### Added

- New labels: `add`, `clear`, `morePeople(count)`, `unit`, `otpDigit(index, length)`, `verificationCode`.
- Tests: `npm test` (Vitest + Testing Library + axe: refs, form submission, react-hook-form, keyboard, focus return, accessibility of every export, no console warnings) and `npm run typecheck` (`types/test.tsx`).

## 0.4.0

- TypeScript declarations, `LabelsProvider` localization, ARIA roles for `Modal`, `Tabs` and `Tooltip`, `Navbar` no longer writes to `document.body`, server-side mode for `DataTable` and `DataTableGrid`, `Toast` with `open` / `duration` / `ToastProvider` / `useToast`. See [Migrating from 0.3.x](./README.md#migrating-from-03x).
