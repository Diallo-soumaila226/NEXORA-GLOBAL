# NEXORA GLOBAL — archive unifiée

Cette archive regroupe le socle initial et les ajouts du lot suivant dans une seule arborescence.

## Important pour GitHub
- Il n'existe qu'un seul `src/main.jsx` et un seul `src/App.jsx` dans cette archive.
- Les versions de `App.jsx`, `main.jsx` et `style.css` de cette archive sont les versions unifiées à utiliser pour ce socle.
- Ne téléversez pas les deux anciennes archives séparément l'une après l'autre : cela créerait des remplacements/confusions inutiles.
- Si les fichiers du premier lot sont déjà dans GitHub, ajoutez les nouveaux dossiers (`src/components`, `src/pages`, `src/data`, `src/services`) puis remplacez uniquement les fichiers communs par ceux de cette archive après sauvegarde.

## Installation locale
1. Décompresser l'archive.
2. Exécuter `npm install`.
3. Exécuter `npm run dev`.
4. Vérifier la compilation avec `npm run build`.

## État fonctionnel
Cette archive est un socle frontend de démonstration. Les formulaires ne créent pas encore de comptes, les données catalogue sont fictives et aucune opération de paiement/retrait n'est activée. L'authentification, la base Supabase, les règles de sécurité serveur et les flux financiers doivent être construits et testés avant toute utilisation réelle.
