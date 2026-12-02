import { useState, useEffect } from 'react';

export function useTypewriter(text, speed = 13, step = 2) {
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    setVisibleCount(0);
    if (!text) return;

    const intervalId = setInterval(() => {
      setVisibleCount((prev) => {
        if (prev + step >= text.length) {
          clearInterval(intervalId);
          return text.length;
        }
        return prev + step;
      });
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed, step]);

  return text ? text.slice(0, visibleCount) : '';
}