const QUESTIONS = [
  {
    question: "Comment créer un salon ?",
    reponse:
      "Connectez-vous à votre compte, puis allez sur la page Accueil ou Mes salons pour créer un nouveau salon. Une fois le nom choisi, un code et un lien d'invitation sont générés automatiquement.",
  },
  {
    question: "Comment inviter mes amis ?",
    reponse:
      "Cliquez sur « Copier le lien » depuis la page du salon ou directement sous le lecteur vidéo, puis envoyez-le à vos amis (ou partagez-le via Facebook, X ou Instagram). Ils peuvent aussi entrer le code du salon depuis la page d'accueil.",
  },
  {
    question: "Pourquoi me créer un compte ?",
    reponse:
      "Vous pouvez rejoindre un salon en tant qu'invité sans inscription. Créer un compte vous permet en plus de créer vos propres salons, de retrouver vos salons dans « Mes salons », de conserver votre pseudo et de modérer les participants.",
  },
  {
    question: "De quelles sources doivent provenir les vidéos ?",
    reponse:
      "JustWatch fonctionne uniquement avec les vidéos YouTube (liens youtube.com et youtu.be). Collez le lien dans la barre située au-dessus du lecteur puis cliquez sur « Charger ».",
  },
  {
    question: "Comment fonctionne la synchronisation et les raccourcis clavier ?",
    reponse:
      "La lecture, la pause et le changement de position sont synchronisés en temps réel pour tout le salon, avec un rattrapage automatique si un décalage de plus de 2 secondes apparaît. Vous pouvez utiliser les raccourcis clavier partagés : Espace (lecture / pause), Flèche gauche (-5 secondes) et Flèche droite (+5 secondes).",
  },
  {
    question: "Comment fonctionne le chat du salon ?",
    reponse:
      "Tous les membres du salon peuvent discuter en temps réel avec des messages de 500 caractères maximum. Un délai anti-spam de 3 secondes est appliqué entre deux envois. Les messages ne sont ni modifiables ni supprimables et l'historique du chat est vidé lorsque le salon n'a plus de participants.",
  },
  {
    question: "Quels sont les outils de modération du créateur ?",
    reponse:
      "Le créateur du salon peut fermer ou rouvrir l'accès au salon à de nouveaux membres, ainsi qu'expulser ou bannir un participant directement depuis la liste des membres.",
  },
  {
    question: "Comment sont protégées mes données personnelles ?",
    reponse:
      "JustWatch ne demande aucune adresse e-mail, aucun nom et aucun numéro de téléphone : seul votre pseudo est visible dans les salons. En contrepartie, un mot de passe oublié ne peut pas être récupéré par e-mail. Vous pouvez modifier ou supprimer définitivement votre compte depuis « Mon profil ». Les sessions expirent au bout de 12 heures et les comptes inactifs sont supprimés après 3 ans.",
  },
  {
    question: "La vidéo ne se lance pas automatiquement, que faire ?",
    reponse:
      "Certains navigateurs bloquent le lancement automatique des vidéos avec le son. Cliquez simplement sur le lecteur vidéo pour autoriser la lecture : elle se resynchronisera automatiquement avec le reste du salon.",
  },
];

export default function Support() {
  return (
    <div className="w3-container w3-padding-64">

      <div className="w3-center w3-margin-bottom w3-padding-32">
        <h2>SUPPORT</h2>
        <p className="login-subtitle">Les réponses aux questions les plus fréquentes.</p>
      </div>

      <div className="card-dark w3-padding-32 support-card">
        <div className="w3-container">
          {QUESTIONS.map((item) => (
            <div key={item.question} className="support-item">
              <h4 className="support-question">{item.question}</h4>
              <p className="support-answer">{item.reponse}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card-dark w3-padding-32 support-card support-contact w3-margin-top w3-center">
        <div className="w3-container">
          <h3>CONTACT</h3>
          <p className="support-answer">
            Vous n'avez pas trouvé la réponse à votre question ou vous rencontrez un bug ? Écrivez-nous.
          </p>
          <p className="support-email">
            Email :{" "}
            <a href="mailto:support@ceri-justwatch.fr">support@ceri-justwatch.fr</a>
          </p>
          <p className="support-meta">
            Équipe JustWatch — Projet AMS-IL (CERI, Avignon Université)
          </p>
        </div>
      </div>

    </div>
  );
}
