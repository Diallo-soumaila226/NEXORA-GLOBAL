# LOT 12 — Avis et évaluations

Fichiers nouveaux :
- `src/features/reviews/review-service.js`
- `src/features/reviews/ReviewForm.jsx`
- `src/features/reviews/ReviewList.jsx`
- `src/features/reviews/ReviewModeration.jsx`
- `src/features/reviews/reviews.css`
- `supabase/migrations/202612180001_lot12_reviews.sql`

Intégration sans remplacer les fichiers racine :
- Dans la fiche produit : `ReviewForm` et `ReviewList`.
- Dans l'espace admin : `ReviewModeration` avec `canModerate` calculé depuis le profil authentifié.

Exemples :
`<ReviewForm supabase={supabase} productId={product.id} sellerId={product.seller_id} />`
`<ReviewList supabase={supabase} productId={product.id} />`
`<ReviewModeration supabase={supabase} canModerate={Boolean(profile?.is_admin)} />`

Avant exécution SQL :
1. Vérifier que `products.id` est bien de type UUID; sinon adapter `product_id`.
2. Vérifier le modèle de rôle administrateur et ajouter les politiques RLS SELECT/UPDATE admin.
3. Ajouter les politiques RLS de lecture des signalements pour les admins.
Les avis sont créés en `pending` et visibles publiquement uniquement après approbation.
