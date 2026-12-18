# NEXORA GLOBAL — LOT 18 : Messagerie interne

Archive d'intégration à ajouter au projet React + Vite existant. Elle ne remplace aucun fichier de base.

## Contenu
- `src/services/messaging-service.js` : conversations, messages, lecture et signalements Supabase.
- `src/components/ConversationList.jsx` : liste des conversations et compteur non lus.
- `src/components/ChatWindow.jsx` : historique, signalement et discussion.
- `src/components/MessageComposer.jsx` : saisie et envoi avec validation.
- `src/components/MessageAdminPanel.jsx` : traitement administratif des signalements.
- `src/styles/messaging.css` : styles responsive.
- `supabase/migrations/202612180001_lot18_messaging.sql` : tables et politiques RLS.

## Pré-requis
- React et `@supabase/supabase-js`.
- Client Supabase exporté par `src/lib/supabase.js` sous le nom `supabase`.
- Utilisateurs authentifiés.
- Pour l'administration, la migration utilise par défaut `app_metadata.role = 'admin'`. Si le projet NEXORA utilise `public.has_role('admin')` ou une autre convention, remplacez les deux conditions admin dans la migration par la fonction de rôle déjà validée. Ne donnez jamais le rôle admin depuis les métadonnées modifiables par le client.

## Intégration
1. Faites une sauvegarde/branche Git avant toute modification.
2. Copiez les dossiers `src/components`, `src/services` et `src/styles` sans écraser les fichiers existants.
3. Vérifiez le chemin d'import Supabase dans `messaging-service.js`.
4. Appliquez la migration sur un environnement Supabase de test après vérification des rôles et politiques RLS.
5. Dans votre routeur, ajoutez une page messagerie qui importe `ConversationList` et `ChatWindow`; importez aussi `MessageAdminPanel` derrière votre `ProtectedRoute` admin.
6. Importez `src/styles/messaging.css` dans le point d'entrée de l'application.
7. Avant la mise en production, testez avec deux comptes distincts que chacun ne voit que ses conversations.

## Exemple d'assemblage
`listConversations()` charge les conversations. Passez l'identifiant sélectionné à `ChatWindow`, fournissez `currentUserId`, puis reliez `onSend` à `sendMessage` et `onRead` à `markConversationRead`. Après envoi, rechargez la liste et la conversation.

## Limites à traiter avant production
- La migration admin doit être alignée sur le système de rôles réel de NEXORA GLOBAL.
- La création d'une conversation avec plusieurs participants doit être déclenchée depuis un flux contrôlé côté serveur ou validé côté application; ne laissez pas un utilisateur ajouter arbitrairement des membres à une conversation existante.
- Les notifications temps réel, pièces jointes, blocage utilisateur et conservation/modération avancée ne sont pas inclus.
- Ce lot ne modifie pas automatiquement le routeur existant, afin de ne pas écraser votre configuration.
