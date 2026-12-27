# Novazone

Site statique (HTML/CSS/JS, sans framework) pour trouver les commerces locaux sans site internet et leur proposer un site vitrine.

- `index.html` : accueil, scan d'une ville (Nominatim → Photon → Overpass), carte satellite, suivi des prospects, simulateur, fiche commerce (scripts, devis).
- `demo.html` : maquette générée à partir des données encodées dans le `#hash` du lien (`?edit=1` pour la modifier).
- `trades.js` : les 19 métiers, la correspondance des tags OpenStreetMap, l'encodage des liens et la lecture des horaires.

## Tester en local

```bash
python3 -m http.server 8000
```

Puis ouvrir http://localhost:8000 (pas en double-cliquant sur le fichier).

## Mise en ligne

Settings → Pages → « Deploy from a branch » → branche `main`, dossier `/ (root)`.

Données © contributeurs OpenStreetMap (ODbL). Imagerie satellite © Esri.

## Plan gratuit et abonnement

- **Questionnaire** (7 questions, dont « comment nous as-tu découverts ») → plan perso calculé (`VR.planCalc` dans `trades.js`).
- **Plan gratuit** : 1 ville, 3 commerces débloqués et 1 maquette offerte (`vr_gift`), le reste est verrouillé.
- **Compteur** : Vercel → projet → Analytics → Enable, puis redéployer. Pages `/etape/scan`, `/etape/maquette-offerte` et `/etape/payer`.
- **Mon plan** (`plan.html`) : objectif, compteur du jour, feuille de route, journal.
- **Formules** : `VR.PLANS` dans `trades.js`. Colle le lien Stripe Payment Link de chaque formule dans `link`, et règle la redirection après paiement sur `https://edoxxe27.github.io/novazone/index.html?paye=<id>`.
- Limite : l'accès payant est vérifié dans le navigateur seulement. Pour un vrai SaaS, il faut des comptes et un webhook Stripe côté serveur.

## Vérification des abonnements (serveur)

`api/claim.js` et `api/status.js` sont des fonctions Vercel (gratuites) qui demandent à Stripe si un abonnement est actif ; la logique est dans `api/_core.js`.
Tant que `API` est vide dans `trades.js`, le site garde l'ancien mode (`?paye=` débloque sans vérifier).

1. Vercel → importer le dépôt GitHub `novazone` (preset « Other », sans commande de build), déployer.
2. Photos des prospects (`api/photos.js`) : rien à régler, la recherche est gratuite et sans clé. Facultatif : `FIRECRAWL_API_KEY` (offre gratuite, sans carte) ajoute les publications Instagram et Facebook.
3. Variables d'environnement Vercel : `STRIPE_KEY` (clé restreinte Stripe en lecture : Checkout Sessions, Subscriptions, Products) et, facultatif, `SIGNING_SECRET` (chaîne aléatoire d'au moins 40 caractères ; sans lui, les clés d'accès sont signées avec `STRIPE_KEY`), puis redéployer.
4. Redirection des 3 liens de paiement : `…/index.html?paye=<formule>&session_id={CHECKOUT_SESSION_ID}`.
5. Mettre `https://<projet>.vercel.app/api` dans `API` (`trades.js`).

Après paiement, le site échange la session Stripe contre une clé d'accès (valable 48 h après l'achat), affichée dans « Mon plan ». À chaque visite, il revérifie l'abonnement. Tests : `for t in api/*.test.mjs; do node $t; done`.
