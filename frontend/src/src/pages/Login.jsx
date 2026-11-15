export default function Login() {
  return (
    <div className="w3-container w3-padding-64">
      <div className="w3-card w3-padding" style={{ maxWidth: 400, margin: 'auto' }}>
        <h2>Connexion</h2>
        <input className="w3-input w3-border w3-margin-bottom" type="email" placeholder="Email" />
        <input className="w3-input w3-border w3-margin-bottom" type="password" placeholder="Mot de passe" />
        <button className="w3-button w3-blue w3-block">Se connecter</button>
      </div>
    </div>
  );
}