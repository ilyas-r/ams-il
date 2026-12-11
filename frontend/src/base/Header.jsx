
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [connecte, setConnecte] = useState(false);
  const [utilisateur, setUtilisateur] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
  function verifierConnexion() {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('utilisateur');

    setConnecte(!!token);
    setUtilisateur(user ? JSON.parse(user) : null);
  }

  verifierConnexion();

  window.addEventListener('connexion', verifierConnexion);

  return () => {
    window.removeEventListener('connexion', verifierConnexion);
  };
}, []);

  function deconnecter() {
    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');

    setConnecte(false);
    setUtilisateur(null);
    setIsMenuOpen(false);

    navigate('/');
  }

  return (
    <header>
      <div className="w3-padding-small w3-card header-bar">

        <Link to="/" className="w3-button w3-hover-none header-logo-link">
          <img src="/logo.png" alt="JustWatch Logo" className="header-logo-img" />
        </Link>

        <div className="w3-hide-small header-nav-desktop">

        {connecte ? (
          <>
            <span className="nav-link">
              {utilisateur?.pseudo} Connecté
            </span>
            <Link to="/modifier-profil" className="w3-button w3-hover-none nav-link">
              Mon profil
            </Link>
            <Link to="/mes-salons" className="w3-button w3-hover-none nav-link">
              Mes salons
            </Link>
            <button onClick={deconnecter} className="w3-button w3-hover-none nav-link">
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="w3-button w3-hover-none nav-link">S'identifier</Link>
            <Link to="/inscription" className="w3-button w3-hover-none nav-link">S'inscrire</Link>
          </>
        )}

        <Link to="/" className="w3-button w3-hover-none nav-link">Accueil</Link>
        <Link to="/video" className="w3-button w3-hover-none nav-link">video</Link>
        <Link to="/support" className="w3-button w3-hover-none nav-link">Support</Link>

      </div>

        <button
          className="w3-button w3-hide-large w3-hide-medium w3-xlarge w3-hover-none nav-link header-burger-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >&#9776;</button>
      </div>

      {isMenuOpen && (
        <div className="w3-bar-block w3-hide-large w3-hide-medium header-mobile-menu">
          {connecte ? (
            <>
              <div className="w3-bar-item nav-link">
                Bonjour {utilisateur?.pseudo}
              </div>
              <Link to="/modifier-profil" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                Mon profil
              </Link>
              <Link to="/mes-salons" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                Mes salons
              </Link>
              <button onClick={deconnecter} className="w3-bar-item w3-button w3-padding-16 nav-link">
                Déconnexion
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                S'identifier
              </Link>
              <Link to="/inscription" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                S'inscrire
              </Link>
            </>
          )}

          <Link to="/" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            Accueil
          </Link>
          <Link to="/video" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            video
          </Link>
          <Link to="/support" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            Support
          </Link>
        </div>
      )}
    </header>
  );
}
