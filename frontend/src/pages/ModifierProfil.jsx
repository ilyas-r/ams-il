import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';
import { Eye, EyeOff } from 'lucide-react';
import HistoriqueVideos from '../components/HistoriqueVideos';

export default function ModifierProfil() {
  const { t } = useLangue();
  const [username, setUsername] = useState('');
  const [ancienUsername, setAncienUsername] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [ancienPseudo, setAncienPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [profilSupprime, setProfilSupprime] = useState(false);
  const [motDePasseSuppression, setMotDePasseSuppression] = useState('');
  const [demanderMotDePasse, setDemanderMotDePasse] = useState(false);
  const [voirMdp, setVoirMdp] = useState(false);
  const [voirMdpSuppression, setVoirMdpSuppression] = useState(false);
  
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
      setAncienUsername(data.username);
      setAncienPseudo(data.pseudo);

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
    const regexUsername = /^(?=.{3,16}$)[A-Za-z][A-Za-z0-9.]*[A-Za-z0-9]$/;

    if (username !== ancienUsername && !regexUsername.test(username)) {
      setErreur("Nom d'utilisateur invalide.");
      return;
    }

    const regexPseudo = /^[^\s]{3,16}$/;

    if (pseudo !== ancienPseudo && !regexPseudo.test(pseudo)) {
      setErreur("Nom d'affichage invalide.");
      return;
    }

    const regexPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[&*<>%_.-])[A-Za-z0-9&*<>%_.-]{8,32}$/;

    if (password || confirmation) {
      if (!regexPassword.test(password)) {
        setErreur("Format du mot de passe invalide.");
        return;
      }

      if (password !== confirmation) {
        setErreur("Les mots de passe sont différents.");
        return;
      }
    }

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
      setConfirmation('');
      setMessage(data.message);
      setAncienUsername(data.utilisateur.username);
      setAncienPseudo(data.utilisateur.pseudo);
    } catch {
      setErreur(t('common.erreurServeur'));
    }
  }

async function supprimerProfil() {
  setErreur('');
  setDemanderMotDePasse(true);
}
async function confirmerSuppression() {
  if (!motDePasseSuppression) {
    setErreur('Veuillez entrer votre mot de passe.');
    return;
  }

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('/api/profil', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        password: motDePasseSuppression
      })
    });

    const data = await response.json();

    if (!response.ok) {
      setErreur(data.erreur);
      return;
    }

    localStorage.removeItem('token');
    localStorage.removeItem('utilisateur');
    window.dispatchEvent(new Event('connexion'));

    setDemanderMotDePasse(false);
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
      <>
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
              minLength={3}
              maxLength={16}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <label>{t('profil.pseudo')}</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              minLength={3}
              maxLength={16}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              required
            />

            <label>{t('profil.nouveauMdp')}</label>
            <div className="password-container">
              <input
                className="w3-input w3-margin-bottom"
                type={voirMdp ? 'text' : 'password'}
                minLength={8}
                maxLength={32}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('profil.mdpPlaceholder')}
              />

              <button
                type="button"
                onClick={() => setVoirMdp(!voirMdp)}
                className="password-toggle"
              >
                {voirMdp ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            <label>Confirmer le nouveau mot de passe</label>
            <div className="password-container">
              <input
                className="w3-input w3-margin-bottom"
                type={voirMdp ? 'text' : 'password'}
                id="confirmation"
                name="confirmation"
                minLength={8}
                maxLength={32}
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                placeholder="Confirmer le mot de passe"
              />

              <button
                type="button"
                onClick={() => setVoirMdp(!voirMdp)}
                className="password-toggle"
              >
                {voirMdp ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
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
              href="mailto:support@ceri-justwatch.fr?subject=Demande%20de%20mes%20donn%C3%A9es"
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
            {demanderMotDePasse && (
            <div className="w3-container w3-padding-16">
              <div className="card-dark w3-padding-16">
                <h3>Confirmer la suppression</h3>

                <p>
                  Pour supprimer définitivement votre compte,
                  veuillez saisir votre mot de passe.
                </p>

                <div className="password-container">
                  <input
                    className="w3-input w3-margin-bottom"
                    type={voirMdpSuppression ? 'text' : 'password'}
                    value={motDePasseSuppression}
                    onChange={(e) => setMotDePasseSuppression(e.target.value)}
                    placeholder="Votre mot de passe"
                  />

                  <button
                    type="button"
                    onClick={() => setVoirMdpSuppression(!voirMdpSuppression)}
                    className="password-toggle"
                  >
                    {voirMdpSuppression ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>

                {erreur && (
                  <p className="w3-text-red">{erreur}</p>
                )}

                <button
                  type="button"
                  onClick={confirmerSuppression}
                  className="w3-button w3-block w3-round w3-red"
                >
                  Confirmer la suppression
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDemanderMotDePasse(false);
                    setMotDePasseSuppression('');
                    setErreur('');
                  }}
                  className="w3-button w3-block w3-round w3-margin-top"
                >
                  Annuler
                </button>
              </div>
            </div>
          )}
            </form>
          </div>
        </div>

        <div className="card-dark w3-padding-32 w3-round w3-margin-top historique-carte">
          <HistoriqueVideos />
        </div>
      </>
      )}
    </div>
  );
}
