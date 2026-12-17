# NEXORA GLOBAL — LOT 3 (nouveaux fichiers uniquement)

Ce ZIP ajoute des composants autonomes pour les boutiques, la gestion des produits et le panier.

## Fichiers ajoutés
- `src/features/shops/ShopDirectory.jsx` : liste et recherche des boutiques.
- `src/features/shops/ShopProfile.jsx` : profil d'une boutique et ses produits.
- `src/features/seller/SellerProductManager.jsx` : formulaire de gestion des produits du vendeur.
- `src/features/cart/CartPanel.jsx` : affichage du panier, quantités et total.
- `src/features/commerce/commerce-utils.js` : fonctions de calcul et de mise à jour du panier.
- `src/features/commerce/nexora-commerce.css` : styles propres à ces composants.

## Important : aucun fichier existant n'est inclus ou remplacé
Décompresse le ZIP à la racine du dépôt GitHub en conservant les dossiers `src/features/...`. Les fichiers existants restent intacts.

## Raccordement dans les pages existantes
Les composants sont exportés individuellement. Pour les utiliser, importe-les depuis la page concernée, par exemple :

```jsx
import ShopDirectory from "../features/shops/ShopDirectory";
import ShopProfile from "../features/shops/ShopProfile";
import SellerProductManager from "../features/seller/SellerProductManager";
import CartPanel from "../features/cart/CartPanel";
```

Adapte le chemin relatif selon l'emplacement de ta page. Passe les données et fonctions par les props indiquées dans les signatures des composants.

- `ShopDirectory`: `shops`, `onOpenShop`
- `ShopProfile`: `shop`, `products`, `onAddToCart`, `onBack`
- `SellerProductManager`: `products`, `onSave`, `onDelete`
- `CartPanel`: `items`, `onQuantityChange`, `onRemove`, `onContinue`

Les fonctions `onSave`, `onDelete`, `onAddToCart` et `onContinue` doivent être reliées à la logique de l'application.

## État technique
Ces composants fournissent l'interface et les interactions côté navigateur. Ils ne créent pas à eux seuls une base de données, une authentification, un paiement, une livraison suivie en temps réel ni une sauvegarde serveur. Les données doivent être reliées ultérieurement au backend NEXORA. Le bouton de commande ne déclenche aucun paiement.
