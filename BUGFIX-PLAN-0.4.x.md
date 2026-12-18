# react-atomic-design-system 0.4.0: bug list and fix plan

Found by an audit of the published 0.4.0 package (2026-12-18). Each bug was reproduced in a test unless it is marked *(static review)*. The test setup was:
- a fresh Vite React + TypeScript app (official template, TypeScript 7, strict);
- realistic usage: react-hook-form, TanStack column helpers, refs;
- all 44 exports rendered in jsdom with React console capture and axe;
- keyboard and form tests;
- server rendering;
- Node CommonJS and ESM loading;
- a production build on React 19 and React 18.

File paths are relative to `src/components/` unless they start with another folder. Line numbers are from commit `78bf569`.

Each item has: **Where** · **Bug** · **Fix** · **Done when** (the check that proves the fix).

Suggested order:
1. P0: broken behaviour (§1) and the shared form-control fix (§0).
2. P1: accessibility (§2) and React 18 (§3).
3. P2: types (§4).
4. P3: packaging, bundle size and CSS (§5).

Ship P0 and P1 as **0.5.0**; P3 can be 0.6.0.

---

## 0. One change that fixes many bugs: a shared "form control" pattern

Bugs 1, 2, 3, 9, 10, 14 and 19 have the same root cause. Components either don't forward `ref` and other DOM props, or they own their state with no controlled/uncontrolled option. Add two helpers and use them everywhere.

**`src/lib/useControllableState.js`** (new file)
```js
import { useCallback, useRef, useState } from 'react';

// Controlled when `value` !== undefined, otherwise internal state seeded from `defaultValue`.
export const useControllableState = ({ value, defaultValue, onChange }) => {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const setValue = useCallback((next, ...rest) => {
    if (!isControlled) setInner(next);
    onChangeRef.current?.(next, ...rest);
  }, [isControlled]);
  return [isControlled ? value : inner, setValue];
};
```

**`src/lib/useFieldIds.js`** (new file): one id per field, used to link the label, helper text and error.
```js
import { useId } from 'react';

export const useFieldIds = (id) => {
  const auto = useId();
  const base = id ?? auto;
  return { inputId: base, helperId: `${base}-helper`, errorId: `${base}-error` };
};
```

**Rule for every component that renders an `<input>`, `<textarea>`, `<select>` or `<button>`:**
1. Wrap it in `forwardRef` and put the ref on that element.
2. Spread `...rest` onto that element, so `onBlur`, `name`, `required`, `aria-*`, `data-*` and `autoComplete` all reach it.
3. Link `<label htmlFor={inputId}>`.
4. On error, set `aria-invalid="true"` and `aria-describedby` = error id (or helper id).
5. Give every `<button>` that does not submit `type="button"`.
6. Support `value`/`defaultValue` (or `checked`/`defaultChecked`) through `useControllableState`.
7. Set `Component.displayName = 'Component'` (forwardRef components otherwise show as `ForwardRef` in DevTools).

---

## 1. Broken behaviour (P0)

### 1. ComboboxDropdown: the selected value can never be read
- **Where:** `molecules/ComboSearchBoxDropdowns/ComboSearchBoxDropdowns.jsx:6` (props), `:29` (`useState(defaultSelected)`), `:54` (`handleSelect`).
- **Bug:** there is no `onChange` prop, so `handleSelect` only sets internal state. The app cannot learn what the user picked.
- **Fix:** add `value`, `onChange(item)` and `name`, and use `useControllableState({ value, defaultValue: defaultSelected, onChange })`. Render a hidden `<input type="hidden" name={name} value={selected?.name ?? ''} />` so it works in plain `<form>` posts.
- **Types:** add `value?: SelectItemData | null; onChange?: (item: SelectItemData | null) => void; name?: string;` to `ComboboxDropdownProps`.
- **Done when:** a test selects "Bo" and `onChange` receives `{ name: 'Bo' }`; a controlled `value` changes the displayed item.

### 2. Textarea: drops `ref` and every unlisted prop, so it breaks react-hook-form
- **Where:** `atoms/Textarea/Textarea.jsx:20-32` (props), `:47` (`id={name}`).
- **Bug:**
  - No `...rest`, so `onBlur`, `ref`, `required`, `maxLength`, `aria-*` and `defaultValue` are silently dropped.
  - With `register('bio')`, **the value is missing from the submitted data** (reproduced), and `defaultValues` are not shown.
  - `id` is always `name`, so two textareas with the same name get duplicate ids, and a textarea without a `name` gets no id, which leaves its label unlinked.
- **Fix:** apply §0. `forwardRef`; `({ label, id, error, helperText, variant, className, rows = 4, ...rest }, ref)`; `const { inputId, helperId, errorId } = useFieldIds(id)`; render `<textarea ref={ref} id={inputId} rows={rows} aria-invalid={!!error || undefined} aria-describedby={error ? errorId : helperText ? helperId : undefined} {...rest} />`. Remove the forced `placeholder = ""` default.
- **Types:** `interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { label?; variant?; error?; helperText?; }`, and export it as `ForwardRefExoticComponent<TextareaProps & RefAttributes<HTMLTextAreaElement>>`.
- **Done when:** react-hook-form `register('bio')` with `defaultValues.bio` shows the default, and the typed value is submitted.

### 3. CheckBoxGroup, CardCheckboxWithHeader and PaymentCheckBoxCard cannot be checked when uncontrolled
- **Where:**
  - `molecules/CheckBoxGroup/CheckBoxGroup.jsx:69` (`checked = false`), `:172-173`;
  - `molecules/CheckBoxGroup/CheckBoxGroupWithHeader.jsx:59`;
  - `molecules/CheckBoxGroup/CheckBoxPaymentGroup.jsx:42`.
- **Bug:** `checked` defaults to `false` and is always passed, so React renders a read-only field (console: *"You provided a `checked` prop … without an `onChange` handler"*). Clicking does nothing; `defaultChecked` doesn't help. The card styling also reads the `checked` prop, so it would not update even if the input did.
- **Fix:** remove the `= false` default and use `const [isChecked, setChecked] = useControllableState({ value: checked, defaultValue: defaultChecked ?? false, onChange })`. In `onChange={(e) => setChecked(e.target.checked, e)}`, use `isChecked` for **both** the input and the card classes. Add `forwardRef` to the inner `<input>`, plus `...rest` for `name`/`value`/`required`.
- **Types:** add `defaultChecked?: boolean` and change `onChange` to `(checked: boolean, event: ChangeEvent<HTMLInputElement>) => void`. Alternatively, keep the event-first signature and document it, but choose one signature for all three.
- **Done when:** an uncontrolled click toggles all three; `defaultChecked` works; React logs no warnings; react-hook-form `register` works.

### 4. PaymentCheckBoxCard: the "Edit" button submits the surrounding form
- **Where:** `molecules/CheckBoxGroup/CheckBoxPaymentGroup.jsx:163-171`. There is a bare `type` attribute on line 166, which means `type={true}`.
- **Bug:** React warns about a non-boolean attribute `type`, and the browser falls back to `type="submit"`. It only avoids submitting today because of `e.preventDefault()`. The button is also nested inside the `<label>` (interactive content inside a label).
- **Fix:** replace `type` with `type="button"` and keep `e.preventDefault(); e.stopPropagation();`. Better still, move the button out of the `<label>`: render the label around the checkbox and text only, and put the button beside it.
- **Done when:** the button's DOM `type` is `"button"` and clicking it inside a `<form>` neither submits nor toggles the checkbox.

### 5. Buttons without `type="button"` submit forms
- **Where:**
  - `molecules/AvatarGroup/AvatarGroup.jsx:88` (add button) and the "+N" element around `:73-82`;
  - `molecules/BadgeGroup/BadgeGroup.jsx:60` and `:81`;
  - `molecules/Modals/Modals.jsx:72` and `:82` (action `Button`s; only harmless today because of the portal);
  - audit every other raw `<button>` with `grep -rn "<button" src/components | grep -v 'type='`.
- **Bug:** inside a `<form>`, clicking AvatarGroup "add" or the BadgeGroup button **submits the form** (reproduced).
- **Fix:** add `type="button"` to all of them.
- **Decision for the `Button` atom** (`atoms/Button/Button.jsx:44`): it has no default `type`, so it is `submit` inside a form, like native HTML. Most libraries default to `type = 'button'`, and an explicit `type="submit"` is then required. Recommended: add `type = 'button'` to the destructured props, and note it in the changelog because it changes behaviour.
- **Done when:** a test renders every component inside `<form onSubmit={spy}>`, clicks every button, and `spy` is never called; no DOM button has `type="submit"` unless one was passed.

### 6. InputWithDropDown: the selected unit or currency cannot be read
- **Where:** `molecules/InputWithDropDown/InputWithDropDown.jsx:41-48` (the `<select>` is uncontrolled with only `defaultValue`, and has no handler).
- **Fix:** support `dropdown.value` and `dropdown.onChange(value)` (or top-level `dropdownValue`/`onDropdownChange`) through `useControllableState`. Give the select an accessible name (see #15).
- **Types:** `dropdown?: { name?: string; value?: string; defaultValue?: string; onChange?: (value: string) => void; options: string[]; label?: string }`.
- **Done when:** changing the select calls `onChange('EUR')`, and a controlled value is respected.

### 7. Badge with `closable`: hides itself and never tells the parent
- **Where:** `atoms/Badges/Badges.jsx:63` (`useState(true)`), `:80-88`.
- **Bug:** a "remove filter" chip cannot remove the filter, because the parent never hears about the click. Also, the close button has no accessible name (#17).
- **Fix:** add `onClose?: (e) => void` and `closeLabel?: string` (default `labels.close`). When `onClose` is passed, call it and do not hide internally; the parent removes the badge. Keep the internal hide only when no `onClose` is given. Add `aria-label={closeLabel ?? labels.close}` to the button.
- **Done when:** clicking the close button calls `onClose`, and axe reports no `button-name` violation.

### 8. AvatarGroup: names containing "." render as broken images
- **Where:** `molecules/AvatarGroup/AvatarGroup.jsx:44`: `avatar.startsWith("http") || avatar.includes(".")`.
- **Bug:** `"J. Doe"` or `"jane.doe"` becomes `<img src="J. Doe">`. Image alt text is `Avatar 1` (`:56`), which isn't useful. The "+N" more control (`:73-82`) has no handler.
- **Fix:** accept objects `avatars: Array<{ name: string; imageUrl?: string }>`. To stay backward compatible, keep accepting `string` but only treat `^(https?:|data:|blob:|/)` as a URL. Use `alt={name}`. Add `onMoreClick` and render "+N" as a `<button type="button" aria-label={labels.morePeople(n)}>` (add that label key).
- **Done when:** `"J. Doe"` renders initials, and the add and more buttons have accessible names.

### 9. DropdownSelect: cannot be controlled
- **Where:** `molecules/Dropdown/SelectDropdown.jsx:18` (props; only `defaultSelected`).
- **Fix:** add `value`, `name`, `id` and `onBlur`, use `useControllableState`, and add a hidden input for form posts. Fix its keyboard and ARIA in the same change (#11).
- **Done when:** a controlled `value` drives the display, and a form reset clears it.

### 10. Input: error text is not styled as an error
- **Where:** `atoms/InputField/Input.jsx:107`: `className="text-xs gray-600 mt-2"`.
- **Bug** *(static review)*: `gray-600` is missing the `text-` prefix, so the error message has no colour, and it is not red. The wiring problems are in #12.
- **Fix:** `className="mt-2 text-xs text-destructive"` (or your red token), plus `id={errorId}` and `role="alert"`.

---

## 2. Accessibility (P1)

### 11. DropdownSelect is not usable with the keyboard
- **Where:** `molecules/Dropdown/SelectDropdown.jsx:83` (label without `htmlFor`), `:89-90` (trigger), `:134-142` (options are `<div onClick>`).
- **Bug:** works with a mouse, but options are plain divs (no role, not focusable). ArrowDown and Enter select nothing (reproduced). The trigger has no `aria-expanded`, `aria-haspopup` or `aria-labelledby`.
- **Fix (recommended):** rebuild it on `@radix-ui/react-select` (already a dependency), or on `@radix-ui/react-popover` plus a listbox. If you keep the custom version, implement the WAI-ARIA *select-only combobox* pattern:
  - the trigger has `role="combobox" aria-expanded aria-controls={listId} aria-labelledby={labelId}`;
  - the list has `role="listbox" id={listId}`;
  - each item has `role="option" aria-selected id`, and the active item is tracked with `aria-activedescendant`;
  - keys: ArrowUp/Down, Home/End, Enter/Space to select, Escape to close and return focus, and type-ahead.
- **Done when:** a keyboard-only test opens, moves and selects; axe is clean with the list open.

### 12. Input: the label is not linked, and errors are not announced
- **Where:** `atoms/InputField/Input.jsx:54` (`<label>` with no `htmlFor`), `:66` (`<input>`), `:102-108`.
- **Bug:** axe reports **critical `label`** even when both `label` and `id` are passed (reproduced). The error sets no `aria-invalid` and no `aria-describedby`.
- **Fix:** apply §0: `useFieldIds(id)`, `<label htmlFor={inputId}>`, `<input id={inputId} aria-invalid aria-describedby>`, and ids on the helper and error `<p>`s.
- **Done when:** `getByLabelText('Email')` finds the input, and in the error state `aria-invalid="true"` and the description points at the error text.

### 13. Dropdowns: items cannot be reached with the keyboard
- **Where:** `molecules/Dropdown/Dropdown.jsx:29-60` (everything is `<div>`, items are `<div onClick>`).
- **Bug:** no `menu`/`menuitem` roles, nothing is focusable, and Enter selects nothing (reproduced).
- **Fix:** rebuild it on `@radix-ui/react-dropdown-menu` (already a dependency but unused): `DropdownMenu.Item` for items and `DropdownMenu.CheckboxItem` when `withCheckbox`. If it must stay an always-open panel, use `role="menu"` with `<button role="menuitem">` (or `menuitemcheckbox` + `aria-checked`) and roving focus with the arrow keys.
- **Done when:** Tab reaches the first item, the arrow keys move, Enter calls `onSelect`, and axe is clean.

### 14. ComboboxDropdown: missing combobox semantics
- **Where:** `molecules/ComboSearchBoxDropdowns/ComboSearchBoxDropdowns.jsx:67` (label without `htmlFor`), `:83`/`:103` (inputs), `:121` (`<div onClick>` items).
- **Fix:** follow the WAI-ARIA *editable combobox with list autocomplete* pattern:
  - the input has `role="combobox" aria-expanded aria-controls aria-autocomplete="list" aria-activedescendant`;
  - the list has `role="listbox"`, and each item has `role="option" aria-selected`;
  - keys: ArrowUp/Down, Enter, Escape;
  - link the label.
  Do this together with #1.
- **Done when:** a keyboard-only selection works, and axe is clean while open.

### 15. Form controls with no accessible name
| Where | Fix |
|---|---|
| `atoms/OTPVerification/OTPVerification.jsx:71` (each digit input) | `aria-label={labels.otpDigit(i + 1, length)}` (new label key, e.g. "Digit 1 of 6"); wrap the boxes in a `role="group" aria-labelledby={labelId}`. |
| `molecules/InputWithDropDown/InputWithDropDown.jsx:41` (`<select>`) | `aria-label={dropdown.label ?? labels.unit}` (new key) and an id from `useFieldIds`. |
| `atoms/DatePicker/RangeCalander.jsx:584`, `:602` and the matching "to" triggers (Radix `SelectTrigger` for month/year) | `aria-label={labels.month}` / `aria-label={labels.year}`. axe flags them **critical**. |
| `atoms/DatePicker/DatePicker.jsx:99` and `atoms/DatePicker/RangeCalander.jsx:531` (`PopoverContent` renders `role="dialog"` with no name) | `aria-label={labels.selectDate}`. axe flags it **serious**. |

### 16. Buttons with no accessible name
| Where | Fix |
|---|---|
| `atoms/Badges/Badges.jsx:80` (close) | see #7 |
| `molecules/AvatarGroup/AvatarGroup.jsx:88` (add) | `aria-label={addLabel ?? labels.add}` (new key) |
| `molecules/SocialMediaButtons/SocialMediaButtons.jsx:30` when `showLabel={false}` | `aria-label={label}` whenever the label is visually hidden (`:27` already computes `hasLabel`) |
| `atoms/Button/Button.jsx` icon-only | in dev mode, warn when `isIconOnly && !props['aria-label'] && !props['aria-labelledby']` |

### 17. OTPInput: no paste and no autofill *(static review)*
- **Where:** `atoms/OTPVerification/OTPVerification.jsx`. There is no `onPaste` and no `autoComplete`.
- **Bug:** pasting a 6-digit code fills only the first box, and iOS/Android SMS autofill doesn't work.
- **Fix:** add `onPaste` to every input that reads `clipboardData.getData('text').replace(/\D/g, '').slice(0, length)`, calls `onChange(code)`, and focuses the last filled box. Put `autoComplete="one-time-code"` on the first input.

### 18. Modal: focus is not returned to the trigger; `aria-modal` is missing
- **Where:** `molecules/Modals/Modals.jsx:95-104`.
- **Bug:**
  - Radix only refocuses its own `Dialog.Trigger`. `Modal` is opened through `isOpen` with no `Trigger`, so after closing, **focus falls to `<body>`** (reproduced). The README says focus is restored.
  - `aria-modal` is not set (the README says it is). Radix hides the rest of the page with `aria-hidden` instead, so this is minor.
- **Fix:**
```jsx
const returnFocusRef = useRef(null);
useEffect(() => {
  if (isOpen) returnFocusRef.current = document.activeElement;
}, [isOpen]);
// on <DialogPrimitive.Content>:
onCloseAutoFocus={(e) => {
  e.preventDefault();
  const el = returnFocusRef.current;
  if (el && el.isConnected && typeof el.focus === 'function') el.focus();
}}
aria-modal="true"
```
  Also add `type="button"` to the action buttons (#5).
- **Done when:** after Escape, after the secondary action and after the primary action, `document.activeElement` is the trigger.

---

## 3. React 18 (P1)

`peerDependencies` says React 18 is supported, so this is a bug, not an enhancement.

### 19. Components that render an input or button are not `forwardRef`
- **Where:** `atoms/Button/Button.jsx:31`, `atoms/InputField/Input.jsx:5`, `molecules/Toggle/Toggle.jsx:34`, `atoms/Textarea/Textarea.jsx:20`, `molecules/SocialMediaButtons/SocialMediaButtons.jsx`, `molecules/InputWithDropDown/InputWithDropDown.jsx:5`, and the three checkbox cards (#3).
- **Bug** (reproduced on React 18.3):
  - `ref` comes back `null`, with *"Function components cannot be given refs"* warnings.
  - With react-hook-form, `Input` doesn't show its `defaultValues`.
  - **`Toggle` shows "off" while the form value is `true`.**

  These cases only work on React 19 because `ref` is an ordinary prop there.
- **Fix:** `const Input = forwardRef(({ …, ...rest }, ref) => …)` with `ref` on the native element, and `Input.displayName = 'Input'`. Do the same for each component listed.
- **Done when:** on React 18, refs are elements, there are no warnings, and react-hook-form defaults are shown and submitted. **Add React 18 to CI** (see §6).

---

## 4. TypeScript types (P2): `types/index.d.ts`

### 20. `ref` is missing from the types
- **Where:** `Button` (line 148), `Input` (214), `Textarea` (261), `Toggle` (724), `SocialMediaButton` (612), `InputWithDropDown` (502), `CheckBoxGroup` (365), `CardCheckboxWithHeader` (386), `PaymentCheckBoxCard` (407).
- **Bug:** `<Button ref={r}>` does not compile, even on React 19.
- **Fix:** after #19, declare each one as `export declare const Button: ForwardRefExoticComponent<ButtonProps & RefAttributes<HTMLButtonElement>>;`, with the matching element type for each.

### 21. TanStack Table v9 apps cannot pass columns
- **Where:** `types/index.d.ts:18` imports `ColumnDef` from `@tanstack/react-table`. `package.json` pins it as a dependency (`^8.21.3`).
- **Bug:** an app on TanStack **v9** gets its own copy, and v9 `ColumnDef` is not assignable to the package's v8 `ColumnDef` (reproduced type error).
- **Fix (choose one):**
  - **A (recommended):** move `@tanstack/react-table` to `peerDependencies: "^8.21.0"` (and `devDependencies`), so the app and the library share one copy. Document "TanStack Table v8 required for DataTableGrid". Support v9 later.
  - **B:** re-export `createColumnHelper` and `ColumnDef` from this package, and tell users to import them from here.

### 22. `DataTableColumn.accessor` accepts any string
- **Where:** `types/index.d.ts:748`: `accessor: Extract<keyof T, string> | string;` reduces to `string`.
- **Fix:** `accessor: Extract<keyof T, string>;` for typed rows. For computed columns, add `id: string` with `render` required:
```ts
export type DataTableColumn<T> =
  | { accessor: Extract<keyof T, string>; header: ReactNode; render?: (item: T) => ReactNode }
  | { id: string; header: ReactNode; render: (item: T) => ReactNode };
```
- **Done when:** `accessor: 'nmae'` is a type error.

### 23. Progress components: `variant` is typed as `string`
- **Where:** `types/index.d.ts:233` (`CircularProgressBarProps`, also used by `SemiCircularProgressBar`) and `:242` (`ProgressBarProps`).
- **Fix:** `variant?: 'primary';` (or the real union once more colours exist).

### 24. Smaller type fixes
- `DataTableGridProps.getRowId` (`:833`) returns `string`, while `DataTable` uses `RowId` (`string | number`). Align them.
- `AvatarProps` (`:106`) accepts no `className` or HTML attributes. Extend `HTMLAttributes<HTMLSpanElement>` and spread them at runtime.
- `CheckBoxGroup`, `CardCheckboxWithHeader`, `PaymentCheckBoxCard`: add `defaultChecked` (#3).
- `DropdownSelect`, `ComboboxDropdown`, `InputWithDropDown`: add the new props from #1, #6 and #9.
- `Badge`: add `onClose` and `closeLabel`. `AvatarGroup`: add the new avatar shape, `onMoreClick` and `addLabel`.
- `Labels`: add the new keys (`otpDigit`, `unit`, `add`, `morePeople`). Keep `DEFAULT_LABELS` in sync.
- **CommonJS consumers get ESM types** (publint and attw: "Masquerading as ESM"). Emit `types/index.d.cts` (a copy is fine, since the file has no `import.meta`) and use:
```json
"exports": {
  ".": {
    "import": { "types": "./types/index.d.ts", "default": "./dist/index.mjs" },
    "require": { "types": "./types/index.d.cts", "default": "./dist/index.cjs" }
  },
  "./style.css": "./dist/style.css",
  "./package.json": "./package.json"
}
```
- **Prevent drift:** add a `types/test.tsx` that uses every component (positive cases) plus `// @ts-expect-error` negative cases, and run `tsc --noEmit -p types` in CI. Better long-term: write the components in TS (or JSDoc + `tsc --declaration`) and generate the `.d.ts`.

---

## 5. Packaging, bundle size and CSS (P3)

### 25. Unused dependencies, including one that installs Vite into users' projects
- **Where:** `package.json` → `dependencies`.
- **Bug:** nine packages are never imported by `dist/`:
  - `@tailwindcss/vite`
  - `react-portal`
  - `tailwind-variants`
  - `@radix-ui/react-avatar`
  - `@radix-ui/react-checkbox`
  - `@radix-ui/react-dropdown-menu`
  - `@radix-ui/react-portal`
  - `@radix-ui/react-separator`
  - `@radix-ui/react-tooltip`

  Consequences:
  - `@tailwindcss/vite` installs about 22 MB of build tooling with native binaries, and through its peer dependency **npm installs Vite into CRA/webpack/Next projects**.
  - `react-portal`'s peer range stops at React 18, which gives warnings on React 19.
  - `prop-types` is unnecessary now that you ship types (React 19 ignores `propTypes`).
- **Fix:**
  - Move `@tailwindcss/vite` (and `tailwindcss`) to `devDependencies`.
  - Remove `react-portal`, `tailwind-variants`, `@radix-ui/react-avatar`, `@radix-ui/react-checkbox`, `@radix-ui/react-portal` and `@radix-ui/react-separator` (`src/components/ui/*` shadcn files that nothing exports can be deleted or kept for the demo app, as devDependencies).
  - Keep `@radix-ui/react-dropdown-menu` **if** you do #13; keep `@radix-ui/react-tooltip` only if you use it.
  - Remove `prop-types` and the `propTypes` blocks.
  - Also update the `external` list in `vite.lib.config.js` to match.
- **Done when:** `npm ls` in a fresh CRA/webpack app shows no `vite`; this check prints nothing:
```bash
for d in $(node -p "Object.keys(require('./package.json').dependencies).join(' ')"); do grep -q "\"$d[\"/]" dist/index.mjs || echo "unused: $d"; done
```

### 26. Poor tree-shaking: importing only `Button` adds 73 KB gzipped
- **Where:** `vite.lib.config.js` builds one pre-bundled file (`index.mjs`).
- **Bug:** in a Vite production build, `import { Button }` alone adds **73 KB gzipped** of JS, out of 124 KB for the whole library. It pulls in react-day-picker, date-fns, date-fns-tz, `@radix-ui/react-select` and floating-ui, because module-level code (for example `forwardRef(...)` calls and object maps that reference imports) is kept.
- **Fix:** build one file per module:
```js
build: {
  lib: { entry: path.resolve(dirname, 'src/index.js'), formats: ['es', 'cjs'] },
  rollupOptions: {
    external: (id) => /^(react|react-dom|react\/jsx-runtime|@radix-ui|@tanstack|@heroicons|chrono-node|class-variance-authority|clsx|date-fns|date-fns-tz|lucide-react|react-day-picker|tailwind-merge)(\/|$)/.test(id),
    output: [
      { format: 'es',  dir: 'dist/esm', preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].mjs' },
      { format: 'cjs', dir: 'dist/cjs', preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].cjs', exports: 'named' },
    ],
  },
},
```
  Then:
  - point `exports` at `dist/esm/index.mjs` and `dist/cjs/index.cjs`;
  - add `"use client"` to each output chunk (your banner plugin already loops over all chunks);
  - keep `"sideEffects": ["**/*.css"]`.
- **Done when:** a Button-only Vite build adds under about 10 KB gzipped over the baseline.

### 27. The global CSS affects host apps *(static review; not checked in a real browser)*
- **Where:** `src/index.css`, compiled into `dist/style.css` (86 KB, 14.5 KB gzipped).
- **Bug:**
  - **Full Tailwind reset:** `*{margin:0;padding:0;border:0 solid}` plus headings, lists and buttons. It restyles the *whole* host app when the host doesn't use Tailwind (plain CSS, MUI, Bootstrap).
  - **477 unprefixed utility classes and 199 global `--*` variables** (`--spacing`, `--font-sans`, `--color-primary`, …) that collide with the host's.
  - Everything is inside `@layer`, so **any unlayered host CSS wins**. In **Tailwind v3** hosts (unlayered), classes whose meaning changed in v4 take the host's values, so components look different: `rounded-sm`, `rounded`, `shadow-sm`, `shadow` and `outline-none` all appear in the library CSS.
- **Fix (choose one, in order of preference):**
  1. Use a Tailwind v4 **prefix** (`@import "tailwindcss" prefix(ads);`), so classes become `ads:flex`. Skip the reset with `@import "tailwindcss/theme.css" layer(theme); @import "tailwindcss/utilities.css" layer(utilities);` (no `preflight.css`), and scope a minimal reset to `.ads-root`.
  2. Ship two files: `style.css` (prefixed, no reset; the default) and `style-with-reset.css`.
  3. At least document it: *"Includes Tailwind's reset; for non-Tailwind or Tailwind v3 apps, import into a cascade layer or isolate."*
- **Done when:** importing `style.css` into a plain HTML page does not change the margins of an `<h1>` outside library components.

### 28. Small packaging items
- Add `"engines": { "node": ">=18" }` (publint suggestion).
- Add `sourcemap: true` to the library build, so users can debug into components.
- Write a `CHANGELOG.md` and keep the README "Migrating" section per minor version. Mention the behaviour changes from #3, #5 and #7.
- The README says `Modal` sets `aria-modal`: fix the docs or the code (#18).
- `RangeCalander.jsx:335-340` reads its own elements with `document.getElementById(\`firstDay-${id}\`)`. That breaks when `id` isn't unique and is fragile in React; use refs. The file name is also misspelled (`RangeCalander` → `RangeCalendar`).

---

## 6. Tests to add to the package (so these stay fixed)

Add Vitest + Testing Library + `axe-core` to the repo (the audit tests can be copied in), and run them in CI on a **React 18 and React 19 matrix**:

| Test | Covers |
|---|---|
| Render every export inside `<main>` and run axe (`color-contrast` off in jsdom): **zero violations**. Also run it with every popover, dropdown and menu **open**. | #11-#16, #18 |
| Render every export inside `<form onSubmit={spy}>`, click every button: `spy` not called. | #4, #5 |
| react-hook-form round trip for Input, Textarea, CheckBox, Toggle, CheckBoxGroup, CardCheckboxWithHeader and PaymentCheckBoxCard: defaults shown, typed values submitted, focus on the first invalid field. | #2, #3, #19 |
| `ref` test per form component: `ref.current` is the native element. | #19, #20 |
| Uncontrolled toggle for every checkbox-like component. | #3 |
| Keyboard-only selection for DropdownSelect, ComboboxDropdown, Dropdowns, Tabs, Modal (focus return) and Tooltip. | #11, #13, #14, #18 |
| Capture `console.error`/`console.warn` during all renders: must be empty. | #3, #4, #19 |
| `renderToString` every export (SSR): no crash, no warnings. | SSR |
| `tsc --noEmit` on `types/test.tsx` (positive and `@ts-expect-error` cases), plus `npx publint` and `npx @arethetypeswrong/cli --pack .` | #20-#24 |
| Bundle check: a Button-only Vite build stays under the size budget (`size-limit`). | #26 |

---

## Already correct in 0.4.0 (no change needed)
- Server rendering: no crashes, `"use client"` present.
- CommonJS `require` and ESM `import` in plain Node.
- Tabs: WAI-ARIA tabs pattern, arrow keys, `TabPanel`.
- Tooltip: `role="tooltip"`, opens on focus, closes on Escape.
- Navbar: no DOM theme writes.
- Toast system: `role="alert"`/`status`, auto-dismiss.
- `LabelsProvider`.
- DataTable and DataTableGrid server mode.
- DatePicker natural-language input.
- CheckBox works with react-hook-form.
- TanStack v8 column types.
- Every component renders on React 18.
