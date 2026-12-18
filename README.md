# NEXORA GLOBAL — LOT 10 : Livraison et logistique

## Contenu
- Migration Supabase PostgreSQL
- Composants React : checkout, suivi, statut, vendeur, administration, adresses
- Service Supabase côté client
- Helpers de workflow et styles CSS

## Prérequis
- React
- @supabase/supabase-js
- Un projet Supabase déjà configuré

## Installation
1. Copiez `src/features/delivery` dans le dossier `src/features/` de votre application.
2. Copiez la migration dans `supabase/migrations/`.
3. Vérifiez le schéma réel des commandes NEXORA avant d'ajouter une clé étrangère sur `deliveries.order_id`.
4. Exécutez la migration avec votre procédure habituelle Supabase.
5. Configurez le client au démarrage de l'application :

```js
import { configureDeliveryService } from "./features/delivery/delivery-service";
import { supabase } from "./lib/supabase";

configureDeliveryService(supabase);
```

6. Importez les styles dans votre point d'entrée :

```js
import "./features/delivery/delivery.css";
```

## Points d'intégration à vérifier
- La migration laisse volontairement `order_id` sans clé étrangère : le nom et le type de la table des commandes existante doivent être vérifiés.
- Les écritures sensibles de livraison ne sont pas ouvertes aux clients. Ajoutez des politiques RLS ou des Edge Functions après vérification des rôles et du modèle de permissions du projet.
- `listAllDeliveries()` ne donne pas de privilèges administrateur : la politique RLS et les claims `app_metadata` doivent être correctement configurés.
- Le tarif affiché dans le composant checkout est indicatif. Le serveur doit recalculer et valider les frais avant paiement.
- La preuve de livraison doit être stockée dans un bucket privé avec des règles d'accès adaptées.
- Testez les politiques RLS avec des comptes client, vendeur, livreur et administrateur avant mise en production.

## Important
Ce lot est une base d'intégration générique. Il n'a pas été testé contre le schéma existant de votre dépôt NEXORA GLOBAL, qui n'a pas été fourni dans cette conversation.
