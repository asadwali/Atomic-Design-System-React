import { useId } from 'react';

/** One id per field, used to link the label, helper text and error. */
export const useFieldIds = (id) => {
  const auto = useId();
  const base = id ?? auto;
  return {
    inputId: base,
    labelId: `${base}-label`,
    helperId: `${base}-helper`,
    errorId: `${base}-error`,
    listId: `${base}-list`,
  };
};

/** aria-describedby value for a field with optional error / helper text. */
export const describedBy = ({ error, helperText, errorId, helperId }, extra) =>
  [error ? errorId : helperText ? helperId : null, extra].filter(Boolean).join(' ') || undefined;
