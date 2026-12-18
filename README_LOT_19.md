# NEXORA GLOBAL — LOT 19 : Fidélité et récompenses

Paquet d'intégration pour le projet React + Vite et Supabase existant. Aucun fichier existant n'est remplacé.

## Fichiers inclus
- `src/services/loyalty-service.js` : consultation du solde, catalogue, attribution et échange via RPC.
- `src/components/LoyaltyDashboard.jsx` : tableau de bord et historique client.
- `src/components/LoyaltyPoints.jsx` : solde de points réutilisable.
- `src/components/RewardsCatalog.jsx` : catalogue et échange des récompenses.
- `src/components/LoyaltyAdminPanel.jsx` : gestion administrative des récompenses.
- `src/styles/loyalty.css` : styles responsives.
- `supabase/migrations/202612180001_lot19_loyalty.sql` : tables, index, RLS et fonctions transactionnelles.

## Pré-requis
- React et `@supabase/supabase-js`.
- Client Supabase exporté sous `supabase` depuis `src/lib/supabase.js`.
- Utilisateurs authentifiés pour l'espace fidélité.
- La migration suppose que le rôle admin fiable est stocké dans `app_metadata.role = 'admin'`. Adaptez cette condition si NEXORA GLOBAL utilise déjà une fonction de rôle. Ne jamais se fier à `user_metadata` modifiable par l'utilisateur.

## Installation
1. Sauvegardez le projet et créez une branche Git.
2. Copiez les dossiers `src/services`, `src/components` et `src/styles` sans écraser les fichiers existants.
3. Vérifiez le chemin d'import du client Supabase dans `loyalty-service.js`.
4. Vérifiez/ajustez le contrôle de rôle administrateur, puis appliquez la migration sur Supabase (d'abord en environnement de test).
5. Importez `src/styles/loyalty.css` dans le point d'entrée CSS ou JS.
6. Ajoutez les composants à vos routes/pages, par exemple `<LoyaltyDashboard userId={user.id} />`, `<RewardsCatalog userId={user.id} />` et `<LoyaltyAdminPanel />` derrière votre protection admin existante.

## Attribution des points après achat
`awardPurchasePoints` appelle une fonction RPC réservée à l'administrateur et exige un identifiant de commande unique. Ne l'appelez qu'après confirmation réelle du paiement par un webhook ou un traitement serveur de confiance. Ne déclenchez jamais l'attribution depuis le seul navigateur du client. Si votre webhook utilise la clé `service_role`, créez une variante serveur dédiée plutôt que d'exposer cette clé.

## Sécurité et tests avant production
- Tester avec deux comptes clients : chacun ne doit voir que son solde et son historique.
- Tester une récompense avec stock nul et deux échanges concurrents.
- Vérifier le rôle admin et la migration avec les politiques RLS réelles du projet.
- Les points ne sont pas attribués automatiquement par le navigateur : le backend doit confirmer le paiement et appeler le mécanisme de crédit de confiance.
- L'échange de récompense débite les points et décrémente le stock dans une transaction SQL atomique.
- L'interface admin ne gère ici que le catalogue; les ajustements manuels de points nécessitent un flux serveur audité.
