import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { translateToSpanish } from '../services/translate';
import { useTypewriter } from '../hooks/useTypewriter';
import { YouTubeTrailer } from '../components/YouTubeTrailer';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from '../components/AnimePoster';

function ProductDetailPage() {
  // useParams lee el segmento dinámico ":id" de la URL /product/:id
  const { id } = useParams();
  const { toggleAnime, isInWatchlist } = useWatchlist();
  const saved = isInWatchlist(id);
  const navigate = useNavigate();
  const { data, loading, error } = useFetch(`https://kitsu.app/api/edge/anime/${id}`); // Llamamos a la API con el ID del producto para obtener los detalles del anime
  const anime = data?.data?.attributes; // Guardamos los atributos del anime en una variable para usarlos en el renderizado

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
    </section>
  );
}


export default ProductDetailPage;
