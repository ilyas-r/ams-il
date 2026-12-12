import { Link } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';

export default function InscriptionReussie() {
  const { t } = useLangue();
  return (
    <div className="w3-container w3-padding-64 w3-center">
      <div className="card-dark w3-padding-32 login-card">
        <h2>{t('inscriptionReussie.titre')}</h2>

        <p>{t('inscriptionReussie.texte')}</p>

        <Link to="/" className="w3-button w3-round w3-margin-top btn-blaze">
          {t('common.retourAccueil')}
        </Link>
      </div>
    </div>
  );
}
