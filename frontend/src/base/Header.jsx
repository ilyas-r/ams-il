import { Link } from 'react-router-dom';

export default function Header() {
  return (
    <header className="w3-bar w3-blue">
      <Link to="/" className="w3-bar-item w3-button w3-large">Header</Link>
    </header>
  );
}