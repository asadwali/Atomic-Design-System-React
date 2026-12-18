import * as DialogPrimitive from '@radix-ui/react-dialog';
import clsx from 'clsx';
import { useLayoutEffect, useRef } from 'react';
import Button from '../../atoms/Button/Button';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : () => {};

const VARIANT_CLASSES = {
    primary: 'bg-blue-100 text-blue-600',
    warning: 'bg-yellow-100 text-yellow-600',
    danger: 'bg-red-100 text-red-600',
};

/**
 * Accessible modal dialog built on Radix Dialog: renders role="dialog" with
 * aria-modal, aria-labelledby (title) and aria-describedby (description),
 * traps focus while open, closes on Escape and restores focus on close.
 *
 * The component ships no user-facing text of its own: every visible string
 * (title, description, checkboxLabel, action labels) comes from props.
 */
const Modal = ({
    isOpen = false,
    onClose,
    title,
    description,
    textAlign = 'center',
    variant = 'primary',
    iconPosition = 'center',
    layout = 'default', // 'default' | 'inline'
    showCheckbox = false,
    checkboxLabel,
    onCheckboxChange,
    primaryAction,
    secondaryAction,
    closeOnEscape = true,
    closeOnOverlayClick = false,
    icon,
    className,
}) => {
    // Radix only restores focus to its own Dialog.Trigger. Modal is opened via
    // `isOpen`, so remember what had focus and return it on close.
    const returnFocusRef = useRef(null);
    useIsoLayoutEffect(() => {
        if (isOpen && typeof document !== 'undefined') returnFocusRef.current = document.activeElement;
    }, [isOpen]);

    const handleOpenChange = (open) => {
        if (!open) onClose?.();
    };

    const iconNode = (
        <div
            aria-hidden="true"
            className={clsx(
                'flex h-12 w-12 items-center justify-center rounded-full shrink-0',
                VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
                layout !== 'inline' && {
                    'mx-auto': iconPosition === 'center',
                    'mr-2 mb-2': iconPosition === 'left',
                }
            )}
        >
            {icon ?? <span className="text-xl font-bold">!</span>}
        </div>
    );

    const checkbox = showCheckbox && checkboxLabel && (
        <label className="flex items-center text-sm text-gray-700 w-full sm:w-auto">
            <input
                type="checkbox"
                onChange={onCheckboxChange}
                className="mr-2 size-4 text-blue-600 border-gray-300 rounded"
            />
            {checkboxLabel}
        </label>
    );

    const renderButtons = (buttonClassName) => (
        <>
            {secondaryAction?.label && (
                <Button
                    type="button"
                    variant="outline"
                    size="base"
                    className={buttonClassName}
                    onClick={secondaryAction.onClick || onClose}
                >
                    {secondaryAction.label}
                </Button>
            )}
            {primaryAction?.label && (
                <Button
                    type="button"
                    variant={variant}
                    size="base"
                    className={buttonClassName}
                    onClick={primaryAction.onClick}
                >
                    {primaryAction.label}
                </Button>
            )}
        </>
    );

    return (
        <DialogPrimitive.Root open={isOpen} onOpenChange={handleOpenChange}>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
                <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center">
                    <DialogPrimitive.Content
                        aria-modal="true"
                        onCloseAutoFocus={(e) => {
                            e.preventDefault();
                            const el = returnFocusRef.current;
                            if (el && el.isConnected && typeof el.focus === 'function') el.focus();
                        }}
                        className={clsx(
                            'pointer-events-auto bg-white rounded-lg shadow-lg mx-4 p-6 focus:outline-none',
                            className
                        )}
                        {...(!description && { 'aria-describedby': undefined })}
                        onEscapeKeyDown={(e) => {
                            if (!closeOnEscape) e.preventDefault();
                        }}
                        onPointerDownOutside={(e) => {
                            if (!closeOnOverlayClick) e.preventDefault();
                        }}
                        onInteractOutside={(e) => {
                            if (!closeOnOverlayClick) e.preventDefault();
                        }}
                    >
                        {layout === 'inline' ? (
                            <div className="flex flex-col gap-4">
                                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                                    {iconNode}
                                    <div className="flex flex-col items-center sm:items-start">
                                        <DialogPrimitive.Title className="text-xl font-semibold text-gray-900">
                                            {title}
                                        </DialogPrimitive.Title>
                                        {description && (
                                            <DialogPrimitive.Description className="mt-1 text-base font-normal text-gray-600">
                                                {description}
                                            </DialogPrimitive.Description>
                                        )}
                                        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 w-full mt-5">
                                            {checkbox}
                                            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                                                {renderButtons('w-full sm:w-auto')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <>
                                {iconNode}
                                <div
                                    className={clsx('mt-4', {
                                        'text-center': textAlign === 'center',
                                        'text-left': textAlign === 'left',
                                    })}
                                >
                                    <DialogPrimitive.Title className="text-xl font-semibold text-gray-900">
                                        {title}
                                    </DialogPrimitive.Title>
                                    {description && (
                                        <DialogPrimitive.Description className="mt-2 text-base font-normal text-gray-600">
                                            {description}
                                        </DialogPrimitive.Description>
                                    )}
                                </div>
                                {checkbox && <div className="mt-4">{checkbox}</div>}
                                <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3 w-full">
                                    {renderButtons('w-full sm:flex-1')}
                                </div>
                            </>
                        )}
                    </DialogPrimitive.Content>
                </div>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
};

export default Modal;
