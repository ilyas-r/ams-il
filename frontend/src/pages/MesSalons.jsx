import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  changerStatutSalon,
  mesSalons,
  supprimerSalon,
} from '../services/salons';
import { useLangue } from '../i18n/useLangue';
import { traduire } from '../i18n/traductions';

function formaterDate(iso, locale) {
  return new Date(iso).toLocaleString(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function MesSalons() {
  const { t, locale } = useLangue();
  const [salons, setSalons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [statutEnCours, setStatutEnCours] = useState(null);
  const [suppressionEnCours, setSuppressionEnCours] = useState(null);

  async function basculerStatut(salon) {
    setErreur('');
    setStatutEnCours(salon.id_salon);

    try {
      const nouveauStatut = salon.status === 1 ? 0 : 1;
      const data = await changerStatutSalon(salon.code, nouveauStatut);

      setSalons((precedents) =>
        precedents.map((element) =>
          element.id_salon === salon.id_salon
            ? { ...element, status: data.salon.status }
            : element
        )
      );
    } catch (err) {
      setErreur(err.message);
    } finally {
      setStatutEnCours(null);
    }
  }

  async function supprimer(salon) {
    if (!window.confirm(t('mesSalons.confirmSupprimer', { nom: salon.nom }))) {
      return;
    }

    setErreur('');
    setSuppressionEnCours(salon.id_salon);

    try {
      await supprimerSalon(salon.code);
      setSalons((precedents) =>
        precedents.filter((element) => element.id_salon !== salon.id_salon)
      );
    } catch (err) {
      setErreur(err.message);
    } finally {
      setSuppressionEnCours(null);
    }
  }

  useEffect(() => {
    let annule = false;

    async function charger() {
      if (!localStorage.getItem('token')) {
        if (!annule) {
          setErreur(traduire('mesSalons.erreurConnexion'));
          setChargement(false);
        }
        return;
      }

      try {
        const data = await mesSalons();
        if (!annule) setSalons(data.salons || []);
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
  }, []);

  return (
    <div className="w3-container w3-padding-32 salon-page">
      <div className="w3-margin-bottom">
        <h2>{t('mesSalons.titre')}</h2>
        <p className="card-subtitle">
          {t('mesSalons.sousTitre')}
        </p>
      </div>

      {chargement && <p className="salon-vide">{t('common.chargement')}</p>}

      {!chargement && erreur && (
        <div className="card-dark w3-padding w3-round">
          <p className="salon-erreur">{erreur}</p>
          {!localStorage.getItem('token') && (
            <Link to="/login" className="w3-button w3-round btn-blaze">
              {t('mesSalons.seConnecter')}
            </Link>
          )}
        </div>
      )}

      {!chargement && !erreur && salons.length === 0 && (
        <div className="card-dark w3-padding w3-round w3-center">
          <p className="salon-vide">{t('mesSalons.vide')}</p>
          <Link to="/" className="w3-button w3-round btn-blaze">
            {t('mesSalons.creerPremier')}
          </Link>
        </div>
      )}

      {!chargement && !erreur && salons.length > 0 && (
        <div className="salon-grid">
          {salons.map((salon) => (
            <div key={salon.id_salon} className="card-dark w3-padding salon-card">
              <div className="salon-card-entete">
                <h3 className="salon-card-titre">{salon.nom}</h3>
                <span
                  className={`salon-badge ${
                    salon.status === 1 ? 'salon-badge-ouvert' : 'salon-badge-ferme'
                  }`}
                >
                  {salon.status === 1 ? t('mesSalons.ouvert') : t('mesSalons.ferme')}
                </span>
              </div>

              <p className="salon-card-meta">
                {t('mesSalons.code')} <b className="salon-code-petit">{salon.code}</b>
              </p>
              <p className="salon-card-meta">
                {t('mesSalons.creeLe', { date: formaterDate(salon.created_at, locale) })}
              </p>

              <Link
                to={`/salon/${salon.code}`}
                className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
              >
                {t('mesSalons.voir')}
              </Link>

              <button
                type="button"
                className={`w3-button w3-round w3-block w3-margin-top ${
                  salon.status === 1 ? 'moderation-btn-danger' : 'btn-blaze'
                }`}
                onClick={() => basculerStatut(salon)}
                disabled={statutEnCours === salon.id_salon}
              >
                {salon.status === 1 ? t('mesSalons.fermer') : t('mesSalons.rouvrir')}
              </button>

              <button
                type="button"
                className="w3-button w3-round w3-block w3-margin-top moderation-btn-danger"
                onClick={() => supprimer(salon)}
                disabled={
                  suppressionEnCours === salon.id_salon ||
                  statutEnCours === salon.id_salon
                }
              >
                {suppressionEnCours === salon.id_salon
                  ? t('mesSalons.suppression')
                  : t('mesSalons.supprimer')}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
