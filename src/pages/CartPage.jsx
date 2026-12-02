import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import '../styles/AnimeCard.css';
import { AnimePoster } from '../components/AnimePoster';
function CartPage() {
  const { watchlist, toggleAnime } = useWatchlist();

  return (
    <section className="container" style={{ paddingBlock: '2rem' }}>
      <h1>Mi Lista ({watchlist.length})</h1>

      {watchlist.length === 0 ? (
        <div style={{ marginTop: '1.5rem' }}>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
            Todavía no tienes ningún anime guardado.
          </p>
          <Link to="/" className="btn" style={{ display: 'inline-block' }}>
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '1.25rem',
            marginTop: '1.5rem',
          }}
        >
          {watchlist.map((anime) => (
            <div key={anime.id} className="anime-card" style={{ display: 'flex', flexDirection: 'column' }}>
              <Link to={`/product/${anime.id}`} style={{ flex: 1 }}>
                  <AnimePoster src={anime.image} title={anime.title} />
                <p style={{ padding: '0.75rem', fontWeight: 600 }}>{anime.title}</p>
              </Link>

              <div style={{ padding: '0 0.75rem 0.75rem' }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => toggleAnime(anime)}
                  style={{ width: '100%', fontSize: '0.85rem' }}
                >
                  Quitar de la lista
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default CartPage;