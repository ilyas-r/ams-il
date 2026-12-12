import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';


export default function Inscription() {
      const navigate = useNavigate();
      const { t } = useLangue();
  return (
    <div className="w3-container w3-padding-64">
      
      <div className="card-dark w3-padding-32 login-card">
        
        <div className="w3-container w3-center">
            <h2>{t('inscription.titre')}</h2>
            <p className="login-subtitle">{t('inscription.sousTitre')}</p>
            <Link to="/login" className="w3-button w3-hover-none nav-link">{t('inscription.dejaCompte')}</Link>
        </div>
        
        <div className="w3-container">
            <form onSubmit={async (e) => {
            e.preventDefault();

            const username = e.target.username.value;
            const pseudo = e.target.pseudo.value;
            const password = e.target.password.value;
            const confirmation = e.target.confirmation.value;
            if (password !== confirmation) {
              alert(t('inscription.mdpDifferent'));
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
                <label>{t('inscription.nomUtilisateur')}</label>
                <input className="w3-input w3-margin-bottom" type="text" id="username" name="username" placeholder={t('inscription.nomUtilisateurPlaceholder')} required />
                
                <label>{t('inscription.pseudo')}</label>
                <input className="w3-input w3-margin-bottom" type="text" id="pseudo" name="pseudo" placeholder={t('inscription.pseudo')} required />
                
                <label>{t('inscription.motDePasse')}</label>
                <input className="w3-input w3-margin-bottom" type="password" id="password" name="password" placeholder="••••••••" minLength={8} maxLength={32} required/>
                           
                <label>{t('inscription.confirmation')}</label>
                <input className="w3-input w3-margin-bottom" type="password" id="confirmation" name="confirmation" placeholder="••••••••" minLength={8} maxLength={32} required/>

                <button
                  type="submit"
                  className="w3-button w3-block w3-round w3-margin-top btn-blaze"
                >
                {t('inscription.sInscrire')}
                </button>
            </form>
        </div>

      </div>

    </div>
  );
}