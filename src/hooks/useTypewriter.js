import { useState, useEffect } from 'react';

/**
 * Revela un texto progresivamente simulando escritura rápida.
 * @param {string} text Texto completo a mostrar.
 * @param {number} speed Intervalo en milisegundos entre cada avance.
 * @param {number} step Cantidad de caracteres que se añaden en cada paso.
 */
export function useTypewriter(text, speed = 13, step = 2) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    if (!text) return;

    const intervalId = setInterval(() => {
      setVisibleCount((prevCount) => {
        if (prevCount + step >= text.length) {
          clearInterval(intervalId);
          return text.length;
        }
        return prevCount + step;
      });
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed, step]);

  return text ? text.slice(0, visibleCount) : '';
}
