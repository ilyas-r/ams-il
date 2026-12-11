import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getSalon } from '../services/salons';
import RejoindreSalon from '../components/RejoindreSalon';
import PanneauMembres from '../components/PanneauMembres';

export default function Salon() {
  const { code } = useParams();
  const [salon, setSalon] = useState(null);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');
  const [copie, setCopie] = useState(false);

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

  async function copierLien() {
    try {
      await navigator.clipboard.writeText(lienInvitation);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      setErreur('Impossible de copier automatiquement. Copie le lien à la main.');
    }
  }

  if (chargement) {
    return (
      <div className="w3-container w3-padding-64 salon-page">
        <p className="salon-vide">Chargement…</p>
      </div>
    );
  }

  if (erreur || !salon) {
    return (
      <div className="w3-container w3-padding-64 salon-page">
        <div className="card-dark w3-padding w3-round w3-center">
          <h2>SALON INTROUVABLE</h2>
          <p className="salon-erreur">{erreur || "Ce salon n'existe pas."}</p>
          <Link to="/" className="w3-button w3-round btn-blaze">
            Retour à l'accueil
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
            {ouvert ? 'Ouvert' : 'Fermé'}
          </span>
        </div>

        <p className="salon-card-meta">
          Créé par <b>{salon.createur_pseudo}</b> le{' '}
          {new Date(salon.created_at).toLocaleString('fr-FR', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </p>

        <p className="salon-code-label">Code d'invitation</p>
        <p className="salon-code">{salon.code}</p>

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
            {copie ? 'Copié !' : 'Copier le lien'}
          </button>
        </div>

        {ouvert ? (
          <div className="salon-rejoindre">
            <h3>Rejoindre ce salon</h3>
            <RejoindreSalon codeInitial={salon.code} afficherCode={false} />
          </div>
        ) : (
          <p className="salon-erreur w3-margin-top">
            Ce salon est fermé et n'accepte plus de membres.
          </p>
        )}

        <Link
          to="/mes-salons"
          className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
        >
          Mes salons
        </Link>
      </div>

      {!!localStorage.getItem('token') && (
        <div className="card-dark w3-padding-32 w3-round w3-margin-top">
          <PanneauMembres code={salon.code} />
        </div>
      )}
    </div>
  );
}
