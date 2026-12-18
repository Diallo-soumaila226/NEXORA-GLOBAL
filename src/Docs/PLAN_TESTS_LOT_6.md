# Plan détaillé de tests — LOT 6 NEXORA GLOBAL

## Préparation

- Projet Supabase de développement distinct de la production.
- LOT 5 installé et `public.has_role('admin')` vérifié.
- Migration LOT 6 appliquée, puis vérifier les quatre tables utilisées par LOT 7.
- Edge Functions déployées avec secrets de sandbox.
- Prestataire en mode sandbox ; numéros et cartes de test officiels uniquement.
- Deux comptes : acheteur A, vendeur B ; un compte administrateur.
- Commandes de test à prix connu ; conserver les références et horodatages.

## Cas fonctionnels

| ID | Scénario | Résultat attendu |
|---|---|---|
| P01 | Création d'une intention valide | UUID, statut pending, référence unique |
| P02 | Montant nul/négatif/décimal | Rejet, aucune intention |
| P03 | Session absente ou JWT invalide | HTTP 401 |
| P04 | Téléphone Mobile Money invalide | Rejet de validation |
| P05 | Moyen non pris en charge | HTTP 400 |
| P06 | Prestataire non configuré | HTTP 503, aucun paiement externe |
| P07 | Prestataire refuse l'initiation | Échec contrôlé, pas de statut payé |
| P08 | Prestataire indisponible | Erreur contrôlée, trace exploitable |
| P09 | Retour navigateur sans webhook | Reste pending |
| P10 | Webhook signé paid avec bon montant XOF | Statut paid, crédit vendeur pending |
| P11 | Webhook failed | Statut failed, aucun crédit vendeur |
| P12 | Webhook cancelled | Statut cancelled, aucun crédit vendeur |
| P13 | Webhook avec signature absente/fausse | HTTP 401, aucun changement |
| P14 | Webhook avec montant ou devise incorrects | HTTP 409, aucun crédit |
| P15 | Même event_id envoyé deux fois | Deuxième traitement ignoré |
| P16 | Deux événements paid concurrents | Un seul crédit de journal |
| P17 | Acheteur lit son paiement | Autorisé |
| P18 | Autre acheteur lit le paiement | Refusé par RLS |
| P19 | Vendeur lit son wallet | Autorisé |
| P20 | Vendeur tente d'écrire directement le wallet | Refusé |
| P21 | Utilisateur non admin lit les wallets globaux | Refusé |
| P22 | Admin consulte les paiements et wallets | Autorisé selon LOT 7 |
| P23 | Commission 30/70 sur 10 000 XOF | 3 000 / 7 000 XOF |
| P24 | Deuxième paiement d'une même commande | Bloquer côté commande avant initiation ou définir règle de tentative |
| P25 | Paiement expiré | Statut expiré après ajout du job de rapprochement |

## Tests sécurité et robustesse

- Vérifier qu'aucune clé `service_role` ni clé prestataire n'apparaît dans le bundle Vite.
- Vérifier que les tables ne permettent pas d'INSERT/UPDATE direct depuis le client.
- Vérifier que seule l'Edge Function avec service role peut traiter les événements.
- Vérifier la signature HMAC sur le corps exact, y compris un corps altéré.
- Vérifier l'idempotence sur les événements et les écritures comptables.
- Vérifier qu'un webhook d'une autre transaction ne peut pas modifier l'intention.
- Vérifier qu'un utilisateur ne peut pas créer une intention en se faisant passer
  pour un autre acheteur.
- Vérifier le contrôle serveur du prix, du vendeur et de l'appartenance de la commande.
- Vérifier les logs : ne pas journaliser secrets, données carte ou données sensibles.
- Vérifier limitation de débit et alertes sur tentatives répétées avant production.

## Tests automatisés inclus

Lancer :
`node --test tests/payment-validation.test.mjs`

Ces tests couvrent validation des entrées et calcul 30/70. Ils ne remplacent pas
les tests d'intégration Supabase ni le bac à sable du prestataire.

## Critères de sortie / GO production

- Tous les cas P01 à P24 réussis ou documentés comme non applicables.
- Tests RLS exécutés avec acheteur, vendeur et administrateur.
- Adaptateur conforme à la documentation officielle du prestataire.
- Webhook signé, idempotent et vérifié en sandbox.
- Rapprochement des transactions et procédure de remboursement documentés.
- Table/commande canonique reliée : prix et vendeur contrôlés côté serveur.
- Revue sécurité SQL/Edge Functions terminée.
- Déploiement production autorisé seulement après validation métier et technique.

## État de cette livraison

Le paquet contient les tests unitaires de validation, les cas d'acceptation détaillés
et l'architecture Edge Function. Aucun test sur le compte Supabase réel ni aucun
paiement sandbox n'a été exécuté depuis cette archive.
