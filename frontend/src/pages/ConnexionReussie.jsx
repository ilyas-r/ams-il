
import { Link } from 'react-router-dom';

export default function ConnexionReussie() {
  return (
    <div className="w3-container w3-padding-64 w3-center">
      <div className="card-dark w3-padding-32 login-card">

        <h2>Connexion réussie !</h2>

        <p>Bienvenue ! Tu es maintenant connecté à ton compte.</p>

        <div className="w3-container w3-padding-16">

          <Link
            to="/"
            className="w3-button w3-round w3-margin-bottom btn-blaze"
          >
            Retour à l'accueil
          </Link>

          <Link
            to="/modifier-profil"
            className="w3-button w3-round btn-blaze"
          >
            Modifier mon compte
          </Link>

        </div>

      </div>
    </div>
  );
}
