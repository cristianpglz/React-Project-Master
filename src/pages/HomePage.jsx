import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useFetch} from '../hooks/useFetch';
import { useDebounce } from '../hooks/useDebounce';
import '../styles/AnimeCard.css';
import { SortDropdown } from '../components/SortDropdown';
import { AnimePoster, fetchAniListPoster } from '../components/AnimePoster';
const GENRES = [
  { label: 'Todos', value: '' },
  { label: 'Acción', value: 'action' },
  { label: 'Aventura', value: 'adventure' },
  { label: 'Comedia', value: 'comedy' },
  { label: 'Drama', value: 'drama' },
  { label: 'Fantasía', value: 'fantasy' },
  { label: 'Romance', value: 'romance' },
];
function preloadImage(url) {
  return new Promise((resolve) => {
    if (!url) return resolve(false);
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 3000);
    img.onload = () => { clearTimeout(timer); resolve(true); };
    img.onerror = () => { clearTimeout(timer); resolve(false); };
    img.src = url;
  });
}
function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(0, Number(searchParams.get('page') || 1) - 1);
  const genre = searchParams.get('genre') || '';
  const q = searchParams.get('q') || '';
  const sort = searchParams.get('sort') || 'popularityRank';
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const debouncedSearch = useDebounce(search, 800);

  // Guarda la búsqueda en la URL y vuelve a la página 1 solo cuando cambia el texto
  useEffect(() => {
    const currentQ = searchParams.get('q') || '';
    const nextQ = debouncedSearch.trim();
    if (currentQ === nextQ) return;

    const next = new URLSearchParams(searchParams);
    if (nextQ) {
      next.set('q', nextQ);
      next.delete('genre');
      next.delete('sort');
    } else {
      next.delete('q');
    }
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch]);

  function goToPage(newPage) {
    const next = new URLSearchParams(searchParams);
    if (newPage <= 0) next.delete('page');
    else next.set('page', String(newPage + 1));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectGenre(newGenre) {
    setSearch('');
    const next = new URLSearchParams(searchParams);
    if (newGenre) next.set('genre', newGenre);
    else next.delete('genre');
    next.delete('q');
    next.delete('page');
    setSearchParams(next);
  }

  function selectSort(newSort) {
    setSearch('');
    const next = new URLSearchParams(searchParams);
    if (newSort === 'popularityRank') next.delete('sort');
    else next.set('sort', newSort);
    next.delete('q');
    next.delete('page');
    setSearchParams(next);
  }

  const params = new URLSearchParams({
    'page[limit]': '15',
    'page[offset]': String(page * 15),
    
  });
  
  params.set('filter[subtype]', 'TV');
  params.set('filter[status]', 'finished,current');
  params.set('filter[ageRating]', 'G,PG,R');
  params.set('filter[year]', `2000..${new Date().getFullYear()}`);
  if (q) params.set('filter[text]', q);
  else params.set('sort', sort);
  if (genre) params.set('filter[categories]', genre);

  const url = `https://kitsu.app/api/edge/anime?${params.toString()}`;

  const { data, loading, error } = useFetch(url); // Pedimos los datos a la API, si devuelve algo,lo guardamos en data, si esta cargando, lo guardamos en loading, si hay un error, lo guardamos en error
  const [resolved, setResolved] = useState({ source: null, items: [] });

  useEffect(() => {
    if (!data?.data) {
      setResolved({ source: null, items: [] });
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

        const aniPoster = await fetchAniListPoster(anime.attributes.canonicalTitle);
        await preloadImage(aniPoster);
        return { ...anime, finalPoster: aniPoster };
      })
    ).then((items) => {
      if (!cancelled) setResolved({ source: data, items });
    });

    return () => {
      cancelled = true;
    };
  }, [data]);

  const isLoading = loading || (Boolean(data?.data) && resolved.source !== data);
  const animes = resolved.source === data ? resolved.items : [];  const totalPages = Math.ceil((data?.meta?.count || 0) / 15); // Calculamos el total de paginas dividiendo el total de resultados entre 15 (el limite de resultados por pagina)
  return (
    <section className="container" style={{ paddingBlock: '2rem' }}>
      <h1>Catálogo Anime y Manga</h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
        Aquí cargaremos los productos reales desde la API con buscador y filtros por género.
      </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '1rem' }}>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="busca un anime (ej: Naruto, One Piece, Bleach...)"
          style={{
            padding: '0.6rem 1rem',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            width: '100%',
            maxWidth: '400px',
          }}
        />

        <SortDropdown value={sort} onChange={selectSort} />
      </div>

      <div className={`genres-bar ${search.trim() ? 'genres-bar--hidden' : ''}`}>
        {GENRES.map((g) => (
          <button
            key={g.value || 'all'}
            type="button"
            className="btn"
            onClick={() => selectGenre(g.value)}
            style={{
              backgroundColor: genre === g.value ? 'var(--accent)' : undefined,
              borderColor: genre === g.value ? 'var(--accent)' : undefined,
            }}
          >
            {g.label}
          </button>
        ))}
      </div>

      {error && <p style={{ marginTop: '1rem', color: 'var(--accent)' }}>{error}</p> // Solo se dibuja si es True o hay un error
      }
      {!isLoading  && !error && animes.length === 0 && (
        <p style={{ marginTop: '1.5rem', color: 'var(--text-secondary)' }}>
          No se encontraron animes con ese criterio.
        </p>
      )}
      <div
      // Dibujamos los animes en una lista de tarjetas,si no hay nada, no se dibuja nada,si hay un error, se dibuja el error,si esta cargando, se dibuja el cargando
        style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '1.25rem',
            marginTop: '1.5rem'
          }}
        >
        {isLoading 
          ? Array.from({ length: 15 }).map((_, i) => (
              <div key={i} className="anime-card--skeleton">
                <div className="anime-card--skeleton-img" />
                <div className="anime-card--skeleton-text" />
              </div>
            ))
          : animes.map((anime, index) => (
              <Link
                key={anime.id}
                to={`/product/${anime.id}`}
                className="anime-card"
                style={{ animationDelay: `${index * 90}ms` }}
              >
                <AnimePoster
                  src={
                    anime.attributes.posterImage?.medium ||
                    anime.attributes.posterImage?.small ||
                    anime.attributes.posterImage?.original
                  }
                  title={anime.attributes.canonicalTitle}
                />
                <p style={{ padding: '0.75rem', fontWeight: 600 }}>
                  {anime.attributes.canonicalTitle}
                </p>
              </Link>
            ))}
      </div>
      <div className="pagination">
        <button className="btn" type="button" disabled={page === 0 || isLoading } onClick={() => goToPage(0)}>
          « Primera
        </button>

        <button className="btn" type="button" disabled={page === 0 || isLoading } onClick={() => goToPage(page - 1)}>
          ← Anterior
        </button>

        <span className="pagination__info">
          Página {page + 1} de {totalPages || 1}
        </span>

        <button className="btn" type="button" disabled={!data?.links?.next || isLoading } onClick={() => goToPage(page + 1)}>
          Siguiente →
        </button>
      </div>
    </section>
  );
}

export default HomePage;
