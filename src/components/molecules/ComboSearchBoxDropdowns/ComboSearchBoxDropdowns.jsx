import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Check, User, Circle } from "lucide-react";
import { useLabels } from "../../../lib/labels";
import { mergeRefs } from "../../../lib/mergeRefs";
import { useControllableState } from "../../../lib/useControllableState";
import { useFieldIds } from "../../../lib/useFieldIds";
import { useListNavigation } from "../../../lib/useListNavigation";
import Avatar from "../../atoms/Avatar/Avatar";

const sameItem = (a, b) => Boolean(a && b && a.name === b.name && a.tag === b.tag);

/**
 * Searchable select built on the WAI-ARIA "editable combobox with list
 * autocomplete" pattern.
 *
 * - The text input has role="combobox", aria-expanded, aria-controls,
 *   aria-autocomplete="list" and aria-activedescendant; the list is a
 *   role="listbox" of role="option" items.
 * - Keys: ArrowDown/Up (open / move), Home/End, Enter selects, Escape closes
 *   (a second Escape clears the typed text).
 * - Controlled (`value`) or uncontrolled (`defaultSelected`); `onChange(item|null)`.
 * - `name` renders a hidden input with the selected item's `name`.
 */
const ComboboxDropdown = forwardRef(({
  label,
  id,
  name,
  value,
  onChange,
  onBlur,
  searchPlaceholder,
  noResultsText,
  placeholder,
  leftIcon = null,
  items = [],
  inputClassName = "",
  variant = "simple",
  hoverClass = "hover:bg-gray-100",
  focusClass = "focus-within:ring-2 focus-within:ring-violet-300",
  disabledClass = "opacity-50 cursor-not-allowed",
  disabled = false,
  showTag = false,
  defaultSelected = null,
  required,
}, ref) => {
  const labels = useLabels();
  placeholder = placeholder ?? searchPlaceholder ?? labels.selectPlaceholder;
  const { inputId, labelId, listId } = useFieldIds(id);
  const [selectedItem, setSelectedItem] = useControllableState({ value, defaultValue: defaultSelected, onChange });
  const [query, setQuery] = useState(null); // null = not typing; show selected name
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const hiddenRef = useRef(null);
  const inputRefs = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const text = query ?? "";
  const filteredItems =
    text === ""
      ? items
      : items.filter(
          (p) =>
            p.name.toLowerCase().includes(text.toLowerCase()) ||
            p.tag?.toLowerCase().includes(text.toLowerCase())
        );

  const optionId = useCallback((i) => `${listId}-opt-${i}`, [listId]);
  const isDisabled = useCallback((i) => Boolean(filteredItems[i]?.disabled), [filteredItems]);
  const getLabel = useCallback((i) => filteredItems[i]?.name ?? "", [filteredItems]);
  const nav = useListNavigation({ count: filteredItems.length, isDisabled, getLabel, getId: optionId });

  useEffect(() => {
    if (!isOpen) return undefined;
    const handle = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false);
        setQuery(null);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [isOpen]);

  useEffect(() => {
    const form = hiddenRef.current?.form;
    if (!form || value !== undefined) return undefined;
    const onReset = () => setSelectedItem(defaultSelected);
    form.addEventListener("reset", onReset);
    return () => form.removeEventListener("reset", onReset);
  }, [value, defaultSelected, setSelectedItem]);

  const open = (focus = "selected") => {
    if (disabled) return;
    const selIndex = filteredItems.findIndex((i) => sameItem(i, selectedItem));
    nav.setActive(focus === "last" ? nav.last() : selIndex >= 0 ? selIndex : nav.first());
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setQuery(null);
  };

  const handleSelect = (item) => {
    if (disabled || !item || item.disabled) return;
    setSelectedItem(item);
    close();
    inputRef.current?.focus();
  };

  const onKeyDown = (e) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!isOpen) open();
        else nav.setActive(nav.next(nav.active));
        break;
      case "ArrowUp":
        e.preventDefault();
        if (!isOpen) open("last");
        else nav.setActive(nav.prev(nav.active));
        break;
      case "Home":
        if (isOpen) {
          e.preventDefault();
          nav.setActive(nav.first());
        }
        break;
      case "End":
        if (isOpen) {
          e.preventDefault();
          nav.setActive(nav.last());
        }
        break;
      case "Enter":
        if (isOpen && nav.active >= 0) {
          e.preventDefault();
          handleSelect(filteredItems[nav.active]);
        }
        break;
      case "Escape":
        if (isOpen) {
          e.preventDefault();
          close();
        } else if (query) {
          setQuery(null);
        }
        break;
      default:
    }
  };

  const activeDescendant = isOpen && nav.active >= 0 ? optionId(nav.active) : undefined;

  return (
    <div
      className="w-full relative"
      ref={rootRef}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          close();
          onBlur?.(e);
        }
      }}
    >
      {label && (
        <label id={labelId} htmlFor={inputId} className="block text-sm font-medium text-gray-900 mb-1">
          {label}
        </label>
      )}

      {name && (
        <input ref={hiddenRef} type="hidden" name={name} value={selectedItem?.name ?? ""} required={required} />
      )}

      <div
        className={`
          w-full text-left bg-white border border-gray-300 rounded-md shadow-sm px-4 py-2 text-sm
          flex justify-between items-center
          ${disabled ? disabledClass : `${hoverClass} ${focusClass}`}
          ${inputClassName}
        `}
      >
        <div className="flex items-center gap-2 flex-1">
          {leftIcon && <div aria-hidden="true" className="mr-1">{leftIcon}</div>}
          <input
            ref={inputRefs}
            id={inputId}
            type="text"
            role="combobox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={activeDescendant}
            aria-required={required || undefined}
            autoComplete="off"
            disabled={disabled}
            className="flex-1 border-none outline-none text-sm text-gray-900 placeholder-gray-400 bg-transparent"
            placeholder={placeholder}
            value={query ?? (selectedItem ? selectedItem.name : "")}
            onClick={() => !isOpen && open()}
            onChange={(e) => {
              setQuery(e.target.value);
              setIsOpen(true);
              nav.setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
        </div>
        <ChevronDown
          aria-hidden="true"
          size={18}
          className="text-gray-400 cursor-pointer"
          onMouseDown={(e) => {
            e.preventDefault();
            if (isOpen) close();
            else {
              open();
              inputRef.current?.focus();
            }
          }}
        />
      </div>

      {isOpen && !disabled && (
        <div className="absolute mt-1 max-h-60 w-full overflow-auto rounded-md bg-white shadow-lg z-10">
          <ul id={listId} role="listbox" aria-labelledby={label ? labelId : undefined} aria-label={label ? undefined : placeholder}>
            {filteredItems.map((item, idx) => {
              const isSel = sameItem(item, selectedItem);
              return (
                <li
                  key={`${item.name}-${item.tag ?? ""}-${idx}`}
                  id={optionId(idx)}
                  role="option"
                  aria-selected={isSel}
                  aria-disabled={item.disabled || undefined}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => !item.disabled && nav.setActive(idx)}
                  onClick={() => handleSelect(item)}
                  className={`
                    flex items-center justify-between px-3 py-2 cursor-pointer text-sm
                    ${hoverClass} ${item.disabled ? disabledClass : ""}
                    ${idx === nav.active ? "bg-gray-100" : ""}
                  `}
                >
                  <RenderItem item={item} variant={variant} showTag={showTag} />
                  {isSel && <Check aria-hidden="true" size={18} className="text-violet-600" />}
                </li>
              );
            })}
          </ul>
          {filteredItems.length === 0 && (
            <div role="status" className="px-3 py-2 text-sm text-gray-500">
              {noResultsText ?? labels.noResults}
            </div>
          )}
        </div>
      )}
    </div>
  );
});

ComboboxDropdown.displayName = "ComboboxDropdown";

const RenderItem = ({ item, variant, showTag }) => (
  <div className="flex items-center gap-2">
    {variant === "avatar" && <Avatar size="xs" imageUrl={item.url} alt="" />}
    {variant === "userIcon" && <User aria-hidden="true" className="size-5 text-gray-400" />}
    {variant === "statusIndicator" && (
      <Circle aria-hidden="true" className={`size-3 ${item.statusColor || "text-green-500"} fill-current`} />
    )}
    <span className="text-gray-900 whitespace-nowrap">
      {item.name}
      {showTag && item.tag && <span className="text-gray-500 ml-1">{item.tag}</span>}
    </span>
  </div>
);

export default ComboboxDropdown;
