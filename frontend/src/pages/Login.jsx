import { Link } from 'react-router-dom';

export default function Login() {
  return (
    <div className="w3-container w3-padding-64">
      
      <div className="card-dark w3-padding-32 login-card">
        
        <div className="w3-container w3-center">
          <h2>CONNEXION</h2>
          <p className="login-subtitle">Entrez vos identifiants pour continuer</p>
          <Link to="/inscription" className="w3-button w3-hover-none nav-link">Je n'ai pas encore de compte</Link>
        </div>
        
        <div className="w3-container">
          <label>Email ou Pseudo</label>
          <input className="w3-input w3-margin-bottom" type="text" placeholder="identifiant" />
          
          <label>Mot de passe</label>
          <input className="w3-input w3-margin-bottom" type="password" placeholder="••••••••" />

          <button className="w3-button w3-block w3-round w3-margin-top btn-blaze">
            se connecter
          </button>
        </div>

      </div>

    </div>
  );
}