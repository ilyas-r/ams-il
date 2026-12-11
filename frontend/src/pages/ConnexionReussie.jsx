import { Link } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';

export default function ConnexionReussie() {
  const { t } = useLangue();

  return (
    <div className="w3-container w3-padding-64 w3-center">
      <div className="card-dark w3-padding-32 login-card">

        <h2>{t('connexionReussie.titre')}</h2>

        <p>{t('connexionReussie.texte')}</p>

        <div className="w3-container w3-padding-16">

          <Link
            to="/"
            className="w3-button w3-round w3-margin-bottom btn-blaze"
          >
            {t('common.retourAccueil')}
          </Link>

          <Link
            to="/modifier-profil"
            className="w3-button w3-round btn-blaze"
          >
            {t('connexionReussie.modifierCompte')}
          </Link>

        </div>

      </div>
    </div>
  );
}
