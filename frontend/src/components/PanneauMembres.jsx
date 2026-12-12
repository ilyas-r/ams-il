import { useCallback, useEffect, useRef, useState } from 'react';
import {
  listerMembres,
  expulserMembre,
  bannirMembre,
  debannirMembre,
} from '../services/salons';
import { obtenirSessionId } from '../services/session';
import { socket } from '../services/socket';
import { useLangue } from '../i18n/useLangue';

// Liste des membres actuellement connectés à un salon.
// Les boutons Expulser / Bannir ne sont affichés qu'au créateur.
export default function PanneauMembres({ code, actifSocket = false }) {
  const { t } = useLangue();
  const [membres, setMembres] = useState([]);
  const [bannis, setBannis] = useState([]);
  const [peutModerer, setPeutModerer] = useState(false);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(true);
  const [actionEnCours, setActionEnCours] = useState(null);
  const numeroRequete = useRef(0);

  const charger = useCallback(async () => {
    // Plusieurs chargements peuvent se chevaucher (chargement initial et
    // mises à jour temps réel). On ignore la réponse d'une requête devenue
    // obsolète pour ne pas réafficher une liste périmée.
    const numero = numeroRequete.current + 1;
    numeroRequete.current = numero;

    try {
      const data = await listerMembres(code, obtenirSessionId());
      if (numero !== numeroRequete.current) return;

      setMembres(data.membres || []);
      setBannis(data.bannis || []);
      setPeutModerer(!!data.peut_moderer);
      setErreur('');
    } catch (err) {
      if (numero !== numeroRequete.current) return;
      setErreur(err.message);
    } finally {
      if (numero === numeroRequete.current) setChargement(false);
    }
  }, [code]);

  useEffect(() => {
    let annule = false;

    async function chargerInitial() {
      const numero = numeroRequete.current + 1;
      numeroRequete.current = numero;

      try {
        const data = await listerMembres(code, obtenirSessionId());
        if (annule || numero !== numeroRequete.current) return;

        setMembres(data.membres || []);
        setBannis(data.bannis || []);
        setPeutModerer(!!data.peut_moderer);
        setErreur('');
      } catch (err) {
        if (annule || numero !== numeroRequete.current) return;
        setErreur(err.message);
      } finally {
        if (!annule && numero === numeroRequete.current) {
          setChargement(false);
        }
      }
    }

    chargerInitial();

    return () => {
      annule = true;
    };
  }, [code]);

  // Mise à jour en temps réel (arrivées, départs, expulsions) dès qu'un membre entre ou sort.
  useEffect(() => {
    if (!actifSocket) return undefined;

    function onPresence(data) {
      if (!data || data.roomId !== code) return;
      charger();
    }

    socket.on('salon:presence', onPresence);

    return () => {
      socket.off('salon:presence', onPresence);
    };
  }, [code, actifSocket, charger]);

  async function moderer(membre, action) {
    const question =
      action === 'bannir'
        ? t('membres.confirmBannir', { pseudo: membre.pseudo })
        : t('membres.confirmExpulser', { pseudo: membre.pseudo });

    if (!window.confirm(question)) {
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
    if (!window.confirm(t('membres.confirmDebannir', { pseudo: bannissement.pseudo }))) return;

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
    return <p className="salon-vide">{t('membres.chargement')}</p>;
  }

  return (
    <div className="moderation">
      {erreur && <p className="salon-erreur">{erreur}</p>}

      <h3 className="moderation-titre">
        {t('membres.titre')} <span className="moderation-compte">{membres.length}</span>
      </h3>

      {peutModerer && (
        <p className="moderation-aide">
          {t('membres.aide')}
        </p>      )}

      {membres.length === 0 ? (
        <p className="salon-vide">{t('membres.vide')}</p>
      ) : (
        <ul className="moderation-liste">
          {membres.map((membre) => (
            <li key={membre.id_membre} className="moderation-item">
              <div className="moderation-identite">
                <span
                  className={`moderation-point ${
                    membre.en_ligne ? 'moderation-point-on' : ''
                  }`}
                  title={membre.en_ligne ? t('membres.enLigne') : t('membres.horsLigne')}
                />
                <b>{membre.pseudo}</b>
                {membre.est_createur && (
                  <span className="moderation-tag">{t('membres.createur')}</span>
                )}
                {membre.id_compte === null && (
                  <span className="moderation-tag">{t('membres.invite')}</span>
                )}
              </div>

              {peutModerer && !membre.est_createur && (
                <div className="moderation-actions">
                  <button
                    type="button"
                    className="w3-button w3-round w3-small moderation-btn"
                    onClick={() => moderer(membre, 'expulser')}
                    disabled={actionEnCours === membre.id_membre}
                    title={t('membres.expulserTitle')}
                  >
                    {t('membres.kick')}
                  </button>
                  <button
                    type="button"
                    className="w3-button w3-round w3-small moderation-btn-danger"
                    onClick={() => moderer(membre, 'bannir')}
                    disabled={actionEnCours === membre.id_membre}
                    title={t('membres.bannirTitle')}
                  >
                    {t('membres.ban')}
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {peutModerer && bannis.length > 0 && (
        <>
          <h3 className="moderation-titre moderation-titre-bannis">
            {t('membres.bannis')} <span className="moderation-compte">{bannis.length}</span>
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
                    {t('membres.debannir')}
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
