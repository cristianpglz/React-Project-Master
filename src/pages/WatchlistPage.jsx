import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { AnimePoster } from '../components/AnimePoster';
import '../styles/AnimeCard.css';

const STATUSES = [
  { value: 'pendiente', label: 'Pendiente', color: 'var(--warning)' },
  { value: 'viendo', label: 'Viendo', color: 'var(--accent)' },
  { value: 'terminado', label: 'Terminado', color: 'var(--success)' },
];

function WatchlistPage() {
  const { watchlist, toggleAnime, updateStatus, updateProgress, rateAnime } = useWatchlist();  
  const [filter, setFilter] = useState('todos');

  const visibleList = watchlist.filter((anime) => {
    if (filter === 'todos') return true;
    return (anime.status || 'pendiente') === filter;
  });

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
        <>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '1rem' }}>
            <button
              type="button"
              className="btn"
              onClick={() => setFilter('todos')}
              style={{
                backgroundColor: filter === 'todos' ? 'var(--accent)' : undefined,
                borderColor: filter === 'todos' ? 'var(--accent)' : undefined,
              }}
            >
              Todos
            </button>
            {STATUSES.map((st) => (
              <button
                key={st.value}
                type="button"
                className="btn"
                onClick={() => setFilter(st.value)}
                style={{
                  backgroundColor: filter === st.value ? st.color : undefined,
                  borderColor: filter === st.value ? st.color : undefined,
                  color: filter === st.value && st.value === 'pendiente' ? '#111' : undefined,
                }}
              >
                {st.label}
              </button>
            ))}
          </div>

          {visibleList.length === 0 ? (
            <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
              No tienes animes en este estado.
            </p>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(215px, 1fr))',
                gap: '1.25rem',
                marginTop: '1.5rem',
              }}
            >
              {visibleList.map((anime) => {
                const currentStatus = anime.status || 'pendiente';
                const watched = anime.watchedEpisodes || 0;
                const percent = anime.episodes ? Math.min(100, (watched / anime.episodes) * 100) : 0;
                return (
                  <div
                    key={anime.id}
                    className="anime-card"
                    style={{ display: 'flex', flexDirection: 'column' }}
                  >
                    <Link to={`/product/${anime.id}`} style={{ flex: 1 }}>
                      <AnimePoster src={anime.image} title={anime.title} />
                      <p style={{ padding: '0.75rem', fontWeight: 600 }}>{anime.title}</p>
                    </Link>
                                     <div style={{ display: 'flex', gap: '2px', padding: '0 0.75rem 0.4rem' }}>
                   {[1, 2, 3, 4, 5].map((star) => (
                     <button
                       key={star}
                       type="button"
                       onClick={() => rateAnime(anime.id, star)}
                       aria-label={`Puntuar ${star} de 5`}
                       style={{
                         background: 'none',
                         border: 'none',
                         cursor: 'pointer',
                         fontSize: '1.1rem',
                         color: star <= (anime.rating || 0) ? 'var(--warning)' : 'var(--border)',
                         padding: 0,
                       }}
                     >
                       ★
                     </button>
                   ))}
                 </div>
                  <div style={{ padding: '0 0.75rem 0.6rem' }}>
                   <div
                     style={{
                       display: 'flex',
                       alignItems: 'center',
                       justifyContent: 'space-between',
                       fontSize: '0.82rem',
                       color: 'var(--text-secondary)',
                       marginBottom: '0.35rem',
                     }}
                   >
                     <button
                       type="button"
                       onClick={() => updateProgress(anime.id, -1)}
                       disabled={watched === 0}
                       style={{
                         width: '26px',
                         height: '26px',
                         borderRadius: '6px',
                         border: '1px solid var(--border)',
                         background: 'var(--bg-elevated)',
                         cursor: watched === 0 ? 'not-allowed' : 'pointer',
                         opacity: watched === 0 ? 0.4 : 1,
                       }}
                     >
                       -
                     </button>

                     <span>
                       {watched} / {anime.episodes || '?'} eps
                     </span>

                     <button
                       type="button"
                       onClick={() => updateProgress(anime.id, 1)}
                       disabled={Boolean(anime.episodes && watched >= anime.episodes)}
                       style={{
                         width: '26px',
                         height: '26px',
                         borderRadius: '6px',
                         border: '1px solid var(--border)',
                         background: 'var(--bg-elevated)',
                         cursor:
                           anime.episodes && watched >= anime.episodes
                             ? 'not-allowed'
                             : 'pointer',
                         opacity: anime.episodes && watched >= anime.episodes ? 0.4 : 1,
                       }}
                     >
                       +
                     </button>
                   </div>

                   {anime.episodes && (
                     <div
                       style={{
                         height: '5px',
                         borderRadius: '999px',
                         background: 'var(--bg-elevated)',
                         overflow: 'hidden',
                       }}
                     >
                       <div
                         style={{
                           width: `${percent}%`,
                           height: '100%',
                           background:
                             currentStatus === 'terminado' ? 'var(--success)' : 'var(--accent)',
                           transition: 'width 0.25s ease',
                         }}
                       />
                     </div>
                   )}
                 </div>
                    <div
                      style={{
                        display: 'flex',
                        gap: '4px',
                        padding: '0 0.75rem 0.5rem',
                      }}
                    >
                  
                      {STATUSES.map((st) => {
                        const active = currentStatus === st.value;
                        return (
                          <button
                            key={st.value}
                            type="button"
                            onClick={() => updateStatus(anime.id, st.value)}
                            style={{
                              flex: 1,
                              padding: '0.3rem 0.2rem',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              border: `1px solid ${active ? st.color : 'var(--border)'}`,
                              background: active ? st.color : 'transparent',
                              color: active && st.value === 'pendiente' ? '#111' : 'var(--text-primary)',
                              cursor: 'pointer',
                            }}
                          >
                            {st.label}
                          </button>
                        );
                      })}
                    </div>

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
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default WatchlistPage;