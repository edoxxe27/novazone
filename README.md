# VitrineRadar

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

- **Questionnaire** (6 questions + « comment nous as-tu connus ») → plan perso calculé (`VR.planCalc` dans `trades.js`).
- **Plan gratuit** : 3 commerces débloqués par ville, les autres sont verrouillés.
- **Mon plan** (`plan.html`) : objectif, compteur du jour, feuille de route, journal.
- **Formules** : `VR.PLANS` dans `trades.js`. Colle le lien Stripe Payment Link de chaque formule dans `link`, et règle la redirection après paiement sur `https://edoxxe27.github.io/vitrineradar/index.html?paye=<id>`.
- Limite : l'accès payant est vérifié dans le navigateur seulement. Pour un vrai SaaS, il faut des comptes et un webhook Stripe côté serveur.
