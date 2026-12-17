import { PackageCheck, MapPin, HeartHandshake } from "lucide-react";
export default function Customer() {
  return <section className="section page-section"><span className="eyebrow">VOTRE ESPACE</span><h1 className="page-title">Espace client</h1><div className="dashboard-grid"><article><PackageCheck /><h3>Mes commandes</h3><p>Consultez l'état de vos achats.</p></article><article><MapPin /><h3>Mes livraisons</h3><p>Retrouvez les informations de suivi.</p></article><article><HeartHandshake /><h3>Mes parrainages</h3><p>Retrouvez votre code et vos invitations.</p></article></div><div className="notice">Données de démonstration : votre espace personnel sera activé après connexion à Supabase.</div></section>;
}
