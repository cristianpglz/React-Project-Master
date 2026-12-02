import { createContext, useContext, useState, useEffect } from 'react';

const WatchlistContext = createContext();

export function WatchlistProvider({ children }) {
  // Al arrancar, lee tu lista guardada en el navegador
  const [watchlist, setWatchlist] = useState(() => {
    const saved = localStorage.getItem('kitsune-watchlist');
    return saved ? JSON.parse(saved) : [];
  });

  // Cada vez que cambia, la guarda para que no se borre al recargar (F5)
  useEffect(() => {
    localStorage.setItem('kitsune-watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  // Si ya estaba lo quita; si no estaba, lo añade
  function toggleAnime(anime) {
    setWatchlist((prev) => {
      const exists = prev.some((item) => item.id === anime.id);
      if (exists) return prev.filter((item) => item.id !== anime.id);
      return [...prev, { ...anime, status: 'pendiente', watchedEpisodes: 0 }];
    });
  }

  function isInWatchlist(id) {
    return watchlist.some((item) => item.id === id);
  }
  function updateStatus(id, newStatus) {
  setWatchlist((prev) =>
    prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
  );
}
function updateProgress(id, delta) {
  setWatchlist((prev) =>
    prev.map((item) => {
      if (item.id !== id) return item;

      const current = item.watchedEpisodes || 0;
      const max = item.episodes || Infinity;
      const nextCount = Math.min(max, Math.max(0, current + delta));

      let nextStatus = item.status || 'pendiente';
      if (item.episodes && nextCount >= item.episodes) {
        nextStatus = 'terminado';
      } else if (nextCount > 0 && nextStatus === 'pendiente') {
        nextStatus = 'viendo';
      } else if (nextCount === 0 && nextStatus === 'viendo') {
        nextStatus = 'pendiente';
      }

      return { ...item, watchedEpisodes: nextCount, status: nextStatus };
    })
  );
}
function rateAnime(id, rating) {
  setWatchlist((prev) =>
    prev.map((item) =>
      item.id === id ? { ...item, rating: item.rating === rating ? 0 : rating } : item
    )
  );
}
  return (
    <WatchlistContext.Provider
      value={{ watchlist, toggleAnime, isInWatchlist, updateStatus, updateProgress, rateAnime }}
    >      
    {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}