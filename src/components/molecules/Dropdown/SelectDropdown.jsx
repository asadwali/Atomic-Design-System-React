import { forwardRef, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, User, Circle, Search, X } from "lucide-react";
import { useLabels } from "../../../lib/labels";
import { mergeRefs } from "../../../lib/mergeRefs";
import { useControllableState } from "../../../lib/useControllableState";
import { useFieldIds } from "../../../lib/useFieldIds";
import { useListNavigation } from "../../../lib/useListNavigation";
import Avatar from "../../atoms/Avatar/Avatar";

const variantClasses = {
    default:
        "border border-gray-200 hover:border-gray-400 focus:border-gray-500 focus:ring-2 focus:ring-gray-200",
    primary:
        "border border-gray-200 hover:border-violet-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-200",
    secondary:
        "border border-gray-200 hover:border-blue-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-200",
    destructive:
        "border border-gray-200 hover:border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-200",
};

const sameItem = (a, b) => Boolean(a && b && a.name === b.name && a.tag === b.tag);

/**
 * Select built on the WAI-ARIA "select-only combobox" pattern.
 *
 * - Trigger: role="combobox", aria-expanded, aria-controls, aria-activedescendant.
 * - List: role="listbox"; options: role="option" with aria-selected / aria-disabled.
 * - Keys: ArrowUp/Down, Home/End, Enter/Space select, Escape closes, Tab closes,
 *   printable characters type-ahead. With `searchable`, focus moves to a search
 *   box that drives the same list.
 * - Controlled (`value`) or uncontrolled (`defaultSelected`); `onChange(item|null)`.
 * - `name` renders a hidden input (submits the item's `name`); form reset restores
 *   the default.
 */
const DropdownSelect = forwardRef(({
    label,
    id,
    name,
    items = [],
    variant = "primary",
    type = "",
    value,
    onChange,
    onBlur,
    placeholder,
    searchPlaceholder,
    noResultsText,
    clearLabel,
    clearable = true,
    placeholderIcon = <Search className="size-5" />,
    showPlaceholderIcon = false,
    defaultSelected = null,
    disabled = false,
    disabledClass = "opacity-50 cursor-not-allowed",
    className = "",
    showTag = false,
    searchable = false,
    required,
}, ref) => {
    const labels = useLabels();
    placeholder = placeholder ?? labels.selectPlaceholder;
    const { inputId: triggerId, labelId, listId } = useFieldIds(id);
    const [selected, setSelected] = useControllableState({ value, defaultValue: defaultSelected, onChange });
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");
    const rootRef = useRef(null);
    const triggerRef = useRef(null);
    const searchRef = useRef(null);
    const hiddenRef = useRef(null);
    const triggerRefs = useMemo(() => mergeRefs(triggerRef, ref), [ref]);

    const filteredItems = items.filter(
        (item) =>
            item.name.toLowerCase().includes(search.toLowerCase()) ||
            item.tag?.toLowerCase().includes(search.toLowerCase())
    );
    const optionId = useCallback((i) => `${listId}-opt-${i}`, [listId]);
    const isDisabled = useCallback((i) => Boolean(filteredItems[i]?.disabled), [filteredItems]);
    const getLabel = useCallback((i) => filteredItems[i]?.name ?? "", [filteredItems]);
    const nav = useListNavigation({ count: filteredItems.length, isDisabled, getLabel, getId: optionId });

    // Close on outside click.
    useEffect(() => {
        if (!open) return undefined;
        const handle = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", handle);
        return () => document.removeEventListener("mousedown", handle);
    }, [open]);

    // Form reset restores the default selection (uncontrolled).
    useEffect(() => {
        const form = hiddenRef.current?.form;
        if (!form || value !== undefined) return undefined;
        const onReset = () => setSelected(defaultSelected);
        form.addEventListener("reset", onReset);
        return () => form.removeEventListener("reset", onReset);
    }, [value, defaultSelected, setSelected]);

    useEffect(() => {
        if (open && searchable) searchRef.current?.focus();
    }, [open, searchable]);

    const openList = (focus = "selected") => {
        if (disabled) return;
        const selIndex = filteredItems.findIndex((i) => sameItem(i, selected));
        nav.setActive(focus === "last" ? nav.last() : selIndex >= 0 ? selIndex : nav.first());
        setOpen(true);
    };

    const closeList = (returnFocus = true) => {
        setOpen(false);
        setSearch("");
        if (returnFocus) triggerRef.current?.focus();
    };

    const handleSelect = (item) => {
        if (disabled || !item || item.disabled) return;
        setSelected(item);
        closeList();
    };

    const handleClear = () => {
        setSelected(null);
        triggerRef.current?.focus();
    };

    const onListKeyDown = (e) => {
        if (!open) {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
                e.preventDefault();
                openList(e.key === "ArrowUp" ? "last" : "selected");
            } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                const i = nav.typeAhead(e.key, filteredItems.findIndex((it) => sameItem(it, selected)));
                if (i >= 0 && filteredItems[i]) setSelected(filteredItems[i]);
            }
            return;
        }
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                nav.setActive(nav.next(nav.active));
                break;
            case "ArrowUp":
                e.preventDefault();
                nav.setActive(nav.prev(nav.active));
                break;
            case "Home":
                e.preventDefault();
                nav.setActive(nav.first());
                break;
            case "End":
                e.preventDefault();
                nav.setActive(nav.last());
                break;
            case "Enter":
                e.preventDefault();
                handleSelect(filteredItems[nav.active]);
                break;
            case " ":
                if (searchable && e.target === searchRef.current) return; // typing a space
                e.preventDefault();
                handleSelect(filteredItems[nav.active]);
                break;
            case "Escape":
                e.preventDefault();
                closeList();
                break;
            case "Tab":
                closeList(false);
                break;
            default:
                if (!searchable && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    nav.setActive(nav.typeAhead(e.key, nav.active));
                }
        }
    };

    const activeDescendant = open && nav.active >= 0 ? optionId(nav.active) : undefined;

    return (
        <div
            ref={rootRef}
            className={`w-full ${className}`}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) {
                    if (open) closeList(false);
                    onBlur?.(e);
                }
            }}
        >
            {label && (
                <label id={labelId} htmlFor={triggerId} className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}

            {name && (
                <input
                    ref={hiddenRef}
                    type="hidden"
                    name={name}
                    value={selected?.name ?? ""}
                    required={required}
                />
            )}

            <div className="relative">
                <button
                    ref={triggerRefs}
                    id={triggerId}
                    type="button"
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded={open}
                    aria-controls={open ? listId : undefined}
                    aria-labelledby={label ? `${labelId} ${triggerId}` : undefined}
                    aria-activedescendant={searchable ? undefined : activeDescendant}
                    aria-required={required || undefined}
                    disabled={disabled}
                    onClick={() => (open ? closeList() : openList())}
                    onKeyDown={onListKeyDown}
                    className={`w-full text-left rounded-md px-4 py-2 pr-16 text-sm flex justify-between items-center cursor-pointer bg-white
            ${disabled ? disabledClass : variantClasses[variant]}`}
                >
                    <span className="flex items-center gap-2">
                        {selected ? (
                            <RenderItem item={selected} type={type} showTag={showTag} />
                        ) : (
                            <span className="flex items-center gap-2 text-gray-500">
                                {showPlaceholderIcon && <span aria-hidden="true">{placeholderIcon}</span>}
                                {placeholder}
                            </span>
                        )}
                    </span>
                    <ChevronDown aria-hidden="true" className="size-4 text-gray-500 absolute right-4" />
                </button>

                {clearable && selected && !disabled && (
                    <button
                        type="button"
                        onClick={handleClear}
                        aria-label={clearLabel ?? labels.clear}
                        className="absolute right-9 top-1/2 -translate-y-1/2 rounded text-gray-400 hover:text-gray-600"
                    >
                        <X aria-hidden="true" className="size-4" />
                    </button>
                )}

                {open && !disabled && (
                    <div className="absolute z-10 mt-1 w-full bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                        {searchable && (
                            <div className="flex items-center px-3 py-2 border-b border-gray-200">
                                <Search aria-hidden="true" className="size-4 text-gray-400 mr-2" />
                                <input
                                    ref={searchRef}
                                    type="text"
                                    role="combobox"
                                    aria-expanded="true"
                                    aria-controls={listId}
                                    aria-autocomplete="list"
                                    aria-activedescendant={activeDescendant}
                                    value={search}
                                    onChange={(e) => {
                                        setSearch(e.target.value);
                                        nav.setActive(0);
                                    }}
                                    onKeyDown={onListKeyDown}
                                    placeholder={searchPlaceholder ?? labels.searchPlaceholder}
                                    aria-label={searchPlaceholder ?? labels.searchPlaceholder}
                                    className="w-full outline-none text-sm text-gray-700"
                                />
                            </div>
                        )}

                        <ul
                            id={listId}
                            role="listbox"
                            aria-labelledby={label ? labelId : undefined}
                            aria-label={label ? undefined : placeholder}
                        >
                            {filteredItems.map((item, idx) => {
                                const isSel = sameItem(item, selected);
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
                                        className={`px-4 py-2 text-sm cursor-pointer flex items-center justify-between
                    ${item.disabled ? disabledClass : "hover:bg-gray-100"}
                    ${idx === nav.active ? "bg-gray-100" : isSel ? "bg-gray-50" : ""}`}
                                    >
                                        <RenderItem item={item} type={type} showTag={showTag} />
                                        {isSel && <Check aria-hidden="true" className="size-4 text-violet-600 ml-2" />}
                                    </li>
                                );
                            })}
                        </ul>
                        {filteredItems.length === 0 && (
                            <div role="status" className="px-4 py-2 text-sm text-gray-400">
                                {noResultsText ?? labels.noResults}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
});

DropdownSelect.displayName = "DropdownSelect";

const RenderItem = ({ item, type, showTag }) => (
    <span className="flex items-center gap-2">
        {type === "avatar" && (
            <Avatar size="xs" imageUrl={item.url} alt="" />
        )}
        {type === "userIcon" && <User aria-hidden="true" className="size-5 text-gray-600" />}
        {type === "statusIndicator" && (
            <Circle
                aria-hidden="true"
                className={`size-3 ${item.statusColor || "text-green-500"} fill-current`}
            />
        )}
        <span className="text-gray-900 whitespace-nowrap">
            {item.name}
            {showTag && item.tag && (
                <span className="text-gray-500 ml-1">{item.tag}</span>
            )}
        </span>
    </span>
);

export default DropdownSelect;
