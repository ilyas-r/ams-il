import { Link } from 'react-router-dom';
import Login from './Login';

export default function Inscription() {
  return (
    <div className="w3-container w3-padding-64">
      
      <div className="card-dark w3-padding-32 login-card">
        
        <div className="w3-container w3-center">
            <h2>INSCRIPTION</h2>
            <p className="login-subtitle">Entrez vos informations</p>
            <Link to="/login" className="w3-button w3-hover-none nav-link">J'ai déjà un compte</Link>
        </div>
        
        <div className="w3-container">
            <form methode="POST">       {/* Voir fetch() pour envoyer les données vers le back */}
                <label>Nom d’utilisateur (unique)</label>
                <input className="w3-input w3-margin-bottom" type="text" id="username" name="username" placeholder="Nom d'utilisateur" required />
                
                <label>Pseudo</label>
                <input className="w3-input w3-margin-bottom" type="text" id="pseudo" name="pseudo" placeholder="Pseudo" required />
                
                <label>Mot de passe</label>
                <input className="w3-input w3-margin-bottom" type="password" id="password" name="password" placeholder="••••••••" minLength={8} maxLength={32} required/>
                           
                <label>Confirmation du mot de passe</label>
                <input className="w3-input w3-margin-bottom" type="password" placeholder="••••••••" />

                <button className="w3-button w3-block w3-round w3-margin-top btn-blaze">
                    s'inscrire
                </button>
            </form>
        </div>

      </div>

    </div>
  );
}