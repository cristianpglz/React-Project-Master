import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useWatchlist } from '../context/WatchlistContext';
import { useAuth } from '../context/AuthContext';
import { AnimePoster } from '../components/AnimePoster';
import '../styles/AnimeCard.css';

const WATCHLIST_STATUSES = [
  { value: 'pendiente', label: 'Pendiente', color: 'var(--warning)' },
  { value: 'viendo', label: 'Viendo', color: 'var(--accent)' },
  { value: 'terminado', label: 'Terminado', color: 'var(--success)' },
];

const RATING_STARS = [1, 2, 3, 4, 5];

/**
 * Página privada de seguimiento personal ("Mi Lista").
 * Permite filtrar por estado, puntuar con estrellas y avanzar el contador de episodios.
 */
function WatchlistPage() {
  const { watchlist, toggleAnime, updateStatus, updateProgress, rateAnime } = useWatchlist();
  const { user, loadingAuth } = useAuth();
  const [statusFilter, setStatusFilter] = useState('todos');

  const filteredWatchlist = watchlist.filter((anime) => {
    if (statusFilter === 'todos') return true;
    return (anime.status || 'pendiente') === statusFilter;
  });

  if (loadingAuth) {
    return (
      <section className="container" style={{ paddingBlock: '2rem' }}>
        <p>Cargando sesión...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="container" style={{ paddingBlock: '3rem' }}>
        <h1>Mi Lista</h1>
        <p style={{ color: 'var(--text-secondary)', margin: '0.75rem 0 1.25rem' }}>
          Inicia sesión para guardar animes y ver tu lista en la nube.
        </p>
        <Link
          to="/login"
          className="btn"
          style={{
            display: 'inline-block',
            backgroundColor: 'var(--accent)',
            borderColor: 'var(--accent)',
          }}
        >
          Iniciar sesión / Crear cuenta
        </Link>
      </section>
    );
  }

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
              onClick={() => setStatusFilter('todos')}
              style={{
                backgroundColor: statusFilter === 'todos' ? 'var(--accent)' : undefined,
                borderColor: statusFilter === 'todos' ? 'var(--accent)' : undefined,
              }}
            >
              Todos
            </button>

            {WATCHLIST_STATUSES.map((statusOption) => (
              <button
                key={statusOption.value}
                type="button"
                className="btn"
                onClick={() => setStatusFilter(statusOption.value)}
                style={{
                  backgroundColor:
                    statusFilter === statusOption.value ? statusOption.color : undefined,
                  borderColor:
                    statusFilter === statusOption.value ? statusOption.color : undefined,
                  color:
                    statusFilter === statusOption.value && statusOption.value === 'pendiente'
                      ? '#111'
                      : undefined,
                }}
              >
                {statusOption.label}
              </button>
            ))}
          </div>

          {filteredWatchlist.length === 0 ? (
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
              {filteredWatchlist.map((anime) => {
                const currentStatus = anime.status || 'pendiente';
                const watchedEpisodes = anime.watchedEpisodes || 0;
                const progressPercent = anime.episodes
                  ? Math.min(100, (watchedEpisodes / anime.episodes) * 100)
                  : 0;
                const reachedLastEpisode = Boolean(
                  anime.episodes && watchedEpisodes >= anime.episodes
                );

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

                    {/* Valoración personal de 1 a 5 estrellas */}
                    <div style={{ display: 'flex', gap: '2px', padding: '0 0.75rem 0.4rem' }}>
                      {RATING_STARS.map((star) => (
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

                    {/* Contador de episodios y barra de progreso */}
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
                          disabled={watchedEpisodes === 0}
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            background: 'var(--bg-elevated)',
                            cursor: watchedEpisodes === 0 ? 'not-allowed' : 'pointer',
                            opacity: watchedEpisodes === 0 ? 0.4 : 1,
                          }}
                        >
                          -
                        </button>

                        <span>
                          {watchedEpisodes} / {anime.episodes || '?'} eps
                        </span>

                        <button
                          type="button"
                          onClick={() => updateProgress(anime.id, 1)}
                          disabled={reachedLastEpisode}
                          style={{
                            width: '26px',
                            height: '26px',
                            borderRadius: '6px',
                            border: '1px solid var(--border)',
                            background: 'var(--bg-elevated)',
                            cursor: reachedLastEpisode ? 'not-allowed' : 'pointer',
                            opacity: reachedLastEpisode ? 0.4 : 1,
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
                              width: `${progressPercent}%`,
                              height: '100%',
                              background:
                                currentStatus === 'terminado' ? 'var(--success)' : 'var(--accent)',
                              transition: 'width 0.25s ease',
                            }}
                          />
                        </div>
                      )}
                    </div>

                    {/* Selector rápido de estado */}
                    <div style={{ display: 'flex', gap: '4px', padding: '0 0.75rem 0.5rem' }}>
                      {WATCHLIST_STATUSES.map((statusOption) => {
                        const isActive = currentStatus === statusOption.value;
                        return (
                          <button
                            key={statusOption.value}
                            type="button"
                            onClick={() => updateStatus(anime.id, statusOption.value)}
                            style={{
                              flex: 1,
                              padding: '0.3rem 0.2rem',
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              borderRadius: '6px',
                              border: `1px solid ${isActive ? statusOption.color : 'var(--border)'}`,
                              background: isActive ? statusOption.color : 'transparent',
                              color:
                                isActive && statusOption.value === 'pendiente'
                                  ? '#111'
                                  : 'var(--text-primary)',
                              cursor: 'pointer',
                            }}
                          >
                            {statusOption.label}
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
