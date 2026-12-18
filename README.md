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
