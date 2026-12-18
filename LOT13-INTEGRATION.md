# LOT 13 — Notifications et alertes

Ce ZIP contient uniquement 6 nouveaux fichiers. Il ne remplace aucun fichier racine.

## Fichiers
- `src/features/notifications/notification-service.js`
- `src/features/notifications/useNotifications.js`
- `src/features/notifications/NotificationBell.jsx`
- `src/features/notifications/NotificationCenter.jsx`
- `src/features/notifications/notifications.css`
- `supabase/migrations/202612180002_lot13_notifications.sql`

## Prérequis
Le projet doit déjà exporter le client Supabase sous le nom `supabase` depuis `src/lib/supabase`
et utiliser `lucide-react`. Si ton chemin d'import est différent, adapte l'import dans
`notification-service.js`.

## Étape 1 — Base de données
Dans Supabase > SQL Editor, vérifie le schéma puis exécute
`202612180002_lot13_notifications.sql`. La migration crée `user_notifications` et active RLS.
Elle suppose que l'identifiant utilisateur est `auth.users.id` de type UUID.

## Étape 2 — Cloche dans l'en-tête
Ajoute l'import dans ton composant de navigation (adapte le chemin relatif) :
```jsx
import NotificationBell from "./features/notifications/NotificationBell";
```
Puis place `<NotificationBell />` dans la zone des icônes/actions de l'en-tête.
Tu peux fournir `onOpenNotification={(item) => { ... }}` pour ouvrir la commande ou l'objet lié.

## Étape 3 — Page des notifications
Ajoute l'import :
```jsx
import NotificationCenter from "./features/notifications/NotificationCenter";
```
Puis ajoute `<NotificationCenter />` à une route protégée `/notifications` dans le routeur existant.
Ne remplace pas le routeur et ne réécris pas App.jsx.

## Étape 4 — Création sécurisée
Les notifications doivent être générées côté serveur (Edge Function Supabase ou backend fiable)
après confirmation d'un événement : nouvelle commande, changement de statut, vente, retrait traité.
Ne donne jamais au navigateur une clé `service_role`. Aucune policy INSERT utilisateur n'est créée
dans cette migration, afin d'empêcher la fabrication de notifications par un compte client.

Exemple de charge utile côté serveur :
```js
{
  userId: "UUID_DESTINATAIRE",
  title: "Commande mise à jour",
  message: "Le statut de votre commande a changé.",
  type: "success",
  entityType: "order",
  entityId: "UUID_COMMANDE"
}
```

## Étape 5 — Tests
1. Tester avec un compte connecté et créer une notification depuis le backend.
2. Vérifier le compteur de la cloche.
3. Marquer une notification comme lue puis recharger.
4. Tester avec un second compte : il ne doit jamais voir les notifications du premier.
5. Vérifier les erreurs et policies RLS dans Supabase.

Le branchement automatique aux tables commandes, ventes et retraits reste à faire selon les
noms exacts de tables et les événements métier de ton projet.
