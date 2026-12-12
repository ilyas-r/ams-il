import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  changerStatutSalon,
  getSalon,
  supprimerSalon,
} from '../services/salons';
import RejoindreSalon from '../components/RejoindreSalon';
import PanneauMembres from '../components/PanneauMembres';
import { useLangue } from '../i18n/useLangue';

export default function Salon() {
  const { code } = useParams();
  const naviguer = useNavigate();
  const { t, locale } = useLangue();
  const [salon, setSalon] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [copie, setCopie] = useState(false);
  const [statutEnCours, setStatutEnCours] = useState(false);
  const [suppressionEnCours, setSuppressionEnCours] = useState(false);
  const [erreurStatut, setErreurStatut] = useState('');

  useEffect(() => {
    let annule = false;

    async function charger() {
      try {
        const data = await getSalon(code);
        if (!annule) setSalon(data.salon);
      } catch (err) {
        if (!annule) setErreur(err.message);
      } finally {
        if (!annule) setChargement(false);
      }
    }

    charger();

    return () => {
      annule = true;
    };
  }, [code]);

  const lienInvitation = `${window.location.origin}/salon/${code}`;

  async function changerStatut() {
    setErreurStatut('');
    setStatutEnCours(true);

    try {
      const nouveauStatut = salon.status === 1 ? 0 : 1;
      const data = await changerStatutSalon(salon.code, nouveauStatut);

      setSalon((precedent) => ({
        ...precedent,
        status: data.salon.status,
      }));
    } catch (err) {
      setErreurStatut(err.message);
    } finally {
      setStatutEnCours(false);
    }
  }

  async function copierLien() {
    try {
      await navigator.clipboard.writeText(lienInvitation);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      setErreur(t('home.erreurCopie'));
    }
  }

  async function supprimer() {
    if (!salon) return;

    if (!window.confirm(t('salon.confirmSupprimer', { nom: salon.nom }))) {
      return;
    }

    setErreurStatut('');
    setSuppressionEnCours(true);

    try {
      await supprimerSalon(salon.code);
      naviguer('/mes-salons');
    } catch (err) {
      setErreurStatut(err.message);
      setSuppressionEnCours(false);
    }
  }

  if (chargement) {
    return (
      <div className="w3-container w3-padding-64 salon-page">
        <p className="salon-vide">{t('common.chargement')}</p>
      </div>
    );
  }

  if (erreur || !salon) {
    return (
      <div className="w3-container w3-padding-64 salon-page">
        <div className="card-dark w3-padding w3-round w3-center">
          <h2>{t('salon.introuvable')}</h2>
          <p className="salon-erreur">{erreur || t('salon.inexistant')}</p>
          <Link to="/" className="w3-button w3-round btn-blaze">
            {t('common.retourAccueil')}
          </Link>
        </div>
      </div>
    );
  }

  const ouvert = salon.status === 1;

  return (
    <div className="w3-container w3-padding-32 salon-page">
      <div className="card-dark w3-padding-32 w3-round">
        <div className="salon-card-entete">
          <h2 className="salon-card-titre">{salon.nom}</h2>
          <span
            className={`salon-badge ${
              ouvert ? 'salon-badge-ouvert' : 'salon-badge-ferme'
            }`}
          >
            {ouvert ? t('mesSalons.ouvert') : t('mesSalons.ferme')}
          </span>
        </div>

        <p className="salon-card-meta">
          {t('salon.creePar', {
            pseudo: salon.createur_pseudo,
            date: new Date(salon.created_at).toLocaleString(locale, {
              dateStyle: 'medium',
              timeStyle: 'short',
            }),
          })}
        </p>

        <p className="salon-code-label">{t('home.codeInvitation')}</p>
        <p className="salon-code">{salon.code}</p>

        {salon.est_createur && (
          <div className="salon-statut-zone">
            <button
              type="button"
              className={`w3-button w3-round ${
                ouvert ? 'moderation-btn-danger' : 'btn-blaze'
              }`}
              onClick={changerStatut}
              disabled={statutEnCours}
            >
              {statutEnCours
                ? t('salon.modification')
                : ouvert
                  ? t('mesSalons.fermer')
                  : t('mesSalons.rouvrir')}
            </button>

            <p className="salon-statut-aide">
              {ouvert
                ? t('salon.statutFermeAide')
                : t('salon.statutOuvertAide')}
            </p>

            {erreurStatut && <p className="salon-erreur">{erreurStatut}</p>}

            <div className="salon-suppression-zone">
              <p className="salon-statut-aide">
                {t('salon.supprimerAide')}
              </p>
              <button
                type="button"
                className="w3-button w3-round moderation-btn-danger"
                onClick={supprimer}
                disabled={suppressionEnCours || statutEnCours}
              >
                {suppressionEnCours
                  ? t('salon.suppression')
                  : t('salon.supprimer')}
              </button>
            </div>
          </div>
        )}

        <div className="salon-lien-row">
          <input
            className="w3-input salon-lien-input"
            type="text"
            value={lienInvitation}
            readOnly
            onFocus={(e) => e.target.select()}
          />
          <button
            type="button"
            className="w3-button w3-round btn-blaze"
            onClick={copierLien}
          >
            {copie ? t('common.copie') : t('salon.copierLien')}
          </button>
        </div>

        {ouvert ? (
          <div className="salon-rejoindre">
            <h3>{t('salon.rejoindreTitre')}</h3>
            <RejoindreSalon codeInitial={salon.code} afficherCode={false} />
          </div>
        ) : (
          <p className="salon-erreur w3-margin-top">
            {t('salon.fermeTexte')}
          </p>
        )}

        {!!localStorage.getItem('token') && (
          <Link
            to="/mes-salons"
            className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
          >
            {t('salon.mesSalons')}
          </Link>
        )}
      </div>

      {!!localStorage.getItem('token') && (
        <div className="card-dark w3-padding-32 w3-round w3-margin-top">
          <PanneauMembres code={salon.code} />
        </div>
      )}
    </div>
  );
}
