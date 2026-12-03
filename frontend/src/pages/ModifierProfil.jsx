import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

export default function ModifierProfil() {
  const [username, setUsername] = useState('');
  const [pseudo, setPseudo] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const [message, setMessage] = useState('');
  const [profilSupprime, setProfilSupprime] = useState(false);
  
  useEffect(() => {
    async function recupererProfil() {
      const token = localStorage.getItem('token');

      try {
        const response = await fetch('http://localhost:3000/api/profil', {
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

      } catch (err) {
        setErreur('Impossible de contacter le serveur.');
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
      const response = await fetch('http://localhost:3000/api/profil', {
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

    } catch (err) {
      setErreur('Impossible de contacter le serveur.');
    }
  }

  async function supprimerProfil() {
  const confirmation = window.confirm(
    'Attention ! Voulez-vous vraiment supprimer définitivement votre compte ?'
  );

  if (!confirmation) return;

  const token = localStorage.getItem('token');

  try {
    const response = await fetch('http://localhost:3000/api/profil', {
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

  } catch (err) {
    setErreur('Impossible de contacter le serveur.');
  }
}
  return (
    <div className="w3-container w3-padding-64">
      {profilSupprime ? (
        <div className="card-dark w3-padding-32 login-card w3-center">
          <h2>COMPTE SUPPRIMÉ</h2>

          <p>Votre compte a bien été supprimé.</p>
          <p>Nous espérons vous revoir bientôt !</p>

          <Link to="/" className="w3-button w3-round btn-blaze">
            Retour à l'accueil
          </Link>
        </div>
      ) : (
      <div className="card-dark w3-padding-32 login-card">

        <div className="w3-container w3-center">
          <h2>MODIFIER MON COMPTE</h2>
          <p className="login-subtitle">
            Modifiez les informations de votre compte
          </p>
        </div>

        <div className="w3-container">
          <form onSubmit={modifierProfil}>

            <label>Username</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              maxLength={16}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />

            <label>Pseudo</label>
            <input
              className="w3-input w3-margin-bottom"
              type="text"
              maxLength={16}
              value={pseudo}
              onChange={(e) => setPseudo(e.target.value)}
              required
            />

            <label>Nouveau mot de passe (facultatif)</label>
            <input
              className="w3-input w3-margin-bottom"
              type="password"
              minLength={8}
              maxLength={32}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Laisser vide pour conserver l'ancien"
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
              Enregistrer les modifications
            </button>
            <button
              type="button"
              onClick={supprimerProfil}
              className="w3-button w3-block w3-round w3-margin-top w3-red"
            >
              Supprimer mon compte
            </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
