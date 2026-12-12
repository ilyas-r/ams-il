import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [connecte, setConnecte] = useState(false);

  const navigate = useNavigate();
  const { langue, basculerLangue, t } = useLangue();

  const libelleLangue = langue == 'fr' ? 'EN' : 'FR';
  const titreLangue = t(langue == 'fr' ? 'nav.langueVersAnglais' : 'nav.langueVersFrancais');

  useEffect(() => {
    function verifierConnexion() {
      const token = localStorage.getItem('token');
      setConnecte(!!token);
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
          <Link to="/" className="w3-button w3-hover-none nav-link">Accueil</Link>

          {connecte ? (
            <>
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

        {connecte ? (
          <>
            <span className="nav-link">
              {utilisateur?.pseudo} {t('nav.connecte')}
            </span>
            <Link to="/modifier-profil" className="w3-button w3-hover-none nav-link">
              {t('nav.profil')}
            </Link>
            <Link to="/mes-salons" className="w3-button w3-hover-none nav-link">
              {t('nav.mesSalons')}
            </Link>
            <button onClick={deconnecter} className="w3-button w3-hover-none nav-link">
              {t('nav.deconnexion')}
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="w3-button w3-hover-none nav-link">{t('nav.identifier')}</Link>
            <Link to="/inscription" className="w3-button w3-hover-none nav-link">{t('nav.inscrire')}</Link>
          </>
        )}

        <Link to="/" className="w3-button w3-hover-none nav-link">{t('nav.accueil')}</Link>
        <Link to="/video" className="w3-button w3-hover-none nav-link">{t('nav.video')}</Link>
        <Link to="/support" className="w3-button w3-hover-none nav-link">{t('nav.support')}</Link>

        <button
          type="button"
          onClick={basculerLangue}
          className="w3-button w3-hover-none nav-link lang-btn"
          title={titreLangue}
          aria-label={titreLangue}
        >
          <span aria-hidden="true">🌐</span> {libelleLangue}
        </button>

        </div>

        <button
          className="w3-button w3-hide-large w3-hide-medium w3-xlarge w3-hover-none nav-link header-burger-btn"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >&#9776;</button>
      </div>

      {isMenuOpen && (
        <div className="w3-bar-block w3-hide-large w3-hide-medium header-mobile-menu">
          <Link to="/" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            Accueil
          </Link>
          {connecte ? (
            <>
              <div className="w3-bar-item nav-link">
                {t('nav.bonjour', { pseudo: utilisateur?.pseudo })}
              </div>
              <Link to="/modifier-profil" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                {t('nav.profil')}
              </Link>
              <Link to="/mes-salons" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                {t('nav.mesSalons')}
              </Link>
              <button onClick={deconnecter} className="w3-bar-item w3-button w3-padding-16 nav-link">
                {t('nav.deconnexion')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                {t('nav.identifier')}
              </Link>
              <Link to="/inscription" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
                {t('nav.inscrire')}
              </Link>
            </>
          )}

          <Link to="/" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            {t('nav.accueil')}
          </Link>
          <Link to="/video" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            {t('nav.video')}
          </Link>
          <Link to="/support" onClick={() => setIsMenuOpen(false)} className="w3-bar-item w3-button w3-padding-16 nav-link">
            {t('nav.support')}
          </Link>

          <button
            type="button"
            onClick={() => {
              basculerLangue();
              setIsMenuOpen(false);
            }}
            className="w3-bar-item w3-button w3-padding-16 nav-link"
            title={titreLangue}
          >
            <span aria-hidden="true">🌐</span> {titreLangue}
          </button>
        </div>
      )}
    </header>
  );
}
