import clsx from "clsx";
import { forwardRef } from "react";
import { describedBy, useFieldIds } from "../../../lib/useFieldIds";

const VARIANT_CLASSES = {
  primary: {
    base: "border-gray-200 focus:border-violet-300 focus:ring-3 focus:ring-violet-50 focus:outline-violet-200",
    text: "text-gray-900 px-3.5 py-2.5",
    label: "text-gray-700",
    helper: "text-gray-600",
    error: "text-red-600",
  },
  danger: {
    base: "border-red-200 focus:border-red-300 focus:ring-3 focus:ring-red-50 focus:outline-red-200",
    text: "text-gray-700 px-3.5 py-2.5",
    label: "text-gray-700",
    helper: "text-red-500",
    error: "text-red-500",
  },
};

/**
 * Textarea with label, helper text and error.
 * Forwards `ref` and every native <textarea> attribute (works with
 * react-hook-form `register`, `defaultValue`, `required`, `maxLength`, …).
 */
const Textarea = forwardRef(({
  label,
  id,
  variant = "primary",
  disabled = false,
  error,
  helperText,
  rows = 4,
  className = "",
  "aria-describedby": ariaDescribedBy,
  ...rest
}, ref) => {
  const styles = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const { inputId, helperId, errorId } = useFieldIds(id);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className={clsx("mb-1 block text-sm font-medium", styles.label)}
        >
          {label}
        </label>
      )}

      <textarea
        ref={ref}
        id={inputId}
        rows={rows}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy({ error, helperText, errorId, helperId }, ariaDescribedBy)}
        className={clsx(
          "block w-full rounded-md border shadow-sm sm:text-sm",
          "transition-colors focus:outline-none focus:ring-2",
          styles.base,
          styles.text,
          {
            "bg-gray-100 cursor-not-allowed opacity-70": disabled,
            "border-red-500 ring-red-500": error,
          },
          className
        )}
        {...rest}
      />

      {error ? (
        <p id={errorId} role="alert" className={clsx("mt-1 text-sm", styles.error)}>{error}</p>
      ) : helperText ? (
        <p id={helperId} className={clsx("mt-1 text-sm", styles.helper)}>{helperText}</p>
      ) : null}
    </div>
  );
});

Textarea.displayName = "Textarea";

export default Textarea;
