# NEXORA GLOBAL — LOT 8 : Notifications et alertes

Ce lot est un ajout ciblé au projet React + Vite existant. Il ne remplace pas
`src/App.jsx`, `src/main.jsx`, `package.json` ni la configuration du projet.

## Fichiers livrés (10)
- `supabase/migrations/202612190002_lot8_notifications.sql`
- `src/services/notification-service.js`
- `src/services/notification-realtime.js`
- `src/components/NotificationBell.jsx`
- `src/components/NotificationList.jsx`
- `src/pages/NotificationCenter.jsx`
- `src/pages/AdminNotifications.jsx`
- `src/pages/SellerNotifications.jsx`
- `src/pages/CustomerNotifications.jsx`
- `src/styles/notifications.css`

## Dépendances et ordre
- React, React Router, lucide-react et le client `supabase` exporté depuis
  `src/lib/supabase.js`.
- LOT 5 : fonction `public.has_role('admin')`.
- Appliquer après les LOTS 5, 6 et 7. La migration est nommée `202612190002`, immédiatement après le LOT 7
  (`202612190001`) afin de respecter l'ordre chronologique effectif de Supabase.

## Intégration
1. Copier les fichiers `src/` dans les dossiers correspondants sans écraser
   les fichiers existants.
2. Copier la migration dans `supabase/migrations/`.
3. Ajouter les routes dans le routeur existant (adapter le chemin du ProtectedRoute) :

```jsx
import NotificationCenter from "./pages/NotificationCenter";
import AdminNotifications from "./pages/AdminNotifications";
import ProtectedRoute from "./components/ProtectedRoute";

<Route path="/notifications" element={<NotificationCenter />} />
<Route
  path="/admin/notifications"
  element={<ProtectedRoute allowedRoles={["admin"]}><AdminNotifications /></ProtectedRoute>}
/>
```

4. Ajouter `<NotificationBell />` dans la barre de navigation après import depuis
   `./components/NotificationBell`.
5. Importer `./styles/notifications.css` dans `src/main.jsx` ou dans le style global.
6. Lancer `npm install`, puis `npm run build`.

## Sécurité et limites
- RLS : chaque utilisateur lit et modifie uniquement ses propres notifications.
- La lecture administrateur est autorisée via `public.has_role('admin')`.
- La création via RPC est réservée à un administrateur authentifié.
- Les notifications automatiques déclenchées par commandes, ventes, paiements,
  retraits et sécurité nécessitent des appels depuis des fonctions serveur fiables
  (Edge Functions/webhooks signés) ou des triggers adaptés au schéma réel.
- Le client navigateur ne doit jamais recevoir la clé `service_role`.
- Realtime actualise le compteur et les événements pour le compte connecté.
- SellerNotifications et CustomerNotifications sont des vues de présentation ;
  la séparation d'accès est faite par `recipient_id` et RLS, pas par le composant.
- Exécuter et tester d'abord sur un projet Supabase de développement.
