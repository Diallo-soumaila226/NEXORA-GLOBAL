# NEXORA GLOBAL — LOT 17 : Notifications et alertes

Ce lot ajoute les interfaces et le service de notifications. Il s'agit d'un paquet complémentaire : il ne remplace aucun fichier existant.

## Fichiers
- `src/services/notification-service.js`
- `src/components/NotificationBell.jsx`
- `src/components/NotificationDropdown.jsx`
- `src/pages/NotificationPage.jsx`
- `src/pages/NotificationSettings.jsx`
- `src/styles/notifications.css`
- `supabase/migrations/202612180017_lot17_notifications.sql`

## Dépendances
- React et React Router déjà présents dans le projet.
- `lucide-react` déjà présent.
- Client Supabase exporté sous la forme `export const supabase` depuis `src/lib/supabase.js`.
- Authentification Supabase configurée.

## Installation
1. Décompresser l'archive.
2. Copier les dossiers `src/` et `supabase/` dans le dépôt NEXORA GLOBAL en fusionnant les dossiers, sans supprimer les fichiers existants.
3. Appliquer la migration SQL dans Supabase après sauvegarde et revue.
4. Importer le CSS dans `src/main.jsx` : `import "./styles/notifications.css";`
5. Dans le composant de navigation/header, ajouter `import NotificationBell from "./components/NotificationBell";` puis placer `<NotificationBell />` à l'endroit souhaité.
6. Ajouter les routes dans le routeur existant :
   - `/notifications` → `NotificationPage`
   - `/parametres/notifications` → `NotificationSettings`
7. Vérifier les chemins d'import selon l'emplacement réel de `App.jsx`, puis lancer `npm run build`.

## Exemple de routes
```jsx
import NotificationPage from "./pages/NotificationPage";
import NotificationSettings from "./pages/NotificationSettings";

<Route path="/notifications" element={<NotificationPage />} />
<Route path="/parametres/notifications" element={<NotificationSettings />} />
```

## Créer une notification
Utiliser `createNotification` depuis `src/services/notification-service.js` uniquement dans un contexte serveur sécurisé ou une fonction Supabase Edge Function disposant des droits nécessaires. Ne jamais exposer la clé `service_role` dans le navigateur.

Exemple d'appel côté serveur :
```js
await createNotification({
  userId: recipientId,
  role: "seller",
  type: "sales",
  title: "Nouvelle commande",
  message: "Une nouvelle commande attend votre traitement.",
  link: "/commandes"
});
```

## Rôles et événements
Le service permet d'adresser une notification à un utilisateur précis. Le champ `target_role` sert de contexte (client, seller, admin) ; l'autorisation réelle repose sur `user_id` et les politiques RLS, pas sur une valeur de rôle envoyée par le navigateur.

Les événements commande, vente, paiement, retrait et validation de produit doivent être reliés aux opérations réelles dans les fonctions serveur correspondantes. Ce lot ne prétend pas déclencher automatiquement ces événements sans connaître les tables et fonctions métier exactes du projet.

## Sécurité et limites
- Un utilisateur ne lit et ne modifie que ses propres notifications.
- L'insertion est volontairement interdite depuis le navigateur par défaut ; utilisez une Edge Function ou un backend fiable.
- Pour les mises à jour instantanées, activez `ng_notifications` dans la publication Realtime Supabase.
- Les préférences sont stockées, mais leur filtrage doit être appliqué par le code serveur lors de l'envoi.
- Vérifier les politiques RLS et tester avec des comptes client, vendeur et administrateur avant production.
