import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';

export default function ModifierProfil() {
  const { t } = useLangue();
  const [username, setUsername] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [idCompte, setIdCompte] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [profilSupprime, setProfilSupprime] = useState(false);
  
  useEffect(() => {
    async function recupererProfil() {
      const token = localStorage.getItem('token');

      try {
        const response = await fetch('/api/profil', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          setErreur(data.erreur);
          return;
        }

        setUsername(data.username);
        setPseudo(data.pseudo);
        setIdCompte(data.id_compte);

      } catch {
        setErreur(traduire('common.erreurServeur'));
      }
    }

    recupererProfil();
  }, []);

  async function modifierProfil(e) {
    e.preventDefault();
    setErreur('');
    setMessage('');

    const token = localStorage.getItem('token');

    try {
      const response = await fetch('/api/profil', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          username,
          pseudo,
          password
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setErreur(data.erreur);
        return;
      }

      // Maj info navigateur
      localStorage.setItem('utilisateur', JSON.stringify(data.utilisateur));
      window.dispatchEvent(new Event('connexion'));
      setPassword('');
      setMessage(data.message);

    } catch {
      setErreur(t('common.erreurServeur'));
    }
  }

  async function supprimerProfil() {
  const confirmation = window.confirm(
    t('profil.confirmSuppression')
  );

  if (!confirmation) return;

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('/api/profil', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      setErreur(data.erreur);
      return;
    }

    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');

    window.dispatchEvent(new Event('connexion'));

    setProfilSupprime(true);

  } catch {
    setErreur(t('common.erreurServeur'));
  }
}
  return (
    <div className="w3-container w3-padding-64">
      {profilSupprime ? (
        <div className="card-dark w3-padding-32 login-card w3-center">
          <h2>{t('profil.supprimeTitre')}</h2>

          <p>{t('profil.supprimeTexte1')}</p>
          <p>{t('profil.supprimeTexte2')}</p>

          <Link to="/" className="w3-button w3-round btn-blaze">
            {t('common.retourAccueil')}
          </Link>
        </div>
      ) : (
      <div className="card-dark w3-padding-32 login-card">

        <div className="w3-container w3-center">
          <h2>{t('profil.titre')}</h2>
          <p className="login-subtitle">
            {t('profil.sousTitre')}
          </p>
        </div>

        <div className="w3-container">
          <form onSubmit={modifierProfil}>

            <label>{t('profil.username')}</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              maxLength={16}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <label>{t('profil.pseudo')}</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              maxLength={16}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              required
            />

            <label>{t('profil.nouveauMdp')}</label>
            <input
              className="w3-input w3-margin-bottom"
              type="password"
              minLength={8}
              maxLength={32}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('profil.mdpPlaceholder')}
            />

            {erreur && (
              <p className="w3-text-red">{erreur}</p>
            )}

            {message && (
              <p className="w3-text-green">{message}</p>
            )}

            <button
              type="submit"
              className="w3-button w3-block w3-round w3-margin-top btn-blaze"
            >
              {t('profil.enregistrer')}
            </button>
            <a
              href={`mailto:support@ceri-justwatch.fr?subject=${encodeURIComponent(`Demande de mes données compte #${idCompte}`)}`}
              className="w3-button w3-block w3-round w3-margin-top btn-blaze"
            >
              {t('profil.demanderDonnees')}
            </a>
            <button
              type="button"
              onClick={supprimerProfil}
              className="w3-button w3-block w3-round w3-margin-top w3-red"
            >
              {t('profil.supprimer')}
            </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
