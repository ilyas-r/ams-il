import { Link } from 'react-router-dom';

export default function InscriptionReussie() {
  return (
    <div className="w3-container w3-padding-64 w3-center">
      <div className="card-dark w3-padding-32 login-card">
        <h2>Inscription réussie !</h2>

        <p>Ton compte a bien été créé. Bienvenue !</p>

        <Link to="/" className="w3-button w3-round w3-margin-top btn-blaze">
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
