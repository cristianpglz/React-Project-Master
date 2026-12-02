import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <section
      className="container"
      style={{ paddingBlock: '4rem', textAlign: 'center' }}
    >
      <h1>404 — Página no encontrada</h1>
      <p style={{ color: 'var(--text-secondary)', margin: '0.75rem 0 1.5rem' }}>
        La ruta que has visitado no existe en Kitsune Store.
      </p>
      <Link
        to="/"
        style={{
          display: 'inline-block',
          padding: '0.7rem 1.25rem',
          borderRadius: '8px',
          backgroundColor: 'var(--accent)',
          fontWeight: 600,
        }}
      >
        Ir al catálogo
      </Link>
    </section>
  );
}

export default NotFoundPage;
