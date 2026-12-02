export default function Support() {
  return (
    <div className="w3-container w3-padding-64">

      <div className="w3-center w3-margin-bottom w3-padding-32">
        <h2>SUPPORT</h2>
        <p className="login-subtitle">Les réponses aux questions les plus fréquentes.</p>
      </div>

      <div className="card-dark w3-padding-32 support-card">
        <div className="w3-container">

          <div className="support-item">
            <h4 className="support-question">Comment créer un salon ?</h4>
            <p className="support-answer">Allez dans la page Watch et sélectionner "créer un salon"</p>
          </div>

          <div className="support-item">
            <h4 className="support-question">Comment inviter mes amis ?</h4>
            <p className="support-answer"></p>
          </div>

          <div className="support-item">
            <h4 className="support-question">Pourquoi me créer un compte</h4>
            <p className="support-answer"></p>
          </div>

          <div className="support-item">
            <h4 className="support-question">De quelles sources doivent provenir les vidéos ?</h4>
            <p className="support-answer">Youtube.com</p>
          </div>

        </div>
      </div>

      <div className="card-dark w3-padding-32 support-card support-contact w3-margin-top w3-center">
        <div className="w3-container">
          <h3>CONTACT</h3>
          <p className="support-answer">Une autre question ? Écrivez-nous.</p>
          <p>Email : support@ceri-justwatch.fr</p>
        </div>
      </div>

    </div>
  );
}
