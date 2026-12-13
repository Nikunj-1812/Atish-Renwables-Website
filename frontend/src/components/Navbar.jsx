import { useEffect, useRef, useState } from 'react';
import { Menu, Phone, X } from 'lucide-react';
import { NavLink, Link } from 'react-router-dom';
import Button from './Button';
import { prefetchRoute } from '../App';
import { navLinks } from '../data/siteData';
import mainLogo from '../assets/mainlogo.webp';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef(null);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    const handleClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [menuOpen]);

  return (
    <header className="navbar" ref={headerRef}>
      <div className="container">
        <div className="navbar__inner">
          <Link className="brand" to="/" onClick={handleLinkClick} aria-label="Atish Renewables Home">
            <img
              src={mainLogo}
              alt="ATISH RENEWABLES — Raise Your Green Energy"
              className="brand__logo brand__logo--main"
              loading="eager"
              fetchpriority="high"
              decoding="async"
            />
          </Link>

          <nav className="nav-links" aria-label="Primary">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                to={item.to}
                onClick={handleLinkClick}
                onMouseEnter={() => prefetchRoute(item.to)}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="navbar__actions">
            <Button to="/contact" variant="accent" onClick={handleLinkClick} onMouseEnter={() => prefetchRoute('/contact')}>
              <Phone size={16} aria-hidden="true" />
              Get a Quote
            </Button>
          </div>

          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        <nav
          id="mobile-nav-panel"
          className={`mobile-panel ${menuOpen ? 'open' : ''}`}
          aria-label="Mobile navigation"
          hidden={!menuOpen}
        >
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              to={item.to}
              onClick={handleLinkClick}
              onMouseEnter={() => prefetchRoute(item.to)}
            >
              {item.label}
            </NavLink>
          ))}
          <Button to="/contact" variant="accent" onClick={handleLinkClick}>
            <Phone size={14} aria-hidden="true" />
            Get a Quote
          </Button>
        </nav>
      </div>
    </header>
  );
}
