const cache = new Map();



export async function translateToSpanish(text) {
  if (!text) return '';
  if (cache.has(text)) return cache.get(text);

  const request = (async () => {
    try {
      const url = `/api/translate?client=gtx&sl=en&tl=es&dt=t&q=${encodeURIComponent(text)}`;
      const response = await fetch(url);
      if (!response.ok) return text;

      const json = await response.json();
      if (!Array.isArray(json?.[0])) return text;

      return json[0].map((chunk) => chunk[0]).join('');
    } catch {
      return text;
    }
  })();

  cache.set(text, request);
  return request;
}