export default function Video() {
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
                  
                  <div className="w3-margin-top">
                    <label>nom salon</label>
                    <input className="w3-input w3-margin-bottom" type="text" placeholder="Ex: Soirée Minecraft" />
                  </div>
                  
                  <button className="w3-button w3-round w3-block btn-blaze">
                    creer salon
                  </button>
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

                  <button className="w3-button w3-round w3-block btn-blaze w3-margin-bottom" action>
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