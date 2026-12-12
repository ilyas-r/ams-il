import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { creerSalon } from '../services/salons';
import { obtenirSessionId } from '../services/session';
import RejoindreSalon from '../components/RejoindreSalon';
import { useLangue } from '../i18n/useLangue';

const OPTIONS_SLOTS = Array.from({ length: 9 }, (_, index) => index + 2);

export default function Home() {
  const { t } = useLangue();
  const [connecte, setConnecte] = useState(!!localStorage.getItem('token'));
  const [nom, setNom] = useState('');
  const [slots, setSlots] = useState(4);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [salonCree, setSalonCree] = useState(null);
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    function verifierConnexion() {
      setConnecte(!!localStorage.getItem('token'));
    }

    verifierConnexion();
    window.addEventListener('connexion', verifierConnexion);

    return () => {
      window.removeEventListener('connexion', verifierConnexion);
    };
  }, []);

  const lienInvitation = salonCree
    ? `${window.location.origin}/salon/${salonCree.code}`
    : '';

  async function creer(e) {
    e.preventDefault();
    setErreur('');
    setSalonCree(null);
    setCopie(false);

    const nomNettoye = nom.trim();

    if (nomNettoye.length < 4 || nomNettoye.length > 32) {
      setErreur(t('home.erreurNom'));
      return;
    }

    if (!connecte) {
      setErreur(t('home.erreurConnexion'));
      return;
    }

    setChargement(true);

    try {
      const data = await creerSalon(nomNettoye, slots, obtenirSessionId());
      setSalonCree(data.salon);
      setNom('');
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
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

  return (
    <div className="w3-container w3-padding-64">

      <div className="w3-center w3-margin-bottom w3-padding-32">
        <img
          src="/logo.png"
          alt="JustWatch Logo"
          className="home-logo"
        />
        <p className="w3-large home-subtitle">
          {t('home.sousTitre')}
        </p>
      </div>

      <div className="w3-container w3-padding-10 home-wrapper">

        <div className="w3-card w3-round-large home-wrapper">

          <div className="w3-row-padding home-grid">

            <div className="w3-half w3-padding-16 home-col">

              <div className="card-dark w3-padding-24 home-card-inner">

                <div className="w3-container">
                  <h2>{t('home.creerTitre')}</h2>
                  <p className="card-subtitle">{t('home.invitez')}</p>

                  <form onSubmit={creer} className="w3-margin-top">
                    <label htmlFor="nom-salon">{t('home.nomSalon')}</label>
                    <input
                      id="nom-salon"
                      className="w3-input w3-margin-bottom"
                      type="text"
                      placeholder={t('home.placeholderNom')}
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      maxLength={32}
                    />

                    <label htmlFor="slots-salon">{t('home.nombrePlaces')}</label>
                    <select
                      id="slots-salon"
                      className="w3-select w3-margin-bottom"
                      value={slots}
                      onChange={(e) => setSlots(Number(e.target.value))}
                    >
                      {OPTIONS_SLOTS.map((nombre) => (
                        <option key={nombre} value={nombre}>
                          {nombre}
                        </option>
                      ))}
                    </select>

                    {!connecte && (
                      <p className="salon-info">
                        <Link to="/login">{t('home.seConnecter')}</Link> {t('home.pourCreerSalon')}
                      </p>
                    )}

                    {erreur && (
                      <p className="salon-erreur">{erreur}</p>
                    )}

                    <button
                      type="submit"
                      className="w3-button w3-round w3-block btn-blaze"
                      disabled={chargement}
                    >
                      {chargement ? t('home.creation') : t('home.creerSalon')}
                    </button>
                  </form>

                  {salonCree && (
                    <div className="salon-succes w3-padding w3-round w3-margin-top">
                      <p className="salon-succes-titre">
                        {t('home.salonPrefix')}<b>{salonCree.nom}</b>{t('home.salonSuffix')}
                      </p>

                      <p className="salon-code-label">{t('home.codeInvitation')}</p>
                      <p className="salon-code">{salonCree.code}</p>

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
                          {copie ? t('common.copie') : t('home.copier')}
                        </button>
                      </div>

                      <Link
                        to={`/salon/${salonCree.code}`}
                        className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
                      >
                        {t('home.ouvrirSalon')}
                      </Link>
                    </div>
                  )}
                </div>

              </div>

            </div>

            <div className="w3-half w3-padding-16 home-col">

              <div className="card-dark w3-padding-24 home-card-inner">

                <div className="w3-container">
                  <h2>{t('home.rejoindreTitre')}</h2>
                  <p className="card-subtitle">{t('home.rejoindreSousTitre')}</p>

                  <RejoindreSalon />
                </div>

              </div>

            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
