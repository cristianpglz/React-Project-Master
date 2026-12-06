import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__brand">Kitsune Hub — Catálogo y Watchlist de Anime</p>
        <p className="footer__note">
          Proyecto React · Datos vía Kitsu &amp; AniList API · Persistencia con Supabase
        </p>
      </div>
    </footer>
  );
}

export default Footer;
