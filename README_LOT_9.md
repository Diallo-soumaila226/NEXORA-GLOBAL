# NEXORA GLOBAL — LOT 9 : avis et évaluations

## Contenu
- `supabase/migrations/202612170004_lot9_reviews.sql`
- `src/services/review-service.js`
- `src/features/reviews/ReviewForm.jsx`
- `src/features/reviews/ReviewList.jsx`
- `src/features/reviews/ReviewCard.jsx`
- `src/features/reviews/RatingStars.jsx`
- `src/features/reviews/SellerReviews.jsx`
- `src/features/reviews/ProductReviews.jsx`
- `src/features/reviews/AdminReviews.jsx`
- `src/styles/reviews.css`

## Dépendances
- LOT 5 : fonction `public.has_role('admin')`.
- LOT 6 : `public.ng_payment_intents` et RPC `ng_apply_payment_event`.
- Client Supabase exporté par `src/lib/supabase.js` sous le nom `supabase`.

Le SQL LOT 6 communiqué ne contient pas de table de commandes ni de lien `product_id`. Pour éviter d'inventer le schéma, le LOT 9 valide l'achat à partir d'une intention de paiement appartenant au client et dont le statut est `paid`. Le `product_id` est transmis par l'écran produit et conservé comme identifiant texte. Avant la mise en production, il faudra le relier à la vraie ligne de commande et au catalogue.

## Installation
1. Vérifier que les LOTS 5, 6 et 7 sont appliqués dans l'ordre.
2. Copier les fichiers sans écraser les fichiers existants.
3. Appliquer `202612170004_lot9_reviews.sql` sur un environnement Supabase de développement après revue.
4. Importer `src/styles/reviews.css` dans `src/main.jsx`.
5. Ajouter les composants aux pages existantes, par exemple :
   - `<ProductReviews productId={product.id} />`
   - `<SellerReviews sellerId={seller.id} />`
   - `<ReviewForm paymentIntentId={payment.id} targetType="product" productId={product.id} />`
   - `<ReviewForm paymentIntentId={payment.id} targetType="seller" />`
6. Protéger `/admin/reviews` avec le `ProtectedRoute` administrateur du LOT 5 et afficher `AdminReviews`.
7. Lancer `npm run build` et tester les règles RLS/RPC sur un projet de développement.

## Photos
Le schéma accepte jusqu'à cinq URL de photos. Ce lot n'installe pas de bucket Storage ni de téléversement : configurez un bucket privé/public avec politiques adaptées avant d'exposer cette fonction.

## Sécurité et limites connues
- L'avis est créé par RPC ; les écritures directes client sont bloquées.
- Un paiement `paid` du client connecté est requis.
- Un seul avis par cible et par paiement.
- Les avis sont publiés après modération.
- L'administrateur est vérifié côté base via `has_role('admin')`.
- Le SQL LOT 6 fourni contient une incohérence avec le SQL LOT 7 fourni précédemment : LOT 7 référence `kind/status` et `withdrawal_reversal`, alors que LOT 6 expose `type/direction` et `withdrawal_release`. Corriger cette incompatibilité dans une migration dédiée avant d'exécuter LOT 7 si elle n'a pas déjà été résolue.
- La migration LOT 9 suppose que la fonction `has_role` du LOT 5 est correctement installée.

## Vérification
- Acheteur A avec paiement `paid` : création d'un avis autorisée.
- Acheteur B ou paiement non payé : refus.
- Deuxième avis même cible/paiement : refus.
- Anonyme : lecture des seuls avis publiés.
- Admin : modération via RPC ; non-admin : refus.
