// Caché en memoria con las promesas de traducción para no repetir peticiones
// al reabrir un anime o durante el doble montaje de React StrictMode.
const translationCache = new Map();

/**
 * Traduce una sinopsis de inglés a español usando el proxy local `/api/translate`
 * configurado en `vite.config.js` (evita el bloqueo CORS del endpoint de Google).
 * Si el servicio falla, devuelve el texto original para no dejar la ficha vacía.
 */
export async function translateToSpanish(text) {
  if (!text) return '';
  if (translationCache.has(text)) return translationCache.get(text);

  const request = (async () => {
    try {
      const url = `/api/translate?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      if (!response.ok) return text;

      const json = await response.json();
      // La respuesta devuelve los segmentos traducidos dentro de json[0], cada uno en segment[0].
      if (!Array.isArray(json?.[0])) return text;

      return json[0].map((segment) => segment[0]).join('');
    } catch {
      return text;
    }
  })();

  translationCache.set(text, request);
  return request;
}
