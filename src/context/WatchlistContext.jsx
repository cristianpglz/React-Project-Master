import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../services/supabase';
import { useAuth } from './AuthContext';

const WatchlistContext = createContext();

/**
 * Gestiona la lista personal de animes del usuario conectado y la sincroniza con Supabase.
 * Las mutaciones actualizan primero el estado local (UI optimista) y después persisten en BD.
 */
export function WatchlistProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);

  // Cada vez que cambia el usuario activo, cargamos únicamente su lista desde Supabase.
  useEffect(() => {
    if (!user) {
      setWatchlist([]);
      return;
    }

    supabase
      .from('watchlist')
      .select('*')
      .order('id', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          console.error('Error al cargar la lista desde Supabase:', error.message);
          return;
        }

        // Adaptamos las columnas snake_case de Postgres a propiedades camelCase en React.
        setWatchlist(
          (data || []).map((row) => ({
            id: row.anime_id,
            title: row.title,
            image: row.image,
            episodes: row.episodes,
            status: row.status,
            watchedEpisodes: row.watched_episodes,
            rating: row.rating,
          }))
        );
      });
  }, [user]);

  /**
   * Añade un anime si no está guardado o lo elimina si ya pertenece a la lista.
   * Redirige a `/login` si el usuario no ha iniciado sesión.
   */
  const toggleAnime = useCallback(
    async (anime) => {
      if (!user) {
        navigate('/login');
        return;
      }

      const animeId = String(anime.id);
      const alreadySaved = watchlist.some((item) => item.id === animeId);

      if (alreadySaved) {
        setWatchlist((previousList) => previousList.filter((item) => item.id !== animeId));
        const { error } = await supabase
          .from('watchlist')
          .delete()
          .eq('user_id', user.id)
          .eq('anime_id', animeId);

        if (error) console.error('Error al eliminar de Supabase:', error.message);
      } else {
        const newEntry = {
          ...anime,
          id: animeId,
          status: 'pendiente',
          watchedEpisodes: 0,
          rating: 0,
        };

        setWatchlist((previousList) => [newEntry, ...previousList]);
        const { error } = await supabase.from('watchlist').insert({
          user_id: user.id,
          anime_id: animeId,
          title: anime.title,
          image: anime.image,
          episodes: anime.episodes || null,
          status: 'pendiente',
          watched_episodes: 0,
          rating: 0,
        });

        if (error) console.error('Error al guardar en Supabase:', error.message);
      }
    },
    [user, watchlist, navigate]
  );

  const isInWatchlist = useCallback(
    (id) => watchlist.some((item) => item.id === String(id)),
    [watchlist]
  );

  const updateStatus = useCallback(
    async (id, newStatus) => {
      if (!user) return;
      const animeId = String(id);

      setWatchlist((previousList) =>
        previousList.map((item) => (item.id === animeId ? { ...item, status: newStatus } : item))
      );

      const { error } = await supabase
        .from('watchlist')
        .update({ status: newStatus })
        .eq('user_id', user.id)
        .eq('anime_id', animeId);

      if (error) console.error('Error al actualizar estado:', error.message);
    },
    [user]
  );

  /**
   * Suma o resta episodios vistos (`delta`: +1 o -1) respetando los límites [0, total]
   * y ajustando automáticamente el estado entre 'pendiente', 'viendo' y 'terminado'.
   */
  const updateProgress = useCallback(
    async (id, delta) => {
      if (!user) return;
      const animeId = String(id);
      const targetAnime = watchlist.find((item) => item.id === animeId);
      if (!targetAnime) return;

      const currentEpisodes = targetAnime.watchedEpisodes || 0;
      const maxEpisodes = targetAnime.episodes || Infinity;
      const nextEpisodes = Math.min(maxEpisodes, Math.max(0, currentEpisodes + delta));

      let nextStatus = targetAnime.status || 'pendiente';
      if (targetAnime.episodes && nextEpisodes >= targetAnime.episodes) {
        nextStatus = 'terminado';
      } else if (nextEpisodes > 0 && nextStatus === 'pendiente') {
        nextStatus = 'viendo';
      } else if (nextEpisodes === 0 && nextStatus === 'viendo') {
        nextStatus = 'pendiente';
      }

      setWatchlist((previousList) =>
        previousList.map((item) =>
          item.id === animeId
            ? { ...item, watchedEpisodes: nextEpisodes, status: nextStatus }
            : item
        )
      );

      const { error } = await supabase
        .from('watchlist')
        .update({ watched_episodes: nextEpisodes, status: nextStatus })
        .eq('user_id', user.id)
        .eq('anime_id', animeId);

      if (error) console.error('Error al actualizar progreso:', error.message);
    },
    [user, watchlist]
  );

  /** Asigna una puntuación de 1 a 5 estrellas, o la reinicia a 0 si se pulsa la misma. */
  const rateAnime = useCallback(
    async (id, rating) => {
      if (!user) return;
      const animeId = String(id);
      const targetAnime = watchlist.find((item) => item.id === animeId);
      if (!targetAnime) return;

      const nextRating = targetAnime.rating === rating ? 0 : rating;

      setWatchlist((previousList) =>
        previousList.map((item) => (item.id === animeId ? { ...item, rating: nextRating } : item))
      );

      const { error } = await supabase
        .from('watchlist')
        .update({ rating: nextRating })
        .eq('user_id', user.id)
        .eq('anime_id', animeId);

      if (error) console.error('Error al actualizar puntuación:', error.message);
    },
    [user, watchlist]
  );

  // Memoizamos el valor del provider para evitar re-renders innecesarios en consumidores.
  const contextValue = useMemo(
    () => ({ watchlist, toggleAnime, isInWatchlist, updateStatus, updateProgress, rateAnime }),
    [watchlist, toggleAnime, isInWatchlist, updateStatus, updateProgress, rateAnime]
  );

  return <WatchlistContext.Provider value={contextValue}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  return useContext(WatchlistContext);
}
