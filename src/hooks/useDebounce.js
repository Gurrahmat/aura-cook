import { useState, useEffect } from 'react';

/**
 * Debounce a rapidly changing value (e.g. search query) by delayMs.
 */
export const useDebounce = (value, delayMs = 400) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
};
