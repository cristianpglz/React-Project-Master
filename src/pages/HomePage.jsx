import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useFetch } from '../hooks/useFetch';
import { useDebounce } from '../hooks/useDebounce';
import { SortDropdown } from '../components/SortDropdown';
import { fetchAniListPoster } from '../components/AnimePoster';
import { AnimeCard } from '../components/AnimeCard';
import '../styles/AnimeCard.css';

const ITEMS_PER_PAGE = 15;
const MIN_RELEASE_YEAR = 2000;
const SEARCH_DEBOUNCE_MS = 800;
const IMAGE_PRELOAD_TIMEOUT_MS = 3000;

const GENRE_FILTERS = [
  { label: 'Todos', value: '' },
  { label: 'Acción', value: 'action' },
  { label: 'Aventura', value: 'adventure' },
  { label: 'Comedia', value: 'comedy' },
  { label: 'Drama', value: 'drama' },
  { label: 'Fantasía', value: 'fantasy' },
  { label: 'Romance', value: 'romance' },
];

/**
 * Descarga una imagen en memoria antes de mostrar la cuadrícula para que todas
 * las portadas aparezcan sincronizadas sin saltos visuales.
 */
function preloadImage(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(false);

    const image = new Image();
    const timeoutId = setTimeout(() => resolve(false), IMAGE_PRELOAD_TIMEOUT_MS);

    image.onload = () => {
      clearTimeout(timeoutId);
      resolve(true);
    };
    image.onerror = () => {
      clearTimeout(timeoutId);
      resolve(false);
    };
    image.src = url;
  });
}

/**
 * Catálogo principal de series anime.
 * Sincroniza búsqueda, género, orden y página en la URL (`useSearchParams`) para
 * conservar la posición exacta al navegar a una ficha y volver atrás.
 */
function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // En la URL la página empieza en 1 para el usuario, pero la API usa base 0 para el offset.
  const currentPage = Math.max(0, Number(searchParams.get('page') || 1) - 1);
  const selectedGenre = searchParams.get('genre') || '';
  const searchQuery = searchParams.get('q') || '';
  const selectedSort = searchParams.get('sort') || 'popularityRank';

  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') || '');
  const debouncedSearch = useDebounce(searchInput, SEARCH_DEBOUNCE_MS);

  // Cuando el usuario deja de teclear, volcamos la búsqueda a la URL y limpiamos filtros previos.
  useEffect(() => {
    const urlQuery = searchParams.get('q') || '';
    const trimmedQuery = debouncedSearch.trim();
    if (urlQuery === trimmedQuery) return;

    const updatedParams = new URLSearchParams(searchParams);
    if (trimmedQuery) {
      updatedParams.set('q', trimmedQuery);
      // Kitsu no permite combinar búsqueda textual (`filter[text]`) con `sort` ni conviene
      // restringir una búsqueda directa por un género seleccionado anteriormente.
      updatedParams.delete('genre');
      updatedParams.delete('sort');
    } else {
      updatedParams.delete('q');
    }
    updatedParams.delete('page');
    setSearchParams(updatedParams, { replace: true });
  }, [debouncedSearch]);

  function goToPage(targetPage) {
    const updatedParams = new URLSearchParams(searchParams);
    if (targetPage <= 0) updatedParams.delete('page');
    else updatedParams.set('page', String(targetPage + 1));

    setSearchParams(updatedParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleGenreChange(newGenre) {
    setSearchInput('');
    const updatedParams = new URLSearchParams(searchParams);
    if (newGenre) updatedParams.set('genre', newGenre);
    else updatedParams.delete('genre');

    updatedParams.delete('q');
    updatedParams.delete('page');
    setSearchParams(updatedParams);
  }

  function handleSortChange(newSort) {
    setSearchInput('');
    const updatedParams = new URLSearchParams(searchParams);
    if (newSort === 'popularityRank') updatedParams.delete('sort');
    else updatedParams.set('sort', newSort);

    updatedParams.delete('q');
    updatedParams.delete('page');
    setSearchParams(updatedParams);
  }

  // Construimos la petición a Kitsu filtrando solo series TV emitidas desde el año 2000 y sin R18.
  const queryParams = new URLSearchParams({
    'page[limit]': String(ITEMS_PER_PAGE),
    'page[offset]': String(currentPage * ITEMS_PER_PAGE),
  });
  queryParams.set('filter[subtype]', 'TV');
  queryParams.set('filter[status]', 'finished,current');
  queryParams.set('filter[ageRating]', 'G,PG,R');
  queryParams.set('filter[year]', `${MIN_RELEASE_YEAR}..${new Date().getFullYear()}`);

  if (searchQuery) queryParams.set('filter[text]', searchQuery);
  else queryParams.set('sort', selectedSort);

  if (selectedGenre) queryParams.set('filter[categories]', selectedGenre);

  const kitsuUrl = `https://kitsu.app/api/edge/anime?${queryParams.toString()}`;
  const { data, loading, error } = useFetch(kitsuUrl);

  // Precargamos las portadas (con respaldo en AniList si falta alguna) antes de quitar los skeletons.
  const [resolvedCatalog, setResolvedCatalog] = useState({ source: null, items: [] });

  useEffect(() => {
    if (!data?.data) {
      setResolvedCatalog({ source: null, items: [] });
      return;
    }

    let cancelled = false;
    Promise.all(
      data.data.map(async (anime) => {
        const kitsuPoster =
          anime.attributes.posterImage?.medium ||
          anime.attributes.posterImage?.small ||
          anime.attributes.posterImage?.original;

        if (await preloadImage(kitsuPoster)) {
          return { ...anime, finalPoster: kitsuPoster };
        }

        const anilistPoster = await fetchAniListPoster(anime.attributes.canonicalTitle);
        await preloadImage(anilistPoster);
        return { ...anime, finalPoster: anilistPoster };
      })
    ).then((resolvedItems) => {
      if (!cancelled) setResolvedCatalog({ source: data, items: resolvedItems });
    });

    return () => {
      cancelled = true;
    };
  }, [data]);

  const isCatalogLoading = loading || (Boolean(data?.data) && resolvedCatalog.source !== data);
  const animeList = resolvedCatalog.source === data ? resolvedCatalog.items : [];
  const totalPages = Math.ceil((data?.meta?.count || 0) / ITEMS_PER_PAGE);

  return (
    <section className="container" style={{ paddingBlock: '2rem' }}>
      <h1>Catálogo Anime</h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
        Explora series, mira sus tráilers y guárdalos en tu lista.
      </p>

      <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
        <input
          type="text"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Busca un anime (ej: Naruto, One Piece, Bleach...)"
          style={{
            padding: '0.6rem 1rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '400px',
          }}
        />

        <SortDropdown value={selectedSort} onChange={handleSortChange} />
      </div>

      {/* Ocultamos suavemente las categorías mientras hay texto en el buscador */}
      <div className={`genres-bar ${searchInput.trim() ? 'genres-bar--hidden' : ''}`}>
        {GENRE_FILTERS.map((genreOption) => (
          <button
            key={genreOption.value || 'all'}
            type="button"
            className="btn"
            onClick={() => handleGenreChange(genreOption.value)}
            style={{
              backgroundColor: selectedGenre === genreOption.value ? 'var(--accent)' : undefined,
              borderColor: selectedGenre === genreOption.value ? 'var(--accent)' : undefined,
            }}
          >
            {genreOption.label}
          </button>
        ))}
      </div>

      {error && <p style={{ marginTop: '1rem', color: 'var(--accent)' }}>{error}</p>}

      {!isCatalogLoading && !error && animeList.length === 0 && (
        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          No se encontraron animes con ese criterio.
        </p>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
          gap: '1.25rem',
          marginTop: '1.5rem',
        }}
      >
        {isCatalogLoading
          ? Array.from({ length: ITEMS_PER_PAGE }).map((_, skeletonIndex) => (
              <div key={skeletonIndex} className="anime-card--skeleton">
                <div className="anime-card--skeleton-img" />
                <div className="anime-card--skeleton-text" />
              </div>
            ))
          : animeList.map((anime, index) => (
              <AnimeCard key={anime.id} anime={anime} index={index} />
            ))}
      </div>

      <div className="pagination">
        <button
          className="btn"
          type="button"
          disabled={currentPage === 0 || isCatalogLoading}
          onClick={() => goToPage(0)}
        >
          « Primera
        </button>

        <button
          className="btn"
          type="button"
          disabled={currentPage === 0 || isCatalogLoading}
          onClick={() => goToPage(currentPage - 1)}
        >
          ← Anterior
        </button>

        <span className="pagination__info">
          Página {currentPage + 1} de {totalPages || 1}
        </span>

        <button
          className="btn"
          type="button"
          disabled={!data?.links?.next || isCatalogLoading}
          onClick={() => goToPage(currentPage + 1)}
        >
          Siguiente →
        </button>
      </div>
    </section>
  );
}

export default HomePage;
