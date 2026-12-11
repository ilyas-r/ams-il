import { useCallback, useEffect, useState } from 'react';
import {
  listerMembres,
  expulserMembre,
  bannirMembre,
  debannirMembre,
} from '../services/salons';
import { socket } from '../services/socket';

// Panneau de modération réservé au créateur du salon.
// Affiche les membres connectés et permet de les expulser ou de les bannir.
export default function PanneauMembres({ code, actifSocket = false }) {
  const [membres, setMembres] = useState([]);
  const [bannis, setBannis] = useState([]);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);
  const [actionEnCours, setActionEnCours] = useState(null);

  const charger = useCallback(async () => {
    try {
      const data = await listerMembres(code);
      setMembres(data.membres || []);
      setBannis(data.bannis || []);
      setErreur('');
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }, [code]);

  useEffect(() => {
    let annule = false;

    async function chargerInitial() {
      try {
        const data = await listerMembres(code);
        if (annule) return;
        setMembres(data.membres || []);
        setBannis(data.bannis || []);
        setErreur('');
      } catch (err) {
        if (!annule) setErreur(err.message);
      } finally {
        if (!annule) setChargement(false);
      }
    }

    chargerInitial();

    return () => {
      annule = true;
    };
  }, [code]);

  // Mise à jour du statut « en ligne » dès qu'un membre entre ou sort.
  useEffect(() => {
    if (!actifSocket) return undefined;

    function onPresence(data) {
      if (!data || data.roomId !== code) return;

      const enLigne = new Set(data.enLigne || []);

      setMembres((precedents) =>
        precedents.map((membre) => ({
          ...membre,
          en_ligne: enLigne.has(membre.session_id),
        }))
      );
    }

    socket.on('salon:presence', onPresence);

    return () => {
      socket.off('salon:presence', onPresence);
    };
  }, [code, actifSocket]);

  async function moderer(membre, action) {
    const libelle = action === 'bannir' ? 'Bannir' : 'Expulser';

    if (!window.confirm(`${libelle} ${membre.pseudo} du salon ?`)) {
      return;
    }

    setActionEnCours(membre.id_membre);
    setErreur('');

    try {
      if (action === 'bannir') {
        await bannirMembre(code, membre.id_membre);
      } else {
        await expulserMembre(code, membre.id_membre);
      }

      await charger();
    } catch (err) {
      setErreur(err.message);
    } finally {
      setActionEnCours(null);
    }
  }

  async function leverBannissement(bannissement) {
    if (!window.confirm(`Autoriser ${bannissement.pseudo} à revenir ?`)) return;

    setActionEnCours(`b-${bannissement.id_bannissement}`);
    setErreur('');

    try {
      await debannirMembre(code, bannissement.id_bannissement);
      await charger();
    } catch (err) {
      setErreur(err.message);
    } finally {
      setActionEnCours(null);
    }
  }

  if (chargement) {
    return <p className="salon-vide">Chargement des membres…</p>;
  }

  return (
    <div className="moderation">
      {erreur && <p className="salon-erreur">{erreur}</p>}

      <h3 className="moderation-titre">
        Membres <span className="moderation-compte">{membres.length}</span>
      </h3>

      {membres.length === 0 ? (
        <p className="salon-vide">Personne n'a encore rejoint ce salon.</p>
      ) : (
        <ul className="moderation-liste">
          {membres.map((membre) => (
            <li key={membre.id_membre} className="moderation-item">
              <div className="moderation-identite">
                <span
                  className={`moderation-point ${
                    membre.en_ligne ? 'moderation-point-on' : ''
                  }`}
                  title={membre.en_ligne ? 'En ligne' : 'Hors ligne'}
                />
                <b>{membre.pseudo}</b>
                {membre.est_createur && (
                  <span className="moderation-tag">créateur</span>
                )}
                {membre.id_compte === null && (
                  <span className="moderation-tag">invité</span>
                )}
              </div>

              {!membre.est_createur && (
                <div className="moderation-actions">
                  <button
                    type="button"
                    className="w3-button w3-round w3-small moderation-btn"
                    onClick={() => moderer(membre, 'expulser')}
                    disabled={actionEnCours === membre.id_membre}
                  >
                    Expulser
                  </button>
                  <button
                    type="button"
                    className="w3-button w3-round w3-small moderation-btn-danger"
                    onClick={() => moderer(membre, 'bannir')}
                    disabled={actionEnCours === membre.id_membre}
                  >
                    Bannir
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {bannis.length > 0 && (
        <>
          <h3 className="moderation-titre moderation-titre-bannis">
            Bannis <span className="moderation-compte">{bannis.length}</span>
          </h3>

          <ul className="moderation-liste">
            {bannis.map((bannissement) => (
              <li key={bannissement.id_bannissement} className="moderation-item">
                <div className="moderation-identite">
                  <b>{bannissement.pseudo}</b>
                </div>

                <div className="moderation-actions">
                  <button
                    type="button"
                    className="w3-button w3-round w3-small moderation-btn"
                    onClick={() => leverBannissement(bannissement)}
                    disabled={actionEnCours === `b-${bannissement.id_bannissement}`}
                  >
                    Débannir
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
