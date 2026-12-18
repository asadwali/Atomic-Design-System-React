import clsx from "clsx";
import { forwardRef } from "react";
import { useCheckedInput } from "../../../lib/useCheckedInput";
import { useFieldIds } from "../../../lib/useFieldIds";
import Button from "../../atoms/Button/Button";

const sizeStyles = {
    sm: {
        tick: "size-2",
        control: "size-4",
        label: "text-sm text-gray-700 font-medium",
        description: "text-sm text-gray-600 font-normal",
        helpertext: "text-sm text-gray-600 font-medium",
        rounded: "rounded-sm",
    },
    md: {
        tick: "size-3",
        control: "size-5",
        label: "text-sm text-gray-700 font-medium",
        description: "text-sm text-gray-600 font-normal",
        helpertext: "text-sm text-gray-600 font-medium",
        rounded: "rounded-md",
    },
};

const variantStyles = {
    primary: {
        cardChecked: "border-violet-600 outline-violet-600 bg-violet-50",
        controlChecked: "border-violet-600 outline-violet-600 bg-violet-50",
        hover: "group-hover:border-violet-600 group-hover:outline-violet-600",
        focus: "peer-focus-visible:ring-2 peer-focus-visible:ring-violet-200",
        tick: "text-violet-600",
        indeterminate: "bg-violet-50 border-violet-600 outline-violet-600",
        labelChecked: "text-violet-800",
        descriptionChecked: "text-violet-600",
        iconChecked: "text-violet-700",
        helpertext: "text-violet-500"
    },
};

/**
 * Payment-method checkbox card. Controlled (`checked`) or uncontrolled
 * (`defaultChecked`). `ref` and extra props go to the native input;
 * `onChange` receives the native event. The optional action button sits
 * outside the <label>, so it never toggles the checkbox or submits a form.
 */
const PaymentCheckBoxCard = forwardRef(({
    id,
    name,
    checked: checkedProp,
    defaultChecked,
    indeterminate = false,
    onChange,
    disabled = false,
    size = "md",
    variant = "primary",
    squareCheckbox = false,
    icon,
    title,
    description,
    helperText,
    buttonLabel,
    onButtonClick,
    className,
    ...rest
}, ref) => {
    const { inputId } = useFieldIds(id);
    const { isChecked: checked, inputProps } = useCheckedInput({
        checked: checkedProp,
        defaultChecked,
        onChange,
        indeterminate,
        ref,
    });

    // card styles
    const cardClasses = clsx(
        "relative w-full flex items-start justify-between p-4 rounded-lg border transition-colors outline outline-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-violet-200",
        !checked && !indeterminate && "bg-white",
        "outline-gray-200",
        checked && variantStyles[variant].cardChecked,
        indeterminate && variantStyles[variant].indeterminate,
        !disabled && variantStyles[variant].hover,
        !disabled && variantStyles[variant].focus,
        disabled
            ? "bg-gray-50 border-gray-500 outline-gray-500 cursor-not-allowed opacity-60"
            : "cursor-pointer",
        className
    );

    // checkbox styles
    const controlClasses = clsx(
        sizeStyles[size].control,
        "relative flex items-center justify-center transition-colors border outline outline-1",
        "outline-gray-200 bg-white",
        checked && variantStyles[variant].controlChecked,
        indeterminate && variantStyles[variant].indeterminate,
        !disabled && variantStyles[variant].hover,
        !disabled && variantStyles[variant].focus,
        disabled && "bg-gray-500 border-gray-500 outline-gray-500 cursor-not-allowed",
        squareCheckbox ? sizeStyles[size].rounded : "rounded-full"
    );

    let innerMark = null;
    if (indeterminate) {
        innerMark = <div className="w-2 h-0.5 bg-current" />;
    } else if (checked) {
        innerMark = (
            <svg
                aria-hidden="true"
                className={clsx(sizeStyles[size].tick, variantStyles[variant].tick)}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <polyline points="20 6 9 17 4 12" />
            </svg>
        );
    }

    return (
        <div className={clsx("group", cardClasses)}>
            <input
                type="checkbox"
                id={inputId}
                name={name}
                disabled={disabled}
                className="peer sr-only"
                {...rest}
                {...inputProps}
            />

            {/* Left Section */}
            <div className="flex gap-4 flex-1">
                {icon && (
                    <label htmlFor={inputId} aria-hidden="true" className="shrink-0 cursor-[inherit]">
                        {icon}
                    </label>
                )}

                <div className="flex flex-col">
                    <label htmlFor={inputId} className="flex flex-col cursor-[inherit]">
                        {title && (
                            <span
                                className={clsx(
                                    sizeStyles[size].label,
                                    checked && variantStyles[variant].labelChecked
                                )}
                            >
                                {title}
                            </span>
                        )}
                        {description && (
                            <span
                                className={clsx(
                                    sizeStyles[size].description,
                                    checked && variantStyles[variant].descriptionChecked
                                )}
                            >
                                {description}
                            </span>
                        )}
                    </label>

                    {(helperText || buttonLabel) && (
                        <div className="flex items-center gap-1 mt-1">
                            {helperText && (
                                <span className={clsx(
                                    sizeStyles[size].helpertext,
                                    checked && variantStyles[variant].helpertext
                                )}>{helperText}</span>
                            )}
                            {buttonLabel && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    type="button"
                                    className="text-violet-600"
                                    disabled={disabled}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onButtonClick?.(e);
                                    }}
                                >
                                    {buttonLabel}
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Right Section - Checkbox */}
            <label htmlFor={inputId} aria-hidden="true" className={clsx(controlClasses, "cursor-[inherit]")}>
                {innerMark}
            </label>
        </div>
    );
});

PaymentCheckBoxCard.displayName = "PaymentCheckBoxCard";

export default PaymentCheckBoxCard;
