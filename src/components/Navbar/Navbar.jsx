import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Navbar.css';
import { useWatchlist } from '../../context/WatchlistContext';

function Navbar() {
  // Estado local solo para abrir/cerrar el menú en pantallas pequeñas (móvil)
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { watchlist } = useWatchlist();
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__logo" onClick={closeMenu}>
          <span className="navbar__logo-mark" aria-hidden="true">
            狐
          </span>
          <span>Kitsune Store</span>
        </Link>

        <button
          type="button"
          className="navbar__toggle"
          aria-label={isMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((prev) => !prev)}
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
              `navbar__link ${isActive ? 'navbar__link--active' : ''}`
            }
          >
            <span>Mi Lista </span>
            <span className="navbar__badge">{watchlist.length}</span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
