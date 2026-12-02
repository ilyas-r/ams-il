import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header>
      <div className="w3-padding-small w3-card header-bar">
        
        <Link to="/" className="w3-button w3-hover-none header-logo-link">
          <img src="/logo.png" alt="JustWatch Logo" className="header-logo-img" />
        </Link>

        <div className="w3-hide-small header-nav-desktop">
          <Link to="/" className="w3-button w3-hover-none nav-link">Accueil</Link>
          <Link to="/video" className="w3-button w3-hover-none nav-link">Watch</Link>
          <Link to="/support" className="w3-button w3-hover-none nav-link">Support</Link>
          <Link to="/login" className="w3-button w3-hover-none nav-link">S'identifier</Link>
        </div>

        <button 
          className="w3-button w3-hide-large w3-hide-medium w3-xlarge w3-hover-none nav-link header-burger-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >&#9776;</button>
      </div>

      {isMenuOpen && (
        <div className="w3-bar-block w3-hide-large w3-hide-medium header-mobile-menu">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">Accueil</Link>
          <Link to="/video" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">Watch</Link>
          <Link to="/support" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">Support</Link>
          <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">S'identifier</Link>
        </div>
      )}
    </header>
  );
}