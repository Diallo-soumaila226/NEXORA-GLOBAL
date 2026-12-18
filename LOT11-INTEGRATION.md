# NEXORA GLOBAL — LOT 11 : Analyse et supervision

## Contenu
- `src/features/analytics/analytics-service.js` : lecture et agrégation des indicateurs.
- `src/features/analytics/AnalyticsDashboard.jsx` : tableau de bord partagé.
- `src/features/analytics/AdminAnalytics.jsx` : vue administrateur.
- `src/features/analytics/SellerAnalytics.jsx` : vue vendeur, alimentée uniquement par les données du vendeur connecté.
- `src/features/analytics/analytics.css` : styles du module.

## Dépendances
React et le client Supabase déjà présents dans le projet. Aucune dépendance npm supplémentaire.

## Intégration
Importer le composant dans la page d'administration :
`import AdminAnalytics from "./features/analytics/AdminAnalytics.jsx";`

Puis fournir le client Supabase :
`<AdminAnalytics supabase={supabase} canView={Boolean(profile?.is_admin)} />`

Pour la vue vendeur :
`<SellerAnalytics data={sellerOnlyAnalyticsData} />`

## IMPORTANT — adaptation au schéma existant
Les noms de tables par défaut sont `orders`, `products`, `profiles` et `transactions`.
Ils sont configurables avec la prop `tables`, par exemple :
`tables={{ orders: "nom_reel_commandes", sellers: "nom_reel_profils" }}`

Le module lit `created_at` pour filtrer les dates et tente d'identifier les montants avec
`total_amount`, `total`, `amount`, `price` ou `subtotal`. Les statuts reconnus sont indiqués
dans `analytics-service.js`. Il faut vérifier ces noms avec les migrations réelles de NEXORA
avant de considérer les chiffres comme définitifs.

## Sécurité
- `canView` doit être calculé à partir du profil authentifié chargé depuis Supabase, jamais du localStorage.
- Les politiques RLS Supabase restent obligatoires.
- La vue vendeur ne doit recevoir que les lignes appartenant au vendeur connecté.
- Ce lot ne modifie aucune table et n'ajoute aucune migration SQL.

## Installation
Extraire le ZIP à la racine du dépôt. Les fichiers sont tous dans le nouveau dossier
`src/features/analytics/` et un document d'intégration à la racine. Ne remplacez aucun fichier existant.
