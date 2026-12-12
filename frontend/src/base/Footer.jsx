import { Link } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';

export default function Footer() {
  const { t } = useLangue();

  return (
    <footer className="w3-container w3-center w3-padding site-footer">
      <p>
        &copy; 2026 JustWatch —{' '}
        <Link to="/plan-du-site" className="nav-link">
          {t('plan.plan')}
        </Link>{' '}
        |{' '}
        <Link to="/support" className="nav-link">
          {t('plan.support')}
        </Link>
      </p>
    </footer>
  );
}
