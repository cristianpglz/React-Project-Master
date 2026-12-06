# Kitsune Hub

Aplicación web en **React + Vite** para explorar un catálogo de series anime, consultar fichas detalladas con sinopsis traducida automáticamente al español, ver tráilers oficiales y gestionar una lista personal (*watchlist*) en la nube con cuentas de usuario en **Supabase**.

---

## Capturas de pantalla

> Guarda tus capturas dentro de `docs/screenshots/` con estos nombres (o actualiza las rutas) para que se muestren automáticamente en GitHub.

### Catálogo principal (buscador, filtros y paginación)
![Catálogo principal de Kitsune Hub](./docs/screenshots/Principal.png)

### Ficha de anime (sinopsis traducida, tráiler y recomendaciones)
![Ficha de anime en Kitsune Hub](./docs/screenshots/pantalla_anime.png)

### Mi Lista personal (estados, episodios y puntuación)
![Watchlist personal en Kitsune Hub](./docs/screenshots/Mi_lista.png)

### Inicio de sesión y registro
![Pantalla de acceso en Kitsune Hub](./docs/screenshots/login.png)

---

## Funcionalidades principales

- **Catálogo en tiempo real (Kitsu API + respaldo en AniList API):**
  - Búsqueda con *debounce* (`useDebounce`) para evitar peticiones innecesarias al teclear.
  - Filtros por género, selector personalizado de ordenación (`SortDropdown`) y paginación con estado persistido en la URL (`useSearchParams`).
  - Precarga en memoria de portadas y respaldo automático en AniList GraphQL cuando Kitsu carece de imagen.
  - Filtrado de series TV desde el año 2000 en adelante y exclusión de contenido `R18`.
- **Ficha de detalle:**
  - Traducción automática de la sinopsis del inglés al español mediante proxy local en Vite (`/api/translate`) + efecto de escritura progresiva (`useTypewriter`).
  - Reproductor de tráiler mediante YouTube IFrame API (`YouTubeTrailer`) que oculta automáticamente vídeos borrados o bloqueados por región, acompañado de un botón directo de búsqueda en español.
  - Sección de **Animes parecidos** basada en los géneros reales de la serie.
- **Cuentas de usuario y Mi Lista en la nube (Supabase):**
  - Registro e inicio de sesión (`AuthContext`).
  - Guardado persistente por usuario con seguridad a nivel de fila (**RLS**), contador de episodios vistos (`-` / `+`), cambio automático de estado (*Pendiente*, *Viendo*, *Terminado*) y valoración personal de 1 a 5 estrellas.

---

## Requisitos previos

- **Node.js** 18 o superior (`npm` incluido).
- Una cuenta gratuita en [Supabase](https://supabase.com/).

---

## Cómo configurar y probar el proyecto

### 1. Clonar e instalar dependencias

```bash
git clone <URL_DE_TU_REPOSITORIO>
cd React-Project-Master
npm install
```

### 2. Configurar Supabase (base de datos y autenticación)

1. Crea un proyecto nuevo en [Supabase](https://supabase.com/).
2. Entra en **SQL Editor → New query**, pega y ejecuta el siguiente script para crear la tabla `watchlist`, conceder permisos al rol `authenticated` y activar la seguridad **RLS**:

```sql
create table if not exists public.watchlist (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users not null default auth.uid(),
  anime_id text not null,
  title text not null,
  image text,
  episodes int,
  status text default 'pendiente',
  watched_episodes int default 0,
  rating int default 0,
  unique (user_id, anime_id)
);

grant select, insert, update, delete on table public.watchlist to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.watchlist enable row level security;

drop policy if exists "Cada usuario gestiona su propia lista" on public.watchlist;

create policy "Cada usuario gestiona su propia lista"
  on public.watchlist
  for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

3. *(Recomendado para pruebas locales)* En **Authentication → Sign In / Providers → Email**, desactiva **Confirm email** y pulsa **Save**. Así podrás registrar cuentas de prueba sin chocar con el límite de correos por hora del plan gratuito.

### 3. Configurar variables de entorno

1. En Supabase, ve a **Project Settings → API** (o **Connect / Data API**) y copia tu **Project URL** y tu **anon / publishable key**.
2. Crea un archivo `.env` en la raíz del proyecto (`React-Project-Master/.env`) usando [.env.example](./.env.example) como guía:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_anon_publica
```

### 4. Arrancar en desarrollo

```bash
npm run dev
```

*(En Windows PowerShell, si la política de ejecución bloquea `npm`, ejecuta `npm.cmd run dev`).*

Abre en tu navegador la URL local que muestre Vite (normalmente `http://localhost:5173`).

> **Nota sobre el traductor:** la traducción de sinopsis utiliza el proxy `/api/translate` configurado en `vite.config.js`, por lo que está pensada para ejecutarse con el servidor de desarrollo de Vite (`npm run dev`). Si se despliega como sitio estático puro, las sinopsis mostrarán el texto original en inglés como respaldo automático.

---

## Estructura del proyecto

```text
React-Project-Master/
├── docs/
│   └── screenshots/          # Carpeta para las capturas del README
├── src/
│   ├── components/
│   │   ├── Footer/           # Pie de página
│   │   ├── Navbar/           # Barra superior fija con contador y acceso
│   │   ├── AnimeCard.jsx     # Tarjeta reutilizable de anime
│   │   ├── AnimePoster.jsx   # Portada con respaldo en AniList
│   │   ├── SortDropdown.jsx  # Desplegable personalizado de ordenación
│   │   └── YouTubeTrailer.jsx# Reproductor YouTube con detección de errores
│   ├── context/
│   │   ├── AuthContext.jsx   # Sesión de usuario con Supabase Auth
│   │   └── WatchlistContext.jsx # Estado global y sincronización de Mi Lista
│   ├── hooks/
│   │   ├── useDebounce.js    # Retraso para evitar peticiones por tecla
│   │   ├── useFetch.js       # Peticiones GET con AbortController
│   │   └── useTypewriter.js  # Efecto progresivo de texto
│   ├── pages/
│   │   ├── AuthPage.jsx      # Login y registro
│   │   ├── HomePage.jsx      # Catálogo principal
│   │   ├── NotFoundPage.jsx  # Página 404
│   │   ├── ProductDetailPage.jsx # Ficha de detalle del anime
│   │   └── WatchlistPage.jsx # Lista personal del usuario
│   ├── services/
│   │   ├── supabase.js       # Cliente de Supabase
│   │   └── translate.js      # Traducción inglés -> español con caché
│   ├── styles/
│   │   └── AnimeCard.css     # Estilos de tarjetas, filtros y dropdown
│   ├── App.jsx               # Definición de rutas y providers
│   ├── index.css             # Variables de tema y utilidades globales
│   └── main.jsx              # Punto de entrada de React
├── .env.example              # Plantilla de variables de entorno
├── index.html
├── package.json
└── vite.config.js            # Configuración de Vite y proxy de traducción
```
