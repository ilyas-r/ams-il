export default function Video() {
  return (
    <div className="w3-row-padding w3-margin">
      
      {/* --- COLONNE VIDÉO --- */}
      <div className="w3-twothird w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <div className="w3- w3-round-medium w3-padding-16 w3-center" >
            <h4>VIDEO</h4>
          </div>
          <div className="jw-video w3-margin w3-card w3-round-medium w3-padding-64 w3-center">
            <h4>Affichage video</h4>
          </div>
        </div>
      </div>

      <div className="w3-third w3-padding-16 home-col">
        <div className="card-dark w3-padding home-card-inner">
          <div className="w3-margin w3-round-large w3-center">
            <h4>CHAT</h4>
          </div>
          
          <div className="jw-chatbox">
            <p className="jw-chatbox-text w3-card w3-round w3-padding w3-margin-bottom" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <b>Ilyes :</b> la video est trop mais nanananananannanannananannananananananan
            </p>
            
            <p className="jw-chatbox-text w3-card w3-round w3-padding w3-margin-bottom" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
              <b>Ilyes :</b> la video est trop mais nanananananananananan
            </p>
          </div>
          
        </div>  
      </div>
      
    </div>
  );
}