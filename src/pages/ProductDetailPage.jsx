import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { translateToSpanish } from '../services/translate';
import { useTypewriter } from '../hooks/useTypewriter';
import { YouTubeTrailer } from '../components/YouTubeTrailer';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from '../components/AnimePoster';
import { AnimeCard } from '../components/AnimeCard';
import '../styles/AnimeCard.css';

// Lista de géneros reales para evitar recomendar por etiquetas geográficas de Kitsu (p. ej. "japan").
const REAL_GENRE_SLUGS = [
  'action', 'adventure', 'comedy', 'drama', 'fantasy', 'romance',
  'sci-fi', 'mystery', 'horror', 'sports', 'thriller', 'supernatural',
  'psychological', 'mecha', 'magic', 'isekai', 'slice-of-life', 'school-life',
];

const RELATED_LIMIT = 5;
const MIN_RELEASE_YEAR = 2000;

/**
 * Ficha individual de un anime.
 * Muestra portada, sinopsis traducida automáticamente con efecto de escritura,
 * tráiler oficial con detección de bloqueos y una fila de animes similares.
 */
function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toggleAnime, isInWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(id);

  // Incluimos `categories` en la misma petición para calcular recomendaciones por género.
  const { data, loading, error } = useFetch(
    `https://kitsu.app/api/edge/anime/${id}?include=categories`
  );
  const anime = data?.data?.attributes;

  const matchedGenres = (data?.included || [])
    .map((category) => category.attributes?.slug)
    .filter((slug) => REAL_GENRE_SLUGS.includes(slug))
    .slice(0, 2);

  const categoriesFilter =
    matchedGenres.join(',') || data?.included?.[0]?.attributes?.slug;

  // Pedimos 6 por si el anime actual viene incluido en los resultados y hay que excluirlo.
  const relatedUrl = categoriesFilter
    ? `https://kitsu.app/api/edge/anime?filter[categories]=${categoriesFilter}&filter[subtype]=TV&filter[ageRating]=G,PG,R&filter[year]=${MIN_RELEASE_YEAR}..${new Date().getFullYear()}&sort=popularityRank&page[limit]=${RELATED_LIMIT + 1}`
    : null;

  const { data: relatedData } = useFetch(relatedUrl);
  const relatedAnimes = (relatedData?.data || [])
    .filter((relatedAnime) => relatedAnime.id !== id)
    .slice(0, RELATED_LIMIT);

  // Al cambiar de anime desde la sección de parecidos, subimos al inicio de la ficha.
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

    translateToSpanish(anime.synopsis).then((spanishText) => {
      if (!cancelled) setTranslatedSynopsis(spanishText);
    });

    return () => {
      cancelled = true;
    };
  }, [anime?.synopsis]);

  const animatedSynopsis = useTypewriter(translatedSynopsis);

  const detailPoster =
    anime?.posterImage?.large ||
    anime?.posterImage?.medium ||
    anime?.posterImage?.small ||
    '';

  const savedPoster =
    anime?.posterImage?.medium ||
    anime?.posterImage?.small ||
    anime?.posterImage?.original ||
    '';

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
        {/* navigate(-1) conserva la página y los filtros activos en la URL del catálogo */}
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
                image: savedPoster,
                episodes: anime.episodeCount,
              })
            }
            style={{
              backgroundColor: isSaved ? 'var(--accent)' : undefined,
              borderColor: isSaved ? 'var(--accent)' : undefined,
            }}
          >
            {isSaved ? '✓ En Mi Lista (Quitar)' : '+ Guardar en Mi Lista'}
          </button>
        )}
      </div>

      {loading && <p style={{ marginTop: '1rem' }}>Cargando anime...</p>}
      {error && <p style={{ marginTop: '1rem', color: 'var(--accent)' }}>{error}</p>}

      {anime && (
        <div
          style={{
            marginTop: '1.5rem',
            display: 'flex',
            gap: '2rem',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
          }}
        >
          <AnimePoster
            src={detailPoster}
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
            <YouTubeTrailer
              videoId={anime.youtubeVideoId}
              title={`Tráiler de ${anime.canonicalTitle}`}
            />

            {/* Respaldo siempre disponible para buscar tráileres subtitulados o doblados en español */}
            <div style={{ marginTop: '0.75rem' }}>
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                  `${anime.canonicalTitle} trailer sub español`
                )}`}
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
            {relatedAnimes.map((relatedAnime, index) => (
              <AnimeCard key={relatedAnime.id} anime={relatedAnime} index={index} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductDetailPage;
