import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="w3-container w3-padding-64">
      <div className="w3-card w3-padding" style={{ maxWidth: 400, margin: 'auto' }}>
        <h2>Page acceuil</h2>
        <p>Bienvenue sur Just Watch</p>
        <Link to="/login" className="w3-button w3-blue">
          Se connecter
        </Link>
      </div>
    </div>
  );
}