import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Login() {
  const navigate = useNavigate();
  const [erreur, setErreur] = useState('');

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

    } catch (err) {
      setErreur('Impossible de contacter le serveur.');
    }
  }

  return (
    <div className="w3-container w3-padding-64">
      <div className="card-dark w3-padding-32 login-card">

        <div className="w3-container w3-center">
          <h2>CONNEXION</h2>
          <p className="login-subtitle">Entrez vos identifiants pour continuer</p>
          <Link to="/inscription" className="w3-button w3-hover-none nav-link">Je n'ai pas encore de compte</Link>
        </div>

        <div className="w3-container">
          <form onSubmit={connecter}>

            <label>Username</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              name="username"
              placeholder="Votre username"
              required
            />

            <label>Mot de passe</label>
            <input
              className="w3-input w3-margin-bottom"
              type="password"
              name="password"
              placeholder="••••••••"
              required
            />

            {erreur && (
              <p className="w3-text-red">{erreur}</p>
            )}

            <button
              type="submit"
              className="w3-button w3-block w3-round w3-margin-top btn-blaze"
            >
              Se connecter
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
