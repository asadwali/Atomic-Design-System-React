import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Active-option tracking for listbox / menu widgets (WAI-ARIA APG):
 * next / previous / first / last skip disabled entries, and `typeAhead`
 * jumps to the next entry whose label starts with the typed characters.
 */
export const useListNavigation = ({ count, isDisabled = () => false, getLabel = () => '', getId }) => {
  const [active, setActive] = useState(-1);
  const typed = useRef({ text: '', at: 0 });

  const step = useCallback(
    (from, dir) => {
      if (count === 0) return -1;
      let i = from;
      for (let n = 0; n < count; n++) {
        i = (i + dir + count) % count;
        if (!isDisabled(i)) return i;
      }
      return -1;
    },
    [count, isDisabled]
  );

  const first = useCallback(() => step(-1, 1), [step]);
  const last = useCallback(() => step(0, -1), [step]);
  const next = useCallback((from) => step(from < 0 ? -1 : from, 1), [step]);
  const prev = useCallback((from) => (from < 0 ? last() : step(from, -1)), [step, last]);

  const typeAhead = useCallback(
    (char, from) => {
      const now = Date.now();
      const text = now - typed.current.at < 500 ? typed.current.text + char : char;
      typed.current = { text, at: now };
      const needle = text.toLowerCase();
      for (let n = 1; n <= count; n++) {
        const i = ((from < 0 ? -1 : from) + n) % count;
        if (!isDisabled(i) && String(getLabel(i)).toLowerCase().startsWith(needle)) return i;
      }
      return from;
    },
    [count, isDisabled, getLabel]
  );

  // Keep the active option visible in scrollable lists.
  useEffect(() => {
    if (active < 0 || !getId || typeof document === 'undefined') return;
    document.getElementById(getId(active))?.scrollIntoView?.({ block: 'nearest' });
  }, [active, getId]);

  // Clamp when the list shrinks (e.g. filtering).
  useEffect(() => {
    if (active >= count) setActive(count > 0 ? first() : -1);
  }, [active, count, first]);

  return { active, setActive, first, last, next, prev, typeAhead };
};
