# NEXORA GLOBAL — LOT 6 : Paiements & transactions

Paquet d'intégration indépendant pour le socle React + Vite + Supabase.
Il ajoute les paiements et prépare les tables attendues par le LOT 7. Il ne remplace
aucun fichier existant (`package.json`, `App.jsx`, `main.jsx`, `supabase.js`, etc.).

## Contenu

- `supabase/migrations/202612180001_lot6_payments.sql`
- `supabase/functions/create-payment/index.ts`
- `supabase/functions/payment-webhook/index.ts`
- `supabase/functions/_shared/http.ts`
- `src/services/payment.js`
- `src/services/payment-validation.js`
- `src/components/PaymentStatus.jsx`
- `src/components/PaymentCheckout.jsx`
- `src/styles/payments.css`
- `tests/payment-validation.test.mjs`
- `docs/FLOW_PAIEMENT.md`
- `docs/PLAN_TESTS_LOT_6.md`
- `.env.example`

## Dépendances et ordre

1. LOT 5 : authentification, table/logiciel de rôles et `public.has_role('admin')`.
2. LOT 6 : appliquer cette migration et déployer les Edge Functions.
3. LOT 7 : migration `202612190001_lot7_finance_admin.sql`.

La migration LOT 6 crée les quatre tables attendues par LOT 7 :
`ng_payment_intents`, `ng_seller_wallets`, `ng_wallet_transactions`,
`ng_withdrawals`. Le LOT 7 doit être appliqué après LOT 6.

Le projet expose déjà `export const supabase` depuis `src/lib/supabase.js`.
Le composant checkout reçoit les informations de commande de l'application :
`orderId`, `sellerId`, `amountXof`, `productName`. Vérifier côté serveur que le
montant, le vendeur et la commande correspondent bien à la commande enregistrée.
Le montant envoyé par le navigateur ne doit jamais être considéré comme autorité.

## Installation

1. Décompresser à part, puis copier les dossiers `src/`, `supabase/`, `tests/`,
   `docs/` et `.env.example` dans le dépôt NEXORA GLOBAL sans écraser les fichiers.
2. Vérifier que `src/lib/supabase.js` exporte bien `supabase`.
3. Appliquer les migrations LOT 5 puis LOT 6 sur un projet Supabase de test.
4. Configurer les secrets Supabase (voir ci-dessous).
5. Déployer `create-payment` et `payment-webhook`.
6. Ajouter l'import CSS dans `src/main.jsx` :
   `import "./styles/payments.css";`
7. Monter `<PaymentCheckout ... />` dans le parcours de commande existant.
8. `npm install` puis `npm run build`.

## Configuration des secrets

La passerelle est volontairement générique, car aucun prestataire Mobile Money
ni contrat d'API marchand n'a été fourni dans les fichiers du projet.

Secrets Supabase Edge Functions :
- `SUPABASE_URL` (fourni par l'environnement Supabase)
- `SUPABASE_SERVICE_ROLE_KEY` (fourni par l'environnement Supabase)
- `PAYMENT_PROVIDER_BASE_URL` : URL API marchand du prestataire choisi
- `PAYMENT_PROVIDER_API_KEY` : clé privée API du prestataire
- `PAYMENT_WEBHOOK_SECRET` : secret de signature du webhook
- `PAYMENT_RETURN_URL` : URL de retour du site après paiement

Ne jamais mettre ces secrets dans `.env` avec préfixe `VITE_`, dans GitHub,
dans le navigateur ou dans le code React. Le format HTTP de passerelle est décrit
dans `docs/FLOW_PAIEMENT.md` et doit être adapté au contrat officiel du prestataire.

## Sécurité / limites avant argent réel

- Le webhook vérifie une signature HMAC SHA-256 sur le corps brut et bloque les
  événements déjà traités.
- La fonction de webhook ne fait confiance qu'aux événements signés.
- L'Edge Function `create-payment` vérifie l'utilisateur connecté.
- La création d'intention appelle une RPC SQL transactionnelle.
- L'état `paid` ne peut être posé que par le webhook signé après confirmation
  du prestataire ; pas par le navigateur.
- Les paiements non confirmés restent `pending`; le navigateur ne peut pas
  déclarer un paiement reçu.
- Le calcul 30/70 est figé au moment de l'intention. Les montants sont en XOF
  entiers, sans nombres décimaux.
- Les retraits restent du ressort du LOT 7.

**Ce ZIP n'est pas un déploiement sur ton compte Supabase/Render et n'active pas
à lui seul un opérateur réel.** Le connecteur générique doit être adapté et testé
avec la documentation, les identifiants et le bac à sable du prestataire choisi.
Ne passe pas en production avant les tests et la validation du prestataire.
