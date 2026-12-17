# NEXORA GLOBAL — LOT 5 : Sécurité et gestion des accès

## Contenu
- Migration Supabase pour les rôles `admin`, `manager` et `user`.
- Service d'authentification.
- Route React protégée.
- Page d'accès refusé.
- Page de sécurité du compte.
- Feuille de styles.

## Prérequis
- React
- `react-router-dom`
- `@supabase/supabase-js`
- Un client Supabase existant exporté depuis `src/lib/supabase.js` sous le nom `supabase`.

## Installation
1. Vérifier que le client Supabase existe. Adapter l'import dans `src/services/auth.js` si nécessaire.
2. Exécuter la migration `supabase/migrations/202612170001_lot5_security.sql` avec le mécanisme de migrations du projet.
3. Importer `src/styles/security.css` dans le point d'entrée React, par exemple `src/main.jsx`.
4. Ajouter les routes dans le routeur existant :

```jsx
<Route
  path="/account/security"
  element={
    <ProtectedRoute>
      <SecurityAccount />
    </ProtectedRoute>
  }
/>
<Route
  path="/admin"
  element={
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminPage />
    </ProtectedRoute>
  }
/>
```

Importer `ProtectedRoute` et `SecurityAccount` depuis leurs chemins respectifs. Conserver les routes déjà présentes.

## Attribution des rôles — sécurité importante
Aucune politique client ne permet à un utilisateur de s'attribuer un rôle. Les rôles doivent être créés ou modifiés depuis un environnement serveur de confiance avec la clé `service_role`, jamais depuis le navigateur.

Exemple d'opération serveur (à adapter à votre backend) :
- `upsert` dans `public.user_roles` avec `user_id` et `role`.
- Ne jamais inclure la clé `service_role` dans les variables exposées au frontend.

## Limites à connaître
La protection React améliore la navigation, mais ne constitue pas une barrière de sécurité suffisante à elle seule. Chaque table et opération sensible doit aussi être protégée par des politiques RLS Supabase adaptées. La fonction `public.has_role('admin')` peut être utilisée dans ces politiques.

## Vérifications avant mise en production
- Tester avec un compte sans rôle.
- Tester chaque rôle autorisé et non autorisé.
- Vérifier les politiques RLS de toutes les tables sensibles.
- Vérifier que la clé `service_role` n'est jamais livrée au frontend.
- Tester les redirections et la déconnexion.
