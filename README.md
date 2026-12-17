# NEXORA GLOBAL

Starter frontend React + Vite pour la marketplace NEXORA GLOBAL.

## Installation
1. Installer Node.js (version LTS).
2. Dans le dossier du projet, lancer `npm install`.
3. Lancer `npm run dev`.
4. Pour vérifier la compilation : `npm run build`.

## Configuration
Copier `.env.example` vers `.env.local`, puis renseigner les clés publiques Supabase lorsque le projet sera configuré.

Ne jamais placer une clé `service_role`, un mot de passe ou un secret serveur dans une variable `VITE_*`.

## État du projet
Cette archive fournit le socle frontend, les pages de démonstration, le catalogue fictif et la navigation.
Les paiements, commandes persistantes, authentification réelle, commissions, retraits, livraison automatisée et récompenses nécessitent encore l'intégration serveur/Supabase et des tests.
