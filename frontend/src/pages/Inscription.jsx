import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';


export default function Inscription() {
      const navigate = useNavigate();
  return (
    <div className="w3-container w3-padding-64">
      
      <div className="card-dark w3-padding-32 login-card">
        
        <div className="w3-container w3-center">
            <h2>INSCRIPTION</h2>
            <p className="login-subtitle">Entrez vos informations</p>
            <Link to="/login" className="w3-button w3-hover-none nav-link">J'ai déjà un compte</Link>
        </div>
        
        <div className="w3-container">
            <form onSubmit={async (e) => {
            e.preventDefault();

            const username = e.target.username.value;
            const pseudo = e.target.pseudo.value;
            const password = e.target.password.value;
            const confirmation = e.target.confirmation.value;
            if (password !== confirmation) {
              alert("Les mots de passe ne correspondent pas.");
            return; 
            }

            const response = await fetch('http://localhost:3000/api/inscription', {  /* Voir fetch() pour envoyer les données vers le back */
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, pseudo, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                alert(data.erreur);
            } else {
                navigate('/inscription-reussie');
            }
        }}>      
                <label>Nom d’utilisateur (unique)</label>
                <input className="w3-input w3-margin-bottom" type="text" id="username" name="username" placeholder="Nom d'utilisateur" required />
                
                <label>Pseudo</label>
                <input className="w3-input w3-margin-bottom" type="text" id="pseudo" name="pseudo" placeholder="Pseudo" required />
                
                <label>Mot de passe</label>
                <input className="w3-input w3-margin-bottom" type="password" id="password" name="password" placeholder="••••••••" minLength={8} maxLength={32} required/>
                           
                <label>Confirmation du mot de passe</label>
                <input className="w3-input w3-margin-bottom" type="password" id="confirmation" name="confirmation" placeholder="••••••••" minLength={8} maxLength={32} required/>

                <button
                  type="submit"
                  className="w3-button w3-block w3-round w3-margin-top btn-blaze"
                >
                S'inscrire
                </button>
            </form>
        </div>

      </div>

    </div>
  );
}