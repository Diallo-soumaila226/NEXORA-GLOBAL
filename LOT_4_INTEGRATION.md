# NEXORA GLOBAL — LOT 4 (fichiers nouveaux uniquement)

Ce lot ajoute 6 nouveaux fichiers dans `src/features/` et ce guide. Il ne contient aucun des fichiers racine ou pages déjà présents dans ton dépôt.

## Nouveaux fichiers
- `src/features/orders/OrderTimeline.jsx` — étapes visuelles d'une commande.
- `src/features/orders/OrderTracking.jsx` — recherche et suivi de commandes.
- `src/features/delivery/DeliveryManager.jsx` — mise à jour des états de livraison.
- `src/features/notifications/NotificationCenter.jsx` — centre de notifications.
- `src/features/finance/TransactionHistory.jsx` — historique des mouvements financiers.
- `src/features/operations/nexora-operations.css` — styles de ces composants.

## Installation
Décompresse le ZIP à la racine de ton dépôt GitHub. Garde l'arborescence `src/features/...`. Ne supprime ni ne remplace aucun fichier existant.

## Imports depuis une page existante
Adapte le chemin relatif selon l'emplacement de ta page :

```jsx
import OrderTracking from "../features/orders/OrderTracking";
import DeliveryManager from "../features/delivery/DeliveryManager";
import NotificationCenter from "../features/notifications/NotificationCenter";
import TransactionHistory from "../features/finance/TransactionHistory";
```

## Données et callbacks attendus
- `OrderTracking`: `orders` avec `id`, `reference`, `customer_name`, `status`, `created_at`, `updated_at`, `delivery_note`.
- `DeliveryManager`: `deliveries` et `onUpdate(deliveryMisAJour)`.
- `NotificationCenter`: `notifications`, `onMarkRead(id)`, `onMarkAllRead()`.
- `TransactionHistory`: `transactions` avec `id`, `created_at`, `reference`, `type`, `amount`, `status`.

Les callbacks doivent être reliés à ton backend pour enregistrer réellement les changements.

## Limites à connaître
Ce lot apporte des interfaces de suivi. Il ne crée pas de notifications serveur, de géolocalisation GPS, de preuve de livraison, de paiement, de retrait ni de transfert bancaire. L'historique financier doit être alimenté par des données fiables du backend. Ne considère pas une livraison ou une transaction comme confirmée sur la seule base d'une modification locale de l'écran.
