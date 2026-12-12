import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rejoindreSalon } from '../services/salons';
import { obtenirSessionId } from '../services/session';
import { useLangue } from '../i18n/useLangue';

// Formulaire de connexion à un salon.
// - connecté : le pseudo du compte est utilisé ;
// - invité : la personne choisit son pseudo.
export default function RejoindreSalon({ codeInitial = '', afficherCode = true }) {
  const navigate = useNavigate();
  const { t } = useLangue();

  const [connecte, setConnecte] = useState(!!localStorage.getItem('token'));
  const [code, setCode] = useState(codeInitial);
  const [pseudo, setPseudo] = useState('');
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  useEffect(() => {
    function verifierConnexion() {
      setConnecte(!!localStorage.getItem('token'));
    }

    verifierConnexion();
    window.addEventListener('connexion', verifierConnexion);

    return () => {
      window.removeEventListener('connexion', verifierConnexion);
    };
  }, []);

  async function rejoindre(e) {
    e.preventDefault();
    setErreur('');

    const codePropre = (afficherCode ? code : codeInitial).trim().toUpperCase();

    if (codePropre === '') {
      setErreur(t('rejoindre.erreurCode'));
      return;
    }

    const pseudoPropre = pseudo.trim();

    if (!connecte && pseudoPropre === '') {
      setErreur(t('rejoindre.erreurPseudo'));
      return;
    }

    setChargement(true);

    try {
      const data = await rejoindreSalon(codePropre, {
        pseudo: connecte ? undefined : pseudoPropre,
        sessionId: obtenirSessionId(),
      });

      // Le chat lit ce pseudo pour les invités.
      localStorage.setItem('pseudoInvite', data.membre.pseudo);

      navigate(`/video?room=${data.salon.code}`);

    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <form onSubmit={rejoindre} className="w3-margin-top">
      {afficherCode && (
        <div className="w3-margin-bottom">
          <label htmlFor="code-salon">{t('rejoindre.codeLabel')}</label>
          <input
            id="code-salon"
            className="w3-input"
            type="text"
            placeholder={t('rejoindre.codePlaceholder')}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={8}
            autoComplete="off"
          />
        </div>
      )}

      {!connecte && (
        <div className="w3-margin-bottom">
          <label htmlFor="pseudo-invite">{t('rejoindre.pseudoLabel')}</label>
          <input
            id="pseudo-invite"
            className="w3-input"
            type="text"
            placeholder={t('rejoindre.pseudoPlaceholder')}
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            maxLength={16}
          />
        </div>
      )}

      {connecte && (
        <p className="salon-info">
          {t('rejoindre.compteInfo')}
        </p>
      )}

      {erreur && <p className="salon-erreur">{erreur}</p>}

      <button
        type="submit"
        className="w3-button w3-round w3-block btn-blaze w3-margin-bottom"
        disabled={chargement}
      >
        {chargement ? t('rejoindre.connexion') : t('rejoindre.rejoindre')}
      </button>
    </form>
  );
}
