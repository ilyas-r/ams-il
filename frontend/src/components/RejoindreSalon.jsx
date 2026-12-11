import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rejoindreSalon } from '../services/salons';
import { obtenirSessionId } from '../services/session';

// Formulaire de connexion à un salon.
// - connecté : le pseudo du compte est utilisé ;
// - invité : la personne choisit son pseudo.
export default function RejoindreSalon({ codeInitial = '', afficherCode = true }) {
  const navigate = useNavigate();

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
      setErreur('Entre le code du salon.');
      return;
    }

    const pseudoPropre = pseudo.trim();

    if (!connecte && pseudoPropre === '') {
      setErreur('Entre un pseudo pour rejoindre le salon.');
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
          <label htmlFor="code-salon">Code du salon</label>
          <input
            id="code-salon"
            className="w3-input"
            type="text"
            placeholder="Entrez le code ici..."
            value={code}
            onChange={(e) => setCode(e.target.value)}
            maxLength={8}
            autoComplete="off"
          />
        </div>
      )}

      {!connecte && (
        <div className="w3-margin-bottom">
          <label htmlFor="pseudo-invite">Entrez un pseudo</label>
          <input
            id="pseudo-invite"
            className="w3-input"
            type="text"
            placeholder="Votre pseudo"
            value={pseudo}
            onChange={(e) => setPseudo(e.target.value)}
            maxLength={16}
          />
        </div>
      )}

      {connecte && (
        <p className="salon-info">
          Tu rejoins le salon avec ton compte.
        </p>
      )}

      {erreur && <p className="salon-erreur">{erreur}</p>}

      <button
        type="submit"
        className="w3-button w3-round w3-block btn-blaze w3-margin-bottom"
        disabled={chargement}
      >
        {chargement ? 'Connexion…' : 'rejoindre'}
      </button>
    </form>
  );
}
