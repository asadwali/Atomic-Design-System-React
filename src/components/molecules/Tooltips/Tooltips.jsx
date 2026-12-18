import clsx from "clsx";
import { cloneElement, isValidElement, useEffect, useId, useState } from "react";

const tooltipBase =
    "absolute z-50 rounded-lg shadow-lg text-sm px-3 py-2 max-w-xs w-max";
const arrowBase = "absolute w-3 h-3 rotate-45";

const colors = {
    primary: {
        bg: "bg-violet-500 dark:bg-violet-500",
        textBorder: "text-white",
    },
    secondary: {
        bg: "bg-white dark:bg-gray-900",
        textBorder: "text-gray-800",
    },
    tertiary: {
        bg: "bg-violet-50 dark:bg-violet-50",
        textBorder: "text-gray-800",
    },
};

const arrowPositions = {
    "top-center": "top-0 left-1/2 -translate-x-1/2 -translate-y-1/2",
    "bottom-center": "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
    "bottom-left": "bottom-0 left-4 translate-y-1/2",
    "bottom-right": "bottom-0 right-4 translate-y-1/2",
    right: "right-0 top-1/2 -translate-y-1/2 translate-x-1/2",
    left: "left-0 top-1/2 -translate-y-1/2 -translate-x-1/2",
    none: "bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2",
};

/**
 * Accessible tooltip: the bubble has role="tooltip" and is referenced from the
 * trigger with aria-describedby. It opens on hover and on keyboard focus, and
 * closes on mouse leave, blur and Escape (WCAG 1.4.13).
 *
 * The trigger (`children`) should be focusable, e.g. a <button>. A single
 * element child receives aria-describedby directly; otherwise the wrapper does.
 */
const Tooltip = ({
    label,
    description,
    arrow = "auto",
    variant = "primary",
    alwaysVisible = false,
    className,
    id,
    children,
}) => {
    const generatedId = useId();
    const tooltipId = id || `${generatedId}-tooltip`;
    const [open, setOpen] = useState(false);
    const visible = alwaysVisible || open;

    useEffect(() => {
        if (!open) return;
        const onKey = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open]);

    const tooltipColor = colors[variant] || colors.primary;
    const singleChild = isValidElement(children);
    const trigger = singleChild
        ? cloneElement(children, {
            "aria-describedby": clsx(children.props["aria-describedby"], tooltipId) || undefined,
        })
        : children;

    return (
        <div
            className={clsx("relative inline-block", className)}
            aria-describedby={singleChild ? undefined : tooltipId}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onFocus={() => setOpen(true)}
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
        >
            {trigger}
            <div
                id={tooltipId}
                role="tooltip"
                aria-hidden={!visible}
                className={clsx(
                    tooltipBase,
                    tooltipColor.bg,
                    tooltipColor.textBorder,
                    visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none",
                    "transition-opacity duration-200",
                )}
            >
                <div className="text-xs font-semibold">{label}</div>
                {description && <div className="text-xs mt-1">{description}</div>}

                {arrow !== "none" && (
                    <div
                        aria-hidden="true"
                        className={clsx(
                            arrowBase,
                            tooltipColor.bg,
                            arrowPositions[arrow]
                        )}
                    />
                )}
            </div>
        </div>
    );
};

export default Tooltip;
