import { Link, NavLink } from "react-router-dom";
import { ShoppingBag, UserRound } from "lucide-react";

export default function Header() {
  return (
    <header className="site-header">
      <Link to="/" className="brand">NEXORA <span>GLOBAL</span></Link>
      <nav className="main-nav">
        <NavLink to="/">Accueil</NavLink>
        <NavLink to="/catalogue">Catalogue</NavLink>
        <NavLink to="/vendeur">Vendre</NavLink>
      </nav>
      <div className="header-actions">
        <Link className="icon-link" to="/catalogue" aria-label="Catalogue"><ShoppingBag size={19} /></Link>
        <Link className="account-link" to="/connexion"><UserRound size={17} /> Connexion</Link>
      </div>
    </header>
  );
}
