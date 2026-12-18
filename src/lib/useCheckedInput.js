import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { mergeRefs } from './mergeRefs';

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * Shared checked-state logic for checkbox-like components (cards, toggles).
 *
 * - Controlled when `checked !== undefined`, otherwise uncontrolled
 *   (`defaultChecked`), with the native input as the source of truth.
 * - The visual state mirrors the DOM input, so values written through the ref
 *   (react-hook-form `register` defaults) and form resets are reflected.
 * - `onChange` receives the native change event (same as <input>), which keeps
 *   `{...register('field')}` working.
 */
export const useCheckedInput = ({ checked, defaultChecked, onChange, indeterminate, ref }) => {
  const inputRef = useRef(null);
  const isControlled = checked !== undefined;
  const [inner, setInner] = useState(Boolean(defaultChecked));

  useIsoLayoutEffect(() => {
    const el = inputRef.current;
    if (!el || isControlled) return undefined;
    setInner(el.checked);
    const form = el.form;
    if (!form) return undefined;
    // The reset event fires before the browser restores defaults.
    const onReset = () => setTimeout(() => setInner(el.checked), 0);
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  }, [isControlled]);

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate);
  }, [indeterminate]);

  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref]);

  const handleChange = (event) => {
    if (!isControlled) setInner(event.target.checked);
    onChange?.(event);
  };

  return {
    isChecked: isControlled ? Boolean(checked) : inner,
    inputProps: {
      ref: setRefs,
      onChange: handleChange,
      ...(isControlled ? { checked: Boolean(checked) } : { defaultChecked: Boolean(defaultChecked) }),
    },
  };
};
