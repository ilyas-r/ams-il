import { Link } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function Inscription() {
      const navigate = useNavigate();
      const { t } = useLangue();
      const [voirMdp, setVoirMdp] = useState(false);
      const [voirConfirmation, setVoirConfirmation] = useState(false);
      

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
            // Vérif du nom user
            const regexUsername = /^(?=.{3,16}$)[A-Za-z][A-Za-z0-9.]*[A-Za-z0-9]$/;
            if (!regexUsername.test(username)) {
              alert("Le nom d'utilisateur doit contenir entre 3 et 16 caractères, commencer par une lettre et finir par une lettre ou un chiffre.");
              return;
            }
            // Vérif pseudo
            const regexPseudo = /^[^\s]{3,16}$/;
            if (!regexPseudo.test(pseudo)) {
              alert("Le nom d'affichage doit contenir entre 3 et 16 caractères, sans espace.");
              return;
            }
            // Vérification mpd
            const regexPassword = /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[&*<>%_.-])[A-Za-z0-9&*<>%_.-]{8,32}$/;
            if (!regexPassword.test(password)) {
              alert("Le mot de passe doit contenir entre 8 et 32 caractères, avec une majuscule, une minuscule, un chiffre et un symbole autorisé (& - * . < > % _).");
              return;
            }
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
              localStorage.setItem('token', data.token);
              localStorage.setItem('utilisateur', JSON.stringify(data.utilisateur));

              window.dispatchEvent(new Event('connexion'));

              navigate('/');
              }
            }}>      
                <label>{t('inscription.nomUtilisateur')}</label>
                <input className="w3-input w3-margin-bottom" type="text" id="username" minLength={3} maxLength={16} name="username" placeholder={t('inscription.nomUtilisateurPlaceholder')} required />
                
                <label>{t('inscription.pseudo')}</label>
                <input className="w3-input w3-margin-bottom" type="text" id="pseudo" minLength={3} maxLength={16} name="pseudo" placeholder={t('inscription.pseudo')} required />
                
               <label>{t('inscription.motDePasse')}</label>
                <div className="password-container">
                  <input
                    className="w3-input w3-margin-bottom" type={voirMdp ? "text" : "password"} id="password" name="password" placeholder="••••••••" minLength={8} maxLength={32} required
                  />
                  <button
                    type="button" className="password-toggle" onClick={() => setVoirMdp(!voirMdp)}
                  >
                  {voirMdp ? <Eye size={20} /> : <EyeOff size={20} />}                  
                  </button>
                </div>

                <label>{t('inscription.confirmation')}</label>
                <div className="password-container">
                  <input
                    className="w3-input w3-margin-bottom" type={voirConfirmation ? "text" : "password"} id="confirmation" name="confirmation" placeholder="••••••••" minLength={8} maxLength={32} required
                  />
                  <button type="button" className="password-toggle" onClick={() => setVoirConfirmation(!voirConfirmation)}
                  >
                    {voirConfirmation ? <Eye size={20} /> : <EyeOff size={20} />}                  
                    </button>
                </div>

                <button
                  type="submit" className="w3-button w3-block w3-round w3-margin-top btn-blaze"
                >
                {t('inscription.sInscrire')}
                </button>
            </form>
        </div>

      </div>

    </div>
  );
}