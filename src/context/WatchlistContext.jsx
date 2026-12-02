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
      return [...prev, anime];
    });
  }

  function isInWatchlist(id) {
    return watchlist.some((item) => item.id === id);
  }

  return (
    <WatchlistContext.Provider value={{ watchlist, toggleAnime, isInWatchlist }}>
      {children}
    </WatchlistContext.Provider>
  );
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}