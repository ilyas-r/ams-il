import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useLangue } from '../i18n/useLangue';
import { Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const { t } = useLangue();
  const [erreur, setErreur] = useState('');
  const [voirMdp, setVoirMdp] = useState(false);

  async function connecter(e) {
    e.preventDefault();
    setErreur('');

    const username = e.target.username.value;
    const password = e.target.password.value;

    try {
      const response = await fetch('http://localhost:3000/api/connexion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (!response.ok) {
        setErreur(data.erreur);
        return;
      }

      // Conservation du JWT
      localStorage.setItem('token', data.token);

      // Conservation des informations utilisateur
      localStorage.setItem('utilisateur', JSON.stringify(data.utilisateur));

      window.dispatchEvent(new Event('connexion'));
      navigate('/connexion-reussie');

    } catch {
      setErreur(t('common.erreurServeur'));
    }
  }

  return (
    <div className="w3-container w3-padding-64">
      <div className="card-dark w3-padding-32 login-card">

        <div className="w3-container w3-center">
          <h2>{t('login.titre')}</h2>
          <p className="login-subtitle">{t('login.sousTitre')}</p>
          <Link to="/inscription" className="w3-button w3-hover-none nav-link">{t('login.pasCompte')}</Link>
        </div>

        <div className="w3-container">
          <form onSubmit={connecter}>

            <label>{t('login.username')}</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              name="username"
              placeholder={t('login.usernamePlaceholder')}
              required
            />

            <label>{t('login.motDePasse')}</label>
            <div className="password-container">
              <input
                className="w3-input w3-margin-bottom"
                type={voirMdp ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setVoirMdp(!voirMdp)}
                aria-label={voirMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"}
              >
                {voirMdp ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            {erreur && (
              <p className="w3-text-red">{erreur}</p>
            )}

            <button
              type="submit"
              className="w3-button w3-block w3-round w3-margin-top btn-blaze"
            >
              {t('login.seConnecter')}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
