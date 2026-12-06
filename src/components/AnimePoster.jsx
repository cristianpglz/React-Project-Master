import { useEffect, useState } from 'react';

// Caché compartida en memoria para no repetir consultas GraphQL por el mismo título.
const posterCache = new Map();

const ANILIST_POSTER_QUERY = `
  query ($search: String) {
    Page(perPage: 1) {
      media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
        coverImage { large }
      }
    }
  }
`;

async function parseJsonIfOk(response) {
  if (!response.ok) return null;
  return response.json();
}

/**
 * Busca una portada de respaldo en AniList a partir del título del anime.
 * Se usa cuando Kitsu no devuelve imagen o su URL falla al cargar.
 */
export async function fetchAniListPoster(title) {
  if (!title) return null;
  if (posterCache.has(title)) return posterCache.get(title);

  const request = (async () => {
    try {
      const response = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query: ANILIST_POSTER_QUERY, variables: { search: title } }),
      });

      const json = await parseJsonIfOk(response);
      return json?.data?.Page?.media?.[0]?.coverImage?.large || null;
    } catch {
      return null;
    }
  })();

  posterCache.set(title, request);
  return request;
}

/**
 * Muestra la portada del anime con respaldo automático en AniList.
 * Si tanto Kitsu como AniList carecen de imagen, pinta un bloque neutro "Sin portada".
 */
export function AnimePoster({ src, title, style }) {
  const [imageUrl, setImageUrl] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);

  // Reiniciamos el estado cuando la misma tarjeta recibe otro anime (p. ej. cambio de página).
  useEffect(() => {
    setImageUrl(src);
    setTriedFallback(false);
  }, [src, title]);

  useEffect(() => {
    if (imageUrl || triedFallback) return;

    let cancelled = false;
    fetchAniListPoster(title).then((anilistPosterUrl) => {
      if (cancelled) return;
      if (anilistPosterUrl) setImageUrl(anilistPosterUrl);
      // Marcamos el intento al resolver para no quedar bloqueados si StrictMode aborta el primer montaje.
      setTriedFallback(true);
    });

    return () => {
      cancelled = true;
    };
  }, [imageUrl, triedFallback, title]);

  if (!imageUrl && !triedFallback) {
    return <div className="anime-card--skeleton-img" style={style} />;
  }

  if (!imageUrl) {
    return (
      <div
        style={{
          width: '100%',
          height: '250px',
          display: 'grid',
          placeItems: 'center',
          background: 'var(--bg-elevated)',
          color: 'var(--text-secondary)',
          ...style,
        }}
      >
        Sin portada
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      onError={() => {
        // Limpiar imageUrl dispara el efecto de respaldo en AniList una única vez.
        if (!triedFallback) setImageUrl(null);
      }}
      style={{ width: '100%', height: '250px', objectFit: 'cover', ...style }}
    />
  );
}
