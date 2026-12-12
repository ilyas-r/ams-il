import { useEffect, useState } from 'react';
import { monHistorique } from '../services/historique';

function formaterDateHeure(iso) {
  return new Date(iso).toLocaleString('fr-FR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// Liste des vidéos regardées par l'utilisateur, de la plus récente
// à la plus ancienne. Affichée dans la page « Mon compte ».
export default function HistoriqueVideos() {
  const [entrees, setEntrees] = useState([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState('');

  useEffect(() => {
    let annule = false;

    async function charger() {
      if (!localStorage.getItem('token')) {
        if (!annule) setChargement(false);
        return;
      }

      try {
        const data = await monHistorique();
        if (!annule) setEntrees(data.historique || []);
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
    <section className="historique">
      <h3 className="historique-titre">Historique des vidéos</h3>
      <p className="historique-aide">
        Les vidéos regardées dans vos salons, de la plus récente à la plus
        ancienne.
      </p>

      {chargement && <p className="salon-vide">Chargement…</p>}

      {!chargement && erreur && <p className="salon-erreur">{erreur}</p>}

      {!chargement && !erreur && entrees.length === 0 && (
        <p className="salon-vide">
          Aucune vidéo regardée pour le moment.
        </p>
      )}

      {!chargement && !erreur && entrees.length > 0 && (
        <ul className="historique-liste">
          {entrees.map((entree) => (
            <li key={entree.id_historique} className="historique-item">
              <a
                className="historique-lien"
                href={entree.url}
                target="_blank"
                rel="noreferrer"
                title={entree.url}
              >
                {entree.titre || 'Vidéo YouTube'}
              </a>

              <span className="historique-date">
                {formaterDateHeure(entree.regarde_le)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
