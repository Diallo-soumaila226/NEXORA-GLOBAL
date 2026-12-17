import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div><strong>NEXORA GLOBAL</strong><p>Le commerce, sans frontières.</p></div>
      <div className="footer-links"><Link to="/catalogue">Catalogue</Link><Link to="/vendeur">Vendeurs</Link><Link to="/connexion">Connexion</Link></div>
      <small>© {new Date().getFullYear()} NEXORA GLOBAL. Tous droits réservés.</small>
    </footer>
  );
}
