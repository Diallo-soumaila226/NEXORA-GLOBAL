import { Link } from "react-router-dom";
export default function Login() {
  return <section className="form-wrap"><form className="form-card" onSubmit={e => e.preventDefault()}><span className="eyebrow">HEUREUX DE VOUS REVOIR</span><h1>Connexion</h1><label>Adresse e-mail<input type="email" required placeholder="vous@exemple.com" /></label><label>Mot de passe<input type="password" required placeholder="Votre mot de passe" /></label><button className="button button-green" type="submit">Se connecter</button><p>Pas encore de compte ? <Link to="/inscription">Créer un compte</Link></p><small>Formulaire visuel : l'authentification sera activée lors de l'intégration Supabase.</small></form></section>;
}
