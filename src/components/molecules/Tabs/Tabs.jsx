import { useLabels } from '../../../lib/labels';
import clsx from "clsx";
import { useId, useRef } from "react";
import Badge from "../../atoms/Badges/Badges";

const sizes = {
    sm: "px-2 py-1 text-sm",
    md: "px-3 py-2 text-sm",
};

const colorVariants = {
    primary: {
        outline: {
            active: "border border-violet-500 text-violet-600",
            inactive:
                "border border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300",
        },
        filled: {
            active: "bg-violet-100 text-violet-700",
            inactive: "text-gray-500 hover:text-gray-700 hover:bg-gray-200",
        },
    },
    secondary: {
        outline: {
            active: "border border-gray-500 text-gray-700",
            inactive:
                "border border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300",
        },
        filled: {
            active: "bg-gray-200 text-gray-800",
            inactive: "text-gray-500 hover:text-gray-700 hover:bg-gray-100",
        },
    },
};

/**
 * Build the DOM id Tabs gives a tab. Use it as `aria-labelledby` on the
 * matching panel when you do not pass your own `tab.id`.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const getTabId = (baseId, name) =>
    `${baseId}-tab-${String(name).replace(/\s+/g, "-")}`;

/**
 * Accessible tabs following the WAI-ARIA tabs pattern: role="tablist",
 * role="tab" with aria-selected / aria-controls, roving tabindex and
 * ArrowLeft / ArrowRight / Home / End keyboard navigation (automatic activation).
 *
 * Pair each tab with a panel via `tab.panelId`, and render the panel with
 * <TabPanel id={panelId} tabId={tab.id}>.
 */
const Tabs = ({
    tabs = [],
    onChange,
    variant = "outline", // outline | filled
    size = "md", // sm | md
    color = "primary", // primary | secondary
    className,
    badgeComponent = Badge,
    ariaLabel,
    ariaLabelledBy,
    id,
    ...props
}) => {
    const BadgeComponent = badgeComponent;
    const labels = useLabels();
    // Both the mobile <select> and the tablist need a name; fall back to a generic one.
    const listLabel = ariaLabelledBy ? ariaLabel : (ariaLabel ?? labels.tabs);
    const generatedId = useId();
    const baseId = id || generatedId;
    const tabRefs = useRef([]);

    const style = colorVariants[color]?.[variant] || colorVariants.primary[variant] || colorVariants.primary.outline;
    const currentIndex = Math.max(0, tabs.findIndex((tab) => tab.current));
    const tabIdFor = (tab) => tab.id || getTabId(baseId, tab.name);

    const focusAndSelect = (index) => {
        const target = tabs[index];
        if (!target || target.disabled) return;
        tabRefs.current[index]?.focus();
        onChange?.(target.name);
    };

    const handleKeyDown = (event, index) => {
        const count = tabs.length;
        const step = (from, dir) => {
            let i = from;
            for (let n = 0; n < count; n++) {
                i = (i + dir + count) % count;
                if (!tabs[i].disabled) return i;
            }
            return from;
        };
        let next = null;
        switch (event.key) {
            case "ArrowRight":
                next = step(index, 1);
                break;
            case "ArrowLeft":
                next = step(index, -1);
                break;
            case "Home":
                next = step(count - 1, 1);
                break;
            case "End":
                next = step(0, -1);
                break;
            default:
                return;
        }
        event.preventDefault();
        focusAndSelect(next);
    };

    return (
        <div className={clsx("w-full", className)} {...props}>
            {/* Mobile: native select (accessible by default) */}
            <div className="sm:hidden">
                <select
                    id={`${baseId}-select`}
                    aria-label={listLabel}
                    aria-labelledby={ariaLabelledBy}
                    className="block w-full rounded-md border-gray-300 focus:border-indigo-500 focus:ring-indigo-500"
                    value={tabs[currentIndex]?.name}
                    onChange={(e) => onChange?.(e.target.value)}
                >
                    {tabs.map((tab) => (
                        <option key={tab.name} value={tab.name} disabled={tab.disabled}>
                            {tab.label ?? tab.name}
                        </option>
                    ))}
                </select>
            </div>

            {/* Desktop: ARIA tabs */}
            <div className="hidden sm:block">
                <div
                    role="tablist"
                    aria-label={listLabel}
                    aria-labelledby={ariaLabelledBy}
                    aria-orientation="horizontal"
                    className="flex space-x-4 overflow-x-auto scrollbar-hide"
                >
                    {tabs.map((tab, index) => {
                        const selected = index === currentIndex;
                        return (
                            <button
                                key={tab.name}
                                ref={(el) => (tabRefs.current[index] = el)}
                                id={tabIdFor(tab)}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                aria-controls={tab.panelId}
                                aria-disabled={tab.disabled || undefined}
                                disabled={tab.disabled}
                                tabIndex={selected ? 0 : -1}
                                onClick={() => onChange?.(tab.name)}
                                onKeyDown={(e) => handleKeyDown(e, index)}
                                className={clsx(
                                    "font-medium rounded-md transition-colors min-w-32 flex justify-between items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed",
                                    sizes[size],
                                    selected ? style.active : style.inactive
                                )}
                            >
                                <span className="text-left text-nowrap">{tab.label ?? tab.name}</span>
                                {tab.badge != null && tab.badge !== "" && (
                                    <BadgeComponent {...(tab.badgeProps || {})}>
                                        {tab.badge}
                                    </BadgeComponent>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

/**
 * Panel paired with a tab. `tabId` must match the controlling tab's id
 * (`tab.id`, or `getTabId(tabsId, tab.name)` when you passed `id` to Tabs).
 */
export const TabPanel = ({ id, tabId, hidden = false, className, children, ...props }) => (
    <div
        role="tabpanel"
        id={id}
        aria-labelledby={tabId}
        tabIndex={0}
        hidden={hidden}
        className={className}
        {...props}
    >
        {children}
    </div>
);

export default Tabs;
