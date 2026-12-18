# LOT 14 — Centre d'assistance et réclamations

Ce lot ajoute un centre d'assistance client avec création de demandes, historique, conversation et panneau de traitement administratif.

## Fichiers
- `src/features/support/support-service.js`
- `src/features/support/SupportCenter.jsx`
- `src/features/support/SupportInbox.jsx`
- `src/features/support/SupportAdminPanel.jsx`
- `src/features/support/support.css`
- `supabase/migrations/202612180002_lot14_support.sql`

## Installation
1. Copier les nouveaux fichiers dans les chemins indiqués, sans remplacer les fichiers existants.
2. Vérifier que `src/lib/supabase` exporte bien `supabase`. Adapter uniquement le chemin d'import si votre structure diffère.
3. Exécuter la migration SQL dans Supabase après avoir vérifié que les extensions et types UUID usuels sont disponibles.
4. Dans l'espace client, intégrer `<SupportCenter />`.
5. Dans une page de détail de demande, intégrer `<SupportInbox ticketId={ticketId} />`.
6. Dans l'espace administrateur, intégrer `<SupportAdminPanel />` derrière le composant de protection de route et le contrôle de rôle existants.

## Sécurité à terminer avant mise en production
La migration autorise chaque client à lire ses propres tickets et messages seulement. Le panneau administrateur nécessite des policies RLS supplémentaires pour le rôle admin réel de NEXORA GLOBAL. Il est volontairement impossible de deviner le nom de votre table ou de votre fonction de rôles : ajoutez les policies SELECT/UPDATE/INSERT admin selon votre schéma actuel avant d'activer ce panneau. Ne désactivez pas RLS et ne mettez jamais la clé `service_role` dans le frontend.

## Notes
- Les demandes et messages sont limités en longueur.
- Les clients ne peuvent pas envoyer de nouveau message à un ticket fermé.
- Le panneau admin ne sera opérationnel qu'après ajout des policies administrateur.
