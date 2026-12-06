import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useWatchlist } from '../../context/WatchlistContext';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

/**
 * Barra de navegación superior fija.
 * Muestra el enlace al catálogo, el contador reactivo de Mi Lista y el acceso de sesión.
 */
function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { watchlist } = useWatchlist();
  const { user, signOut } = useAuth();

  const closeMenu = () => setIsMenuOpen(false);
  const userName = user?.email?.split('@')[0];

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <span className="navbar__logo-mark" aria-hidden="true">
            狐
          </span>
          <span>Kitsune Hub</span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((wasOpen) => !wasOpen)}
        >
          {isMenuOpen ? '✕' : '☰'}
        </button>

        <nav className={`navbar__nav ${isMenuOpen ? 'navbar__nav--open' : ''}`}>
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            Catálogo
          </NavLink>

          <NavLink
            to="/watchlist"
            onClick={closeMenu}
            className={({ isActive }) =>
              `navbar__link navbar__cart ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            <span>Mi Lista</span>
            <span className="navbar__badge">{watchlist.length}</span>
          </NavLink>

          {user ? (
            <button
              type="button"
              className="btn"
              onClick={() => {
                signOut();
                closeMenu();
              }}
              style={{ padding: '0.45rem 0.9rem', fontSize: '0.9rem' }}
            >
              Salir ({userName})
            </button>
          ) : (
            <NavLink
              to="/login"
              onClick={closeMenu}
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              Entrar
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
