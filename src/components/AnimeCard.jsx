import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from './AnimePoster';

// Retardo incremental por tarjeta para lograr la entrada escalonada en la cuadrícula.
const CARD_STAGGER_MS = 90;

/**
 * Tarjeta reutilizable de catálogo y recomendaciones.
 * El botón de guardado vive fuera del `<Link>` para respetar el HTML válido
 * y evitar que al pulsar `+`/`♥` se dispare la navegación a la ficha.
 */
export function AnimeCard({ anime, index = 0 }) {
  const { toggleAnime, isInWatchlist } = useWatchlist();
  const isSaved = isInWatchlist(anime.id);

  // Prioriza la portada ya precargada en HomePage; si viene de "parecidos", busca en Kitsu.
  const posterUrl =
    anime.finalPoster ||
    anime.attributes.posterImage?.medium ||
    anime.attributes.posterImage?.small ||
    anime.attributes.posterImage?.original;

  const releaseYear = anime.attributes.startDate?.slice(0, 4);
  const formattedRating = anime.attributes.averageRating
    ? `${Math.round(anime.attributes.averageRating)}%`
    : null;

  return (
    <div className="anime-card" style={{ animationDelay: `${index * CARD_STAGGER_MS}ms` }}>
      {(formattedRating || releaseYear) && (
        <span className="anime-card__badge">
          {formattedRating && `⭐ ${formattedRating}`}
          {formattedRating && releaseYear && ' · '}
          {releaseYear}
        </span>
      )}

      <button
        type="button"
        className={`anime-card__fav ${isSaved ? 'anime-card__fav--saved' : ''}`}
        aria-label={isSaved ? 'Quitar de Mi Lista' : 'Guardar en Mi Lista'}
        onClick={() =>
          toggleAnime({
            id: anime.id,
            title: anime.attributes.canonicalTitle,
            image: posterUrl || '',
            episodes: anime.attributes.episodeCount,
          })
        }
      >
        {isSaved ? '♥' : '+'}
      </button>

      <Link to={`/product/${anime.id}`}>
        <AnimePoster src={posterUrl} title={anime.attributes.canonicalTitle} />
        <p style={{ padding: '0.75rem', fontWeight: 600 }}>
          {anime.attributes.canonicalTitle}
        </p>
      </Link>
    </div>
  );
}
