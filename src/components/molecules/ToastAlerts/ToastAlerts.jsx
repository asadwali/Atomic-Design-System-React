import clsx from 'clsx';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

const typeStyles = {
  primary: {
    iconBg: 'bg-blue-100 dark:bg-blue-800',
    iconText: 'text-blue-500 dark:text-blue-200',
  },
  success: {
    iconBg: 'bg-green-100 dark:bg-green-800',
    iconText: 'text-green-500 dark:text-green-200',
  },
  warning: {
    iconBg: 'bg-orange-100 dark:bg-orange-700',
    iconText: 'text-orange-500 dark:text-orange-200',
  },
  error: {
    iconBg: 'bg-red-100 dark:bg-red-800',
    iconText: 'text-red-500 dark:text-red-200',
  },
};

/**
 * A single toast.
 *
 * - `open` shows / hides it (defaults to true so it can be rendered directly).
 * - `duration` (ms) auto-dismisses it by calling `onClose`; the timer pauses
 *   while the toast is hovered or focused. `null` / `0` disables the timer.
 * - Errors and warnings use role="alert"; other types use role="status".
 *
 * No user-facing text is built in: pass `title`, `description` and
 * `closeLabel` (the close button's accessible name).
 */
const Toast = ({
  type = 'primary', // 'primary' | 'success' | 'warning' | 'error'
  title,
  description,
  icon,
  open = true,
  duration = null,
  onClose,
  closeLabel,
  showClose = true,
  className = '',
}) => {
  const styles = typeStyles[type] || typeStyles.primary;
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(duration);
  const startedRef = useRef(0);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Reset the remaining time whenever the toast is (re)opened or duration changes.
  useEffect(() => {
    remainingRef.current = duration;
  }, [open, duration]);

  useEffect(() => {
    if (!open || !duration || paused) return;
    startedRef.current = Date.now();
    const timer = setTimeout(() => onCloseRef.current?.(), remainingRef.current);
    return () => {
      clearTimeout(timer);
      remainingRef.current -= Date.now() - startedRef.current;
    };
  }, [open, duration, paused]);

  if (!open) return null;

  const assertive = type === 'error' || type === 'warning';

  return (
    <div
      role={assertive ? 'alert' : 'status'}
      aria-live={assertive ? 'assertive' : 'polite'}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      className={clsx(
        'relative flex items-start rounded-xl p-4 pr-12 bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300',
        className
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className={clsx(
            'inline-flex items-center justify-center size-8 rounded-lg shrink-0 mr-4',
            styles.iconBg,
            styles.iconText
          )}
        >
          {icon}
        </div>
      )}

      <div className="flex-1 text-sm font-normal">
        {title && <div className="font-semibold text-gray-900 dark:text-white mb-1">{title}</div>}
        {description && <div>{description}</div>}
      </div>

      {showClose && onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-900 dark:text-gray-500 dark:hover:text-white p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300"
          aria-label={closeLabel}
        >
          <svg
            aria-hidden="true"
            className="size-3"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 14 14"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="m1 1 6 6m0 0 6 6M7 7l6-6M7 7l-6 6"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

const ToastContext = createContext(null);

const positionClasses = {
  'top-right': 'top-4 right-4 items-end',
  'top-left': 'top-4 left-4 items-start',
  'bottom-right': 'bottom-4 right-4 items-end',
  'bottom-left': 'bottom-4 left-4 items-start',
  'top-center': 'top-4 left-1/2 -translate-x-1/2 items-center',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2 items-center',
};

let toastCounter = 0;

/**
 * Central toast system: wrap your app once, then call `useToast().toast({...})`.
 * Manages the queue, show / hide and timers, and caps how many toasts are
 * visible at once (`maxToasts`).
 */
export const ToastProvider = ({
  children,
  duration = 5000,
  maxToasts = 3,
  position = 'top-right',
  closeLabel,
  regionLabel,
  className,
}) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => (id == null ? [] : list.filter((t) => t.id !== id)));
  }, []);

  const toast = useCallback(
    (options) => {
      const id = options.id ?? `toast-${++toastCounter}`;
      setToasts((list) => {
        const next = [...list.filter((t) => t.id !== id), { ...options, id }];
        return next.slice(-maxToasts);
      });
      return id;
    },
    [maxToasts]
  );

  const value = useMemo(() => ({ toast, dismiss, toasts }), [toast, dismiss, toasts]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        aria-label={regionLabel}
        className={clsx(
          'fixed z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none',
          positionClasses[position] || positionClasses['top-right'],
          className
        )}
      >
        {toasts.map(({ id, duration: d, onClose, ...rest }) => (
          <div key={id} className="pointer-events-auto w-full shadow-lg rounded-xl">
            <Toast
              closeLabel={closeLabel}
              {...rest}
              duration={d === undefined ? duration : d}
              onClose={() => {
                dismiss(id);
                onClose?.();
              }}
            />
          </div>
        ))}
      </section>
    </ToastContext.Provider>
  );
};

/** Returns `{ toast, dismiss, toasts }`. Must be used inside <ToastProvider>. */
// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside <ToastProvider>.');
  }
  return ctx;
};

export default Toast;
