# NEXORA GLOBAL — LOT 20 : Promotions et coupons (version corrigée)

## Contenu
- `src/services/promotion-service.js` : accès public limité, opérations administrateur et validation de coupon.
- `src/components/CouponInput.jsx` : saisie et prévalidation du coupon.
- `src/components/PromotionBanner.jsx` : bannière publique alimentée par une RPC dédiée.
- `src/pages/PromotionDashboard.jsx` : tableau de suivi administrateur.
- `src/pages/PromotionAdminPanel.jsx` : création de promotions.
- `src/styles/promotions.css` : styles responsives.
- `supabase/migrations/202612180001_lot20_promotions.sql` : tables, RLS et fonctions SQL.

## Prérequis
- Application React + Vite.
- `src/lib/supabase.js` exporte un client `supabase` initialisé.
- La migration de rôles administrateur a déjà été appliquée et `public.has_role('admin')` existe.
- Supabase Auth et les variables d'environnement sont configurés.

## Installation
1. Sauvegarder le projet et la base de données.
2. Copier les dossiers `src/` et `supabase/` dans le projet, sans écraser les fichiers existants.
3. Vérifier que la migration de rôles est antérieure à celle du LOT 20.
4. Appliquer `supabase/migrations/202612180001_lot20_promotions.sql` sur une base de test.
5. Importer `./styles/promotions.css` dans `src/main.jsx`.
6. Ajouter `<PromotionBanner />` sur la vitrine.
7. Ajouter `<CouponInput orderAmount={total} onApplied={setCouponResult} />` dans le panier.
8. Ajouter `<PromotionAdminPanel />` et `<PromotionDashboard />` à une route réservée aux administrateurs.

Exemple :
```jsx
import PromotionBanner from "./components/PromotionBanner";
import CouponInput from "./components/CouponInput";
import PromotionDashboard from "./pages/PromotionDashboard";
import PromotionAdminPanel from "./pages/PromotionAdminPanel";
```

## Sécurité et limites à respecter
- Les opérations de création, modification, suppression et consultation complète sont réservées au rôle `admin` par RLS. Protéger aussi la route côté application.
- La bannière publique utilise `ng_list_active_promotions`, qui ne retourne que les promotions actives et actuellement valides, sans compteur d'utilisations.
- `ng_validate_coupon` est une prévalidation destinée à l'interface. Le montant transmis par le navigateur n'est pas une preuve fiable du montant de commande.
- **Le serveur doit recalculer le prix et la remise à partir des données de commande fiables avant d'accepter le paiement.**
- `ng_record_coupon_use` est réservé à `service_role`. Ne jamais placer la clé `service_role` dans React, Vite ou une variable `VITE_*`.
- L'enregistrement de l'utilisation doit être appelé depuis un backend de confiance, après confirmation de la commande, et idéalement dans la même transaction que celle-ci.
- Le schéma de la table des commandes n'est pas connu dans ce lot : le rattachement métier `order_id`, la propriété de la commande, le remboursement et l'annulation doivent être intégrés au backend réel avant production.
- Aucun paiement n'est déclenché par ce lot.

## Tests obligatoires avant production
1. Visiteur non connecté : voit une promotion active sur la bannière, mais ne peut pas lire la liste complète.
2. Visiteur non connecté : ne peut ni créer, ni modifier, ni supprimer une promotion.
3. Administrateur : peut créer et consulter une promotion.
4. Code expiré, désactivé, inconnu ou ayant atteint sa limite : refusé.
5. Commande sous le minimum : refusée.
6. Remise fixe supérieure au total : remise plafonnée au total.
7. Remise en pourcentage supérieure à 100 : rejetée par validation et contrainte SQL.
8. Deux tentatives concurrentes pour la dernière utilisation : une seule doit réussir.
9. Le backend recalcule le total et la remise sans faire confiance aux valeurs du navigateur.
10. La clé `service_role` reste uniquement côté serveur.

## Dépendances avec les autres lots
Ce lot ne remplace pas le système de commandes, le paiement, les rôles ou le module Finance Admin. L'intégration complète nécessite de connaître les noms et règles des tables de commandes et de paiement de NEXORA GLOBAL.
