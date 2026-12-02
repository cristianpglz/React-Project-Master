import {useState, useEffect } from 'react';

// Hook para manejar el valor de un input y esperar un tiempo antes de actualizarlo
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const timerId = setTimeout(() => {
    setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timerId);
  }, [value, delay]);


  return debouncedValue;

}

