import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from './AnimePoster';

export function AnimeCard({ anime, index = 0 }) {
  const { toggleAnime, isInWatchlist } = useWatchlist();
  const saved = isInWatchlist(anime.id);

  const poster =
    anime.finalPoster ||
    anime.attributes.posterImage?.medium ||
    anime.attributes.posterImage?.small ||
    anime.attributes.posterImage?.original;

  const year = anime.attributes.startDate?.slice(0, 4);
  const rating = anime.attributes.averageRating
    ? `${Math.round(anime.attributes.averageRating)}%`
    : null;

  return (
    <div className="anime-card" style={{ animationDelay: `${index * 90}ms` }}>
      {(rating || year) && (
        <span className="anime-card__badge">
          {rating && `⭐ ${rating}`}
          {rating && year && ' · '}
          {year}
        </span>
      )}

      <button
        type="button"
        className={`anime-card__fav ${saved ? 'anime-card__fav--saved' : ''}`}
        aria-label={saved ? 'Quitar de Mi Lista' : 'Guardar en Mi Lista'}
        onClick={() =>
          toggleAnime({
            id: anime.id,
            title: anime.attributes.canonicalTitle,
            image: poster || '',
            episodes: anime.attributes.episodeCount,
          })
        }
      >
        {saved ? '♥' : '+'}
      </button>

      <Link to={`/product/${anime.id}`}>
        <AnimePoster src={poster} title={anime.attributes.canonicalTitle} />
        <p style={{ padding: '0.75rem', fontWeight: 600 }}>
          {anime.attributes.canonicalTitle}
        </p>
      </Link>
    </div>
  );
}