import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { mesSalons } from '../services/salons';

function formaterDate(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function MesSalons() {
  const [salons, setSalons] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let annule = false;

    async function charger() {
      if (!localStorage.getItem('token')) {
        if (!annule) {
          setErreur('Connecte-toi pour voir tes salons.');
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
        <h2>MES SALONS</h2>
        <p className="card-subtitle">
          Les salons que tu as créés.
        </p>
      </div>

      {chargement && <p className="salon-vide">Chargement…</p>}

      {!chargement && erreur && (
        <div className="card-dark w3-padding w3-round">
          <p className="salon-erreur">{erreur}</p>
          {!localStorage.getItem('token') && (
            <Link to="/login" className="w3-button w3-round btn-blaze">
              Se connecter
            </Link>
          )}
        </div>
      )}

      {!chargement && !erreur && salons.length === 0 && (
        <div className="card-dark w3-padding w3-round w3-center">
          <p className="salon-vide">Tu n'as encore créé aucun salon.</p>
          <Link to="/" className="w3-button w3-round btn-blaze">
            Créer mon premier salon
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
                  {salon.status === 1 ? 'Ouvert' : 'Fermé'}
                </span>
              </div>

              <p className="salon-card-meta">
                Code : <b className="salon-code-petit">{salon.code}</b>
              </p>
              <p className="salon-card-meta">
                Créé le {formaterDate(salon.created_at)}
              </p>

              <Link
                to={`/salon/${salon.code}`}
                className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
              >
                Voir le salon
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
