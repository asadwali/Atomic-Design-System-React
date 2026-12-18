import { cn } from "@/lib/utils";
import { forwardRef } from "react";
import { describedBy, useFieldIds } from "../../../lib/useFieldIds";

const sizeClasses = {
    sm: "h-8 px-2 text-sm",
    default: "h-10 px-3 text-base",
    lg: "h-12 px-4 text-lg",
};

const variantClasses = {
    default:
        "border border-gray-200 bg-background text-foreground placeholder:text-muted-foreground focus:ring-3 focus:ring-violet-50 focus:outline-violet-300",
    primary:
        "border border-gray-200 bg-primary text-primary-foreground placeholder:text-primary-foreground/60 focus:ring-2 focus:ring-primary",
    secondary:
        "border border-gray-200 bg-secondary text-secondary-foreground placeholder:text-secondary-foreground/60 focus:ring-2 focus:ring-secondary",
    destructive:
        "border border-gray-200 bg-destructive text-destructive-foreground placeholder:text-destructive-foreground/70 focus:ring-2 focus:ring-destructive",
};

const baseInteraction =
    "w-full appearance-none rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-ring";

/**
 * Text input with label, helper text and error.
 * Forwards `ref` and every native <input> attribute (works with react-hook-form
 * `register`). The label is linked with htmlFor; on error the input gets
 * aria-invalid and aria-describedby pointing at the error text.
 */
const Input = forwardRef(({
    label,
    id,
    type = "text",
    size = "default",
    variant = "default",
    iconLeft,
    iconRight,
    error,
    fixedLeftText,
    fixedRightText,
    helperText,
    className,
    "aria-describedby": ariaDescribedBy,
    ...props
}, ref) => {
    const { inputId, helperId, errorId } = useFieldIds(id);

    return (
        <div className="w-full space-y-1">
            {label && (
                <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
                    {label}
                </label>
            )}

            <div className="relative">
                {iconLeft && (
                    <div aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-600">
                        {iconLeft}
                    </div>
                )}

                {fixedLeftText && (
                    <div aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-gray-900 pointer-events-none whitespace-nowrap">
                        {fixedLeftText}
                    </div>
                )}

                <input
                    ref={ref}
                    id={inputId}
                    type={type}
                    data-slot="input"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={describedBy({ error, helperText, errorId, helperId }, ariaDescribedBy)}
                    className={cn(
                        baseInteraction,
                        sizeClasses[size],
                        variantClasses[variant],
                        iconLeft && "pl-10",
                        fixedLeftText && "pl-[70px]",
                        (iconRight || fixedRightText) && "pr-10",
                        error && "border-destructive ring-destructive focus:ring-destructive",
                        className
                    )}
                    {...props}
                />

                {fixedRightText && (
                    <div aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-900 pointer-events-none whitespace-nowrap">
                        {fixedRightText}
                    </div>
                )}

                {iconRight && !fixedRightText && (
                    <div aria-hidden="true" className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-900">
                        {iconRight}
                    </div>
                )}
            </div>

            {helperText && !error && (
                <p id={helperId} className="text-xs text-gray-600 mt-2">{helperText}</p>
            )}

            {error && (
                <p id={errorId} role="alert" className="mt-2 text-xs text-red-600">{error}</p>
            )}
        </div>
    );
});

Input.displayName = "Input";

export default Input;
