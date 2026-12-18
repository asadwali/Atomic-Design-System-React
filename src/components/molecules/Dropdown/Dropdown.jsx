import clsx from "clsx";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useListNavigation } from "../../../lib/useListNavigation";

/**
 * Menu panel (WAI-ARIA menu pattern): role="menu" with <button role="menuitem">
 * items, or role="menuitemcheckbox" + aria-checked when `withCheckbox`.
 * Roving focus: ArrowUp/Down, Home/End, type-ahead; Enter/Space activate;
 * Escape calls `onClose`. Pass `autoFocus` to focus the first item on mount
 * (e.g. when the panel is opened from a button).
 */
const Dropdowns = ({
  items = [],
  withDivider = false,
  withIcons = false,
  withCheckbox = false,
  withHeader = "",
  withShortcuts = false,
  withCount = false,
  onSelect,
  onClose,
  autoFocus = false,
  ariaLabel,
  ariaLabelledBy,
  className,
  ...props
}) => {
  const menuId = useId();
  const itemRefs = useRef([]);
  const [checkedState, setCheckedState] = useState(() =>
    items.map((item) => item.checked || false)
  );

  const isDisabled = useCallback((i) => Boolean(items[i]?.disabled), [items]);
  const getLabel = useCallback((i) => (typeof items[i]?.label === "string" ? items[i].label : ""), [items]);
  const nav = useListNavigation({ count: items.length, isDisabled, getLabel });
  const focusIndex = nav.active >= 0 ? nav.active : nav.first();

  const focusItem = (i) => {
    if (i < 0) return;
    nav.setActive(i);
    itemRefs.current[i]?.focus();
  };

  useEffect(() => {
    if (autoFocus) focusItem(nav.first());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoFocus]);

  const activate = (idx) => {
    const item = items[idx];
    if (!item || item.disabled) return;
    if (withCheckbox) {
      const next = !checkedState[idx];
      setCheckedState((prev) => prev.map((v, i) => (i === idx ? next : v)));
      onSelect?.({ ...item, checked: next });
    } else {
      onSelect?.(item);
    }
  };

  const onKeyDown = (e, idx) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focusItem(nav.next(idx));
        break;
      case "ArrowUp":
        e.preventDefault();
        focusItem(nav.prev(idx));
        break;
      case "Home":
        e.preventDefault();
        focusItem(nav.first());
        break;
      case "End":
        e.preventDefault();
        focusItem(nav.last());
        break;
      case "Escape":
        if (onClose) {
          e.preventDefault();
          onClose();
        }
        break;
      default:
        if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
          focusItem(nav.typeAhead(e.key, idx));
        }
    }
  };

  return (
    <div className={clsx("relative inline-block text-left", className)} {...props}>
      <div className="relative z-10 mt-2 w-56 origin-top-right border border-gray-100 rounded-md bg-white shadow-lg ring-1 ring-gray-100 focus:outline-none">
        {withHeader && (
          <div id={`${menuId}-header`} className="px-4 py-2 border-b border-gray-100">
            {typeof withHeader === "string" ? (
              <span className="text-sm font-semibold text-gray-700">{withHeader}</span>
            ) : (
              withHeader
            )}
          </div>
        )}

        <div
          role="menu"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : ariaLabelledBy ?? (typeof withHeader === "string" && withHeader ? `${menuId}-header` : undefined)}
          aria-orientation="vertical"
          className="py-1"
        >
          {items.map((item, idx) => {
            const showDivider =
              withDivider && ((idx + 1) % 3 === 0 || idx === items.length - 2);
            const isChecked = checkedState[idx];

            return (
              <div key={idx} role="none">
                <button
                  ref={(el) => (itemRefs.current[idx] = el)}
                  type="button"
                  role={withCheckbox ? "menuitemcheckbox" : "menuitem"}
                  aria-checked={withCheckbox ? Boolean(isChecked) : undefined}
                  aria-disabled={item.disabled || undefined}
                  tabIndex={idx === focusIndex ? 0 : -1}
                  onClick={() => activate(idx)}
                  onKeyDown={(e) => onKeyDown(e, idx)}
                  onFocus={() => nav.setActive(idx)}
                  className={clsx(
                    "w-full flex justify-between items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 focus:bg-gray-100 focus:outline-none cursor-pointer text-left",
                    { "font-semibold": withCheckbox && isChecked },
                    item.disabled && "opacity-50 cursor-not-allowed"
                  )}
                >
                  <span className="flex items-center gap-2">
                    {withCheckbox && (
                      <span
                        aria-hidden="true"
                        className={clsx(
                          "size-4 rounded-sm border flex items-center justify-center",
                          isChecked ? "border-violet-600 bg-violet-50 text-violet-600" : "border-gray-300"
                        )}
                      >
                        {isChecked && (
                          <svg className="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        )}
                      </span>
                    )}

                    {withIcons && item.icon && (
                      <span aria-hidden="true" className="size-4">{item.icon}</span>
                    )}

                    <span>{item.label}</span>
                  </span>

                  <span className="flex items-center gap-2">
                    {withCount && item.count !== undefined && (
                      <span className="text-xs text-gray-500">{item.count}</span>
                    )}
                    {withShortcuts && item.shortcut && (
                      <span aria-hidden="true" className="text-xs text-gray-400">{item.shortcut}</span>
                    )}
                  </span>
                </button>

                {showDivider && <hr role="separator" className="my-1 border-gray-200" />}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dropdowns;
