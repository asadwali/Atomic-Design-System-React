import clsx from "clsx";
import { useId, useRef } from "react";
import { useLabels } from "../../../lib/labels";

const SIZE_CLASSES = {
  sm: "size-10 text-sm",
  md: "size-12 text-base",
  lg: "size-14 text-lg",
};

/**
 * One-time-code input split into digit boxes.
 *
 * - The boxes form a role="group" named by `label` (or `labels.verificationCode`);
 *   each box is named "Digit n of N" (`labels.otpDigit`).
 * - Pasting a code (or SMS autofill via autocomplete="one-time-code") fills
 *   every box at once.
 * - `name` is submitted through a hidden input holding the whole code.
 */
const OTPInput = ({
  value = "",
  onChange,
  length = 4, // 4 or 6
  size = "md", // sm, md, lg
  label,
  helperText,
  error = "",
  disabled = false,
  name = "otp",
  id,
}) => {
  const labels = useLabels();
  const autoId = useId();
  const baseId = id ?? autoId;
  const labelId = `${baseId}-label`;
  const messageId = `${baseId}-message`;
  const inputs = useRef([]);

  const fill = (digits, start = 0) => {
    const chars = value.padEnd(length, " ").split("").slice(0, length);
    digits.split("").forEach((d, k) => {
      if (start + k < length) chars[start + k] = d;
    });
    const next = chars.join("").replace(/\s+$/, "").replace(/ /g, "");
    onChange?.(next.slice(0, length));
    const lastIndex = Math.min(start + digits.length, length) - 1;
    inputs.current[Math.min(lastIndex + 1, length - 1)]?.focus();
  };

  const handleChange = (e, i) => {
    const digits = e.target.value.replace(/\D/g, "");
    if (!digits) return;
    // Several digits in the first box: SMS autofill. Otherwise keep the last typed digit.
    const isAutofill = i === 0 && digits.length > 2;
    if (isAutofill) fill(digits.slice(0, length), 0);
    else fill(digits.slice(-1), i);
  };

  const handlePaste = (e, i) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
    if (!digits) return;
    e.preventDefault();
    fill(digits, digits.length >= length ? 0 : i);
  };

  const handleKeyDown = (e, i) => {
    if (e.key === "Backspace" && !value[i] && i > 0) {
      const newValue = value.split("");
      newValue[i - 1] = "";
      onChange?.(newValue.join(""));
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowLeft" && i > 0) {
      e.preventDefault();
      inputs.current[i - 1]?.focus();
    } else if (e.key === "ArrowRight" && i < length - 1) {
      e.preventDefault();
      inputs.current[i + 1]?.focus();
    }
  };

  return (
    <div className="w-full">
      {label && (
        <span id={labelId} className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </span>
      )}

      {name && <input type="hidden" name={name} value={value} />}

      <div
        role="group"
        aria-labelledby={label ? labelId : undefined}
        aria-label={label ? undefined : labels.verificationCode}
        aria-describedby={error || helperText ? messageId : undefined}
        className="flex gap-2"
      >
        {Array.from({ length }).map((_, i) => (
          <span key={i} className="contents">
            {length === 6 && i === 3 && (
              <span
                aria-hidden="true"
                className={clsx(
                  "flex items-center justify-center",
                  SIZE_CLASSES[size],
                  "text-6xl font-bold text-gray-300"
                )}
              >
                -
              </span>
            )}
            <input
              ref={(el) => (inputs.current[i] = el)}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={i === 0 ? length : 1}
              aria-label={labels.otpDigit(i + 1, length)}
              aria-invalid={error ? true : undefined}
              disabled={disabled}
              value={value[i] || ""}
              onChange={(e) => handleChange(e, i)}
              onPaste={(e) => handlePaste(e, i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              onFocus={(e) => e.target.select()}
              className={clsx(
                "border border-gray-200 rounded text-center focus:outline-none focus:ring-2 focus:ring-violet-400",
                SIZE_CLASSES[size],
                {
                  "bg-gray-100 text-gray-400": disabled,
                  "border-red-500 ring-red-500": error,
                }
              )}
            />
          </span>
        ))}
      </div>

      {error ? (
        <p id={messageId} role="alert" className="mt-1 text-sm text-red-600">{error}</p>
      ) : helperText ? (
        <p id={messageId} className="mt-1 text-sm text-gray-600">{helperText}</p>
      ) : null}
    </div>
  );
};

export default OTPInput;
