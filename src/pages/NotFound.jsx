import { Link } from "react-router-dom";
export default function NotFound() { return <section className="form-wrap"><div className="form-card"><h1>Page introuvable</h1><p>Cette adresse ne correspond à aucune page.</p><Link className="button button-green" to="/">Retour à l'accueil</Link></div></section>; }
