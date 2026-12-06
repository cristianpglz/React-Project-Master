import { useState, useEffect } from 'react';

/**
 * Hook genérico para peticiones GET.
 * Centraliza los estados `data`, `loading` y `error`, y cancela la petición
 * anterior cuando cambia `url` o el componente se desmonta.
 */
export const useFetch = (url) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  useEffect(() => {
    // Si no hay URL (p. ej. falta un filtro obligatorio), reseteamos estados sin consultar.
    if (!url) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    const controller = new AbortController();

    async function fetchData() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url, { signal: controller.signal });

        // fetch() no rechaza la promesa en códigos 4xx/5xx; comprobamos response.ok manualmente.
        if (!response.ok) {
          throw new Error(`Error HTTP ${response.status}`);
        }

        const json = await response.json();
        setData(json);
      } catch (fetchError) {
        // Las cancelaciones intencionadas al cambiar rápido de filtro/página no son errores reales.
        if (fetchError.name === 'AbortError') return;

        setData(null);
        setError(fetchError.message || 'No se pudieron cargar los datos');
      } finally {
        // Evitamos apagar el indicador de carga si una nueva petición ya tomó el relevo.
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchData();

    // Cleanup: aborta la petición en vuelo al desmontar o antes de lanzar la siguiente.
    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
};
