import { Link } from 'react-router-dom';
import { useLangue } from '../i18n/useLangue';

export default function PlanDuSite() {
  const { t } = useLangue();

  // On vérifie si l'utilisateur est connecté pour indiquer les pages réservées aux membres.
  const estConnecte = Boolean(localStorage.getItem('token'));

  // Liste structurée de toutes les pages du site, regroupées par catégorie.
  const sections = [
    {
      titre: t('plan.secPrincipal'),
      liens: [
        { chemin: '/', nom: t('plan.accueil'), desc: t('plan.accueilDesc') },
        { chemin: '/support', nom: t('plan.support'), desc: t('plan.supportDesc') },
        { chemin: '/plan-du-site', nom: t('plan.plan'), desc: t('plan.planDesc') },
      ],
    },
    {
      titre: t('plan.secCompte'),
      liens: [
        { chemin: '/login', nom: t('plan.connexion'), desc: t('plan.connexionDesc') },
        { chemin: '/inscription', nom: t('plan.inscription'), desc: t('plan.inscriptionDesc') },
        {
          chemin: estConnecte ? '/modifier-profil' : '/login',
          nom: t('plan.profil'),
          desc: t('plan.profilDesc'),
        },
      ],
    },
    {
      titre: t('plan.secSalons'),
      liens: [
        {
          chemin: estConnecte ? '/mes-salons' : '/login',
          nom: t('plan.mesSalons'),
          desc: t('plan.mesSalonsDesc'),
        },
      ],
    },
  ];

  return (
    <div className="w3-container w3-padding-64">
      <div className="w3-center w3-margin-bottom w3-padding-32">
        <h2>{t('plan.titre')}</h2>
        <p className="login-subtitle">{t('plan.sousTitre')}</p>
      </div>

      <div className="card-dark w3-padding-32 support-card">
        <div className="w3-container">
          {sections.map((section) => (
            <div key={section.titre} className="support-item">
              <h3 className="support-question">{section.titre}</h3>
              <ul className="w3-ul" style={{ border: 'none' }}>
                {section.liens.map((lien) => (
                  <li key={lien.nom} style={{ borderBottom: 'none', paddingLeft: 0 }}>
                    {/* Link permet de naviguer sans recharger toute l'application React */}
                    <Link to={lien.chemin} className="nav-link" style={{ fontWeight: 'bold' }}>
                      {lien.nom}
                    </Link>
                    <p className="support-answer" style={{ margin: '4px 0 0' }}>
                      {lien.desc}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
