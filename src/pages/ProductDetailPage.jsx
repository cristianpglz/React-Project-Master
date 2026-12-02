import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { translateToSpanish } from '../services/translate';
import { useTypewriter } from '../hooks/useTypewriter';
import { YouTubeTrailer } from '../components/YouTubeTrailer';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from '../components/AnimePoster';
import { AnimeCard } from '../components/AnimeCard';


const REAL_GENRES = [
  'action', 'adventure', 'comedy', 'drama', 'fantasy', 'romance',
  'sci-fi', 'mystery', 'horror', 'sports', 'thriller', 'supernatural',
  'psychological', 'mecha', 'magic', 'isekai', 'slice-of-life', 'school-life',
];

function ProductDetailPage() {
  // useParams lee el segmento dinámico ":id" de la URL /product/:id
  const { id } = useParams();
  const { toggleAnime, isInWatchlist } = useWatchlist();
  const saved = isInWatchlist(id);
  const navigate = useNavigate();
    const { data, loading, error } = useFetch(
    `https://kitsu.app/api/edge/anime/${id}?include=categories`
  );
  const anime = data?.data?.attributes;

  // Sacamos el primer género del anime para pedir 5 parecidos
  const genreSlugs = (data?.included || [])
  .map((cat) => cat.attributes?.slug)
  .filter((slug) => REAL_GENRES.includes(slug))
  .slice(0, 2);

  const categoriesFilter =
    genreSlugs.join(',') || data?.included?.[0]?.attributes?.slug;

  const relatedUrl = categoriesFilter
    ? `https://kitsu.app/api/edge/anime?filter[categories]=${categoriesFilter}&filter[subtype]=TV&filter[ageRating]=G,PG,R&filter[year]=2000..${new Date().getFullYear()}&sort=popularityRank&page[limit]=6`
    : null;

  const { data: relatedData } = useFetch(relatedUrl);
  const relatedAnimes = (relatedData?.data || []).filter((item) => item.id !== id).slice(0, 5);

  // Sube arriba suave si haces clic en un anime recomendado
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);
  const [translatedSynopsis, setTranslatedSynopsis] = useState('');

  useEffect(() => {
    if (!anime?.synopsis) {
      setTranslatedSynopsis('');
      return;
    }

    let cancelled = false;
    setTranslatedSynopsis('');

    translateToSpanish(anime.synopsis).then((result) => {
      if (!cancelled) setTranslatedSynopsis(result);
    });

    return () => {
      cancelled = true;
    };
  }, [anime?.synopsis]);

  const animatedSynopsis = useTypewriter(translatedSynopsis);
  return (
    <section className="container" style={{ paddingBlock: '2rem' }}>
            <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <button
          type="button"
          onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
          }}
        >
          ← Volver al catálogo
        </button>

        {anime && (
          <button
            type="button"
            className="btn"
            onClick={() =>
              toggleAnime({
                id,
                title: anime.canonicalTitle,
                image: anime.posterImage?.medium || anime.posterImage?.small || '',
                episodes: anime.episodeCount,
              })
            }
            style={{
              backgroundColor: saved ? 'var(--accent)' : undefined,
              borderColor: saved ? 'var(--accent)' : undefined,
            }}
          >
            {saved ? '✓ En Mi Lista (Quitar)' : '+ Guardar en Mi Lista'}
          </button>
        )}
      </div>

      {loading && <p style={{ marginTop: '1rem' }}>Cargando anime...</p>}
      {error && <p style={{ marginTop: '1rem', color: 'var(--accent)' }}>{error}</p>}
      {anime && (
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '2rem', flexWrap: 'wrap',alignItems: 'flex-start' }}>
          <AnimePoster
            src={
              anime.posterImage?.large ||
              anime.posterImage?.medium ||
              anime.posterImage?.small
            }
            title={anime.canonicalTitle}
            style={{ width: '260px', height: '370px', borderRadius: 'var(--radius)' }}
        />
          <div style={{ flex: 1, minWidth: '250px' }}>
            <h1>{anime.canonicalTitle}</h1>
            <p style={{ color: 'var(--accent)', marginTop: '0.5rem', fontWeight: 600 }}>
              {anime.episodeCount ? `${anime.episodeCount} episodios` : 'Episodios desconocidos'}
              {anime.averageRating && ` · ⭐ ${anime.averageRating}%`}
            </p>
            {anime.synopsis && !translatedSynopsis ? (
              <div className="skeleton-group">
                <div className="skeleton-line" style={{ width: '95%' }} />
                <div className="skeleton-line" style={{ width: '88%' }} />
                <div className="skeleton-line" style={{ width: '65%' }} />
              </div>
            ) : (
              <p style={{ color: 'var(--text-secondary)', marginTop: '1rem' }}>
                {animatedSynopsis || 'Sin sinopsis disponible.'}
              </p>
            )}
          </div>
                              <div style={{ width: '100%', marginTop: '1rem' }}>
            <YouTubeTrailer videoId={anime.youtubeVideoId} title={`Tráiler de ${anime.canonicalTitle}` } />

            <div style={{ marginTop: '0.75rem' }}>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(anime.canonicalTitle + ' trailer sub español')}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn--shake"
                style={{ display: 'inline-block' }}
              >
                Buscar tráiler en español en YouTube ↗
              </a>
            </div>
            
          </div>
        </div>
      )}
            {relatedAnimes.length > 0 && (
        <div style={{ marginTop: '3rem' }}>
          <h2>Animes parecidos</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
              gap: '1.25rem',
              marginTop: '1rem',
            }}
          >
            {relatedAnimes.map((item, index) => (
            <AnimeCard key={item.id} anime={item} index={index} />
          ))}
          </div>
        </div>
      )}
    </section>
  );
}


export default ProductDetailPage;
