import { useState, useEffect } from 'react';

/**
 * Retrasa la propagación de un valor hasta que deja de cambiar durante `delay` ms.
 * Uso habitual: evitar llamadas a la API en cada pulsación de teclado dentro de un buscador.
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Si el usuario vuelve a escribir antes de que venza el plazo, reiniciamos la espera.
    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
};
