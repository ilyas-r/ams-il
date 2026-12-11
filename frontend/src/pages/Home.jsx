import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { creerSalon } from '../services/salons';

export default function Home() {
  const [connecte, setConnecte] = useState(!!localStorage.getItem('token'));
  const [nom, setNom] = useState('');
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
      setErreur('Le nom du salon doit faire entre 4 et 32 caractères.');
      return;
    }

    if (!connecte) {
      setErreur('Connecte-toi pour créer un salon.');
      return;
    }

    setChargement(true);

    try {
      const data = await creerSalon(nomNettoye);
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
      setErreur('Impossible de copier automatiquement. Copie le lien à la main.');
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
          Regardez des vidéos YouTube simultanément avec vos amis.
        </p>
      </div>

      <div className="w3-container w3-padding-10 home-wrapper">

        <div className="w3-card w3-round-large home-wrapper">

          <div className="w3-row-padding home-grid">

            <div className="w3-half w3-padding-16 home-col">

              <div className="card-dark w3-padding-24 home-card-inner">

                <div className="w3-container">
                  <h2>CRÉER UN SALON</h2>
                  <p className="card-subtitle">invitez vos amis</p>

                  <form onSubmit={creer} className="w3-margin-top">
                    <label htmlFor="nom-salon">nom salon</label>
                    <input
                      id="nom-salon"
                      className="w3-input w3-margin-bottom"
                      type="text"
                      placeholder="Ex: Soirée Minecraft"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      maxLength={32}
                    />

                    {!connecte && (
                      <p className="salon-info">
                        <Link to="/login">Connecte-toi</Link> pour créer un salon.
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
                      {chargement ? 'Création…' : 'creer salon'}
                    </button>
                  </form>

                  {salonCree && (
                    <div className="salon-succes w3-padding w3-round w3-margin-top">
                      <p className="salon-succes-titre">
                        Salon <b>{salonCree.nom}</b> créé !
                      </p>

                      <p className="salon-code-label">Code d'invitation</p>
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
                          {copie ? 'Copié !' : 'Copier'}
                        </button>
                      </div>

                      <Link
                        to={`/salon/${salonCree.code}`}
                        className="w3-button w3-round w3-block salon-lien-voir w3-margin-top"
                      >
                        Ouvrir le salon
                      </Link>
                    </div>
                  )}
                </div>

              </div>

            </div>

            <div className="w3-half w3-padding-16 home-col">

              <div className="card-dark w3-padding-24 home-card-inner">

                <div className="w3-container">
                  <h2>REJOINDRE</h2>
                  <p className="card-subtitle">Vous avez un code d'invitation ?</p>

                  {/* #TODO le champs pseudo doit tre visible que si la personne */}
                  {/*n'est pas connecté */}
                  <div className="w3-margin-top w3-margin-bottom">
                    <label>Entrez un pseudo</label>
                    <input className="w3-input w3-margin-bottom" type="text" placeholder="Entrez votre pseudo" />
                  </div>

                  <div className="w3-margin-top w3-margin-bottom">
                    <label>Code du salon</label>
                    <input className="w3-input w3-margin-bottom" type="text" placeholder="Entrez le code ici..." />
                  </div>

                  <button className="w3-button w3-round w3-block btn-blaze w3-margin-bottom">
                    rejoindre
                  </button>
                </div>

              </div>

            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
