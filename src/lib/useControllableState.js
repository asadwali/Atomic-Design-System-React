import { useCallback, useRef, useState } from 'react';

/**
 * Controlled when `value !== undefined`; otherwise internal state seeded from
 * `defaultValue`. `setValue(next, ...extra)` updates internal state (when
 * uncontrolled) and always calls `onChange(next, ...extra)`.
 */
export const useControllableState = ({ value, defaultValue, onChange }) => {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const setValue = useCallback(
    (next, ...rest) => {
      if (!isControlled) setInner(next);
      onChangeRef.current?.(next, ...rest);
    },
    [isControlled]
  );
  return [isControlled ? value : inner, setValue];
};
