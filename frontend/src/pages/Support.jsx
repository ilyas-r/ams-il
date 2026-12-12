import { useLangue } from '../i18n/useLangue';

export default function Support() {
  const { t } = useLangue();

  return (
    <div className="w3-container w3-padding-64">

      <div className="w3-center w3-margin-bottom w3-padding-32">
        <h2>{t('support.titre')}</h2>
        <p className="login-subtitle">{t('support.sousTitre')}</p>
      </div>

      <div className="card-dark w3-padding-32 support-card">
        <div className="w3-container">

          <div className="support-item">
            <h4 className="support-question">{t('support.q1')}</h4>
            <p className="support-answer">{t('support.a1')}</p>
          </div>

          <div className="support-item">
            <h4 className="support-question">{t('support.q2')}</h4>
            <p className="support-answer"></p>
          </div>

          <div className="support-item">
            <h4 className="support-question">{t('support.q3')}</h4>
            <p className="support-answer"></p>
          </div>

          <div className="support-item">
            <h4 className="support-question">{t('support.q4')}</h4>
            <p className="support-answer">Youtube.com</p>
          </div>

        </div>
      </div>

      <div className="card-dark w3-padding-32 support-card support-contact w3-margin-top w3-center">
        <div className="w3-container">
          <h3>{t('support.contact')}</h3>
          <p className="support-answer">
            {t('support.autreQuestion')}
          </p>
          <p className="support-email">
            {t('support.email')} :{" "}
            <a href="mailto:support@ceri-justwatch.fr">support@ceri-justwatch.fr</a>
          </p>
          <p className="support-meta">
            Équipe JustWatch — Projet AMS-IL (CERI, Avignon Université)
          </p>
        </div>
      </div>

    </div>
  );
}
