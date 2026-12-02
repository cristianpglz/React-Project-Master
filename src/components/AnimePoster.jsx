import { useEffect, useState } from 'react';

const posterCache = new Map();

export async function fetchAniListPoster(title) {
  if (!title) return null;
  if (posterCache.has(title)) return posterCache.get(title);

  const request = (async () => {
    try {
      const query = `
        query ($search: String) {
          Page(perPage: 1) {
            media(type: ANIME, search: $search, sort: SEARCH_MATCH) {
              coverImage { large }
            }
          }
        }
      `;
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ query, variables: { search: title } }),
      });
      const json = await responseJsonSafe(res);
      return json?.data?.Page?.media?.[0]?.coverImage?.large || null;
    } catch {
      return null;
    }
  })();

  posterCache.set(title, request);
  return request;
}

async function responseJsonSafe(res) {
  if (!res.ok) return null;
  return res.json();
}

export function AnimePoster({ src, title, style }) {
  const [imgUrl, setImgUrl] = useState(src);
  const [triedFallback, setTriedFallback] = useState(false);

  useEffect(() => {
    setImgUrl(src);
    setTriedFallback(false);
  }, [src, title]);

  useEffect(() => {
    if (imgUrl || triedFallback) return;

    let cancelled = false;
      fetchAniListPoster(title).then((aniUrl) => {
      if (cancelled) return;
      if (aniUrl) setImgUrl(aniUrl);
      setTriedFallback(true);
    });

    return () => {
      cancelled = true;
    };
  }, [imgUrl, triedFallback, title]);

  if (!imgUrl && !triedFallback) {
    return <div className="anime-card--skeleton-img" style={style} />;
  }

  if (!imgUrl) {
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
      src={imgUrl}
      alt={title}
      onError={() => {
        if (!triedFallback) setImgUrl(null);
      }}
      style={{ width: '100%', height: '250px', objectFit: 'cover', ...style }}
    />
  );
}