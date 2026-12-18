# Flow complet du paiement — LOT 6

## Parcours nominal

1. **Client** : ouvre une commande et choisit Mobile Money ou carte bancaire.
2. **Frontend** : valide les champs de base, puis appelle l'Edge Function
   `create-payment` avec le JWT Supabase.
3. **Authentification** : l'Edge Function valide le JWT avec Supabase Auth.
4. **Contrôle de commande** : le serveur doit relire la commande canonique et
   vérifier l'acheteur, le vendeur, le prix et la devise. Le contrôle est un point
   d'intégration obligatoire à raccorder à la table de commandes du projet.
5. **Intention** : RPC `ng_create_payment_intent` crée une intention et fige la
   répartition 30 % plateforme / 70 % vendeur.
6. **Prestataire** : l'Edge Function appelle l'API marchand et enregistre la
   référence prestataire et l'URL de paiement.
7. **Client** : est redirigé vers le checkout hébergé du prestataire ou suit
   l'état de l'intention. Le navigateur ne peut jamais déclarer le paiement reçu.
8. **Webhook** : le prestataire appelle `payment-webhook`.
9. **Authenticité** : vérification HMAC SHA-256 du corps brut avec secret partagé.
10. **Anti-doublon** : `ng_payment_events.event_id` empêche le traitement répété.
11. **Contrôle financier** : le montant et la devise du webhook sont comparés à
    l'intention.
12. **Confirmation** : la RPC `ng_apply_payment_event` marque payé et crédite la
    part vendeur dans `pending_xof`, avec une écriture de journal unique.
13. **LOT 7** : l'administration financière consulte paiements, wallets et journal.
    Les règles de retrait et le transfert manuel restent dans le LOT 7.

## Répartition

Pour une vente de 10 000 FCFA :
- Commission plateforme 30 % : 3 000 FCFA.
- Part vendeur 70 % : 7 000 FCFA.

Le crédit vendeur est placé en solde en attente. Le passage en solde disponible
doit être réalisé selon la politique de livraison/validation de commande du projet,
à raccorder avant production.

## Contrat d'adaptateur générique

L'exemple appelle `POST {PAYMENT_PROVIDER_BASE_URL}/payments` avec :
`reference`, `amount`, `currency`, `channel`, `customer_phone`, `description`,
`callback_url`, `return_url`.

Réponse attendue :
`{ "reference": "...", "checkout_url": "https://..." }`.

Webhook attendu :
`{ "event_id": "...", "reference": "<UUID intention>", "status": "paid|failed|cancelled|pending", "amount": 10000, "currency": "XOF", "provider_reference": "..." }`.

En-tête attendu : `x-payment-signature: sha256=<hex HMAC SHA-256 du corps brut>`.

**Ce format est un contrat d'adaptation de démonstration, pas une API universelle.**
Remplacer les URL, champs, en-têtes et règles de signature par ceux du prestataire
réel (par exemple l'opérateur Mobile Money sélectionné). Tester en sandbox.
