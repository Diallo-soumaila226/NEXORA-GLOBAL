# NEXORA GLOBAL — Intégration du LOT 7

Ce paquet est un ajout au projet React + Vite NEXORA GLOBAL transmis séparément.
Il ne remplace pas le projet de base et ne modifie pas `package.json`, `index.html`
ou `vite.config.js`.

## Contenu ajouté

- `supabase/migrations/202612190001_lot7_finance_admin.sql`
- `src/services/financeAdmin.js`
- `src/pages/AdminFinance.jsx`
- `src/styles/finance-admin.css`
- `README_LOT_7.md`

## Dépendances nécessaires

Le LOT 7 dépend des LOTS 5 et 6 déjà installés :
- LOT 5 : rôles administrateur et fonction `public.has_role('admin')`.
- LOT 6 : tables `ng_payment_intents`, `ng_seller_wallets`,
  `ng_wallet_transactions` et `ng_withdrawals`.
- Le projet doit exposer le client Supabase depuis `src/lib/supabase.js`
  sous la forme `export const supabase = ...`.

Le projet de démarrage transmis ne contient pas à lui seul ces dépendances.
Ne lancez donc pas la migration LOT 7 avant d'avoir appliqué les LOTS 5 et 6
et vérifié les tables/fonctions requises.

## Installation

1. Décompresser cette archive à part.
2. Copier les fichiers du dossier `src/` dans les dossiers `src/` correspondants
   du dépôt, sans écraser les fichiers existants.
3. Copier la migration SQL dans `supabase/migrations/`.
4. Vérifier l'ordre des migrations : LOT 5, LOT 6, puis LOT 7.
5. Appliquer les migrations sur un projet Supabase de développement après revue.
6. Dans le routeur React existant, ajouter :

```jsx
import AdminFinance from "./pages/AdminFinance";
import ProtectedRoute from "./components/ProtectedRoute";

<Route
  path="/admin/finance"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminFinance />
    </ProtectedRoute>
  }
/>
```

Adaptez uniquement les chemins d'import si votre routeur est placé dans un autre
dossier. Le composant `ProtectedRoute` doit provenir du LOT 5.

7. Importer `./styles/finance-admin.css` dans `src/main.jsx` ou dans la feuille
   de styles globale.
8. Exécuter `npm install`, puis `npm run build` pour vérifier le projet.

## Règles financières présentes

- Commission par défaut : 30 % plateforme / 70 % vendeur pour les nouvelles
  intentions de paiement après migration.
- Les anciennes intentions gardent leur taux historique.
- Les retraits sont traités manuellement par un administrateur.
- Le statut « payé » exige une référence opérateur après le transfert réel.
- Un rejet ou un échec restitue le montant réservé au vendeur dans la transaction
  SQL correspondante.

## Attention — argent réel

Ce module ne déclenche aucun paiement ni transfert automatique.
Il fournit l'écran d'administration et les transitions sécurisées côté base.
Les intégrations marchandes Mobile Money, les webhooks signés, les tests
anti-doublons et l'audit des politiques RLS restent nécessaires avant production.
Ne saisissez « payé » qu'après vérification effective du transfert.
