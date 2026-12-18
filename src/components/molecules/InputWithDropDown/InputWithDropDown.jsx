import { ChevronDownIcon } from "@heroicons/react/24/solid";
import { forwardRef } from "react";
import { cn } from "@/lib/utils";
import { useLabels } from "../../../lib/labels";
import { useControllableState } from "../../../lib/useControllableState";
import { describedBy, useFieldIds } from "../../../lib/useFieldIds";

const sizeClasses = {
    sm: "h-8 px-2 text-sm",
    default: "h-10 px-3 text-base",
    lg: "h-12 px-4 text-lg",
};

const variantClasses = {
    default:
        "border border-gray-200 bg-background text-foreground placeholder:text-muted-foreground focus-within:outline focus-within:outline-2 focus-within:outline-violet-300 focus-within:ring-2 focus-within:ring-violet-200",
    primary:
        "bg-violet-100 text-violet-800 border border-violet-300 focus-within:outline focus-within:outline-2 focus-within:outline-violet-500 focus-within:ring-2 focus-within:ring-violet-400",
    secondary:
        "bg-gray-100 text-gray-800 border border-gray-300 focus-within:outline focus-within:outline-2 focus-within:outline-gray-500 focus-within:ring-2 focus-within:ring-gray-400",
    destructive:
        "bg-red-100 text-red-800 border border-red-300 focus-within:outline focus-within:outline-2 focus-within:outline-red-500 focus-within:ring-2 focus-within:ring-red-400",
};

/**
 * Text input with an attached unit / currency <select>.
 *
 * - `ref` and every native input attribute go to the <input>.
 * - The select is controlled (`dropdown.value`) or uncontrolled
 *   (`dropdown.defaultValue`); `dropdown.onChange(value)` reports changes.
 * - The select is named by `dropdown.label` (default `labels.unit`).
 */
const InputWithDropDown = forwardRef(({
    label,
    id,
    name,
    type = "text",
    leftIcon,
    rightIcon,
    dropdown,
    error,
    helperText,
    className,
    disabled = false,
    size = "default",
    variant = "default",
    "aria-describedby": ariaDescribedBy,
    ...rest
}, ref) => {
    const labels = useLabels();
    const { inputId, helperId, errorId } = useFieldIds(id);
    const selectId = `${inputId}-unit`;
    const [unit, setUnit] = useControllableState({
        value: dropdown?.value,
        defaultValue: dropdown?.defaultValue ?? dropdown?.options?.[0],
        onChange: dropdown?.onChange,
    });

    const renderDropdown = (isLeft) => (
        <div className={cn("relative", isLeft ? "order-first mr-2" : "ml-2")}>
            <select
                id={selectId}
                name={dropdown.name}
                disabled={disabled}
                value={unit ?? ""}
                onChange={(e) => setUnit(e.target.value)}
                aria-label={dropdown.label ?? labels.unit}
                className="appearance-none bg-transparent py-1.5 pr-6 pl-2 text-base text-gray-700 sm:text-sm focus:outline-none focus:ring-0 focus:border-none"
            >
                {dropdown.options.map((opt) => (
                    <option key={opt} value={opt}>
                        {opt}
                    </option>
                ))}
            </select>

            <ChevronDownIcon
                aria-hidden="true"
                className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-5 text-gray-500 sm:size-4"
            />
        </div>
    );

    return (
        <div className={cn("w-full", className)}>
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
                    {label}
                </label>
            )}

            <div className="mt-2">
                <div
                    className={cn(
                        "flex items-center rounded-md transition",
                        sizeClasses[size],
                        variantClasses[variant],
                        disabled && "opacity-50 cursor-not-allowed",
                        error && "border-destructive ring-1 ring-destructive"
                    )}
                >
                    {leftIcon && (
                        <div aria-hidden="true" className="shrink-0 text-base text-gray-600 select-none sm:text-sm mr-2">
                            {leftIcon}
                        </div>
                    )}

                    {dropdown && rightIcon && renderDropdown(true)}

                    <input
                        ref={ref}
                        id={inputId}
                        name={name}
                        type={type}
                        disabled={disabled}
                        aria-invalid={error ? true : undefined}
                        aria-describedby={describedBy({ error, helperText, errorId, helperId }, ariaDescribedBy)}
                        className={cn(
                            "block min-w-0 grow bg-transparent focus:outline-none",
                            sizeClasses[size],
                            "text-gray-900 placeholder:text-gray-400"
                        )}
                        {...rest}
                    />

                    {rightIcon && (
                        <div aria-hidden="true" className="shrink-0 text-base text-gray-500 select-none sm:text-sm ml-2">
                            {rightIcon}
                        </div>
                    )}

                    {dropdown && !rightIcon && renderDropdown(false)}
                </div>

                {helperText && !error && (
                    <p id={helperId} className="text-xs text-gray-600 mt-1">{helperText}</p>
                )}

                {error && (
                    <p id={errorId} role="alert" className="text-xs text-red-600 mt-1">{error}</p>
                )}
            </div>
        </div>
    );
});

InputWithDropDown.displayName = "InputWithDropDown";

export default InputWithDropDown;
