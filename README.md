# Duo

Application web installable de suivi d'entraînement : séances, minuteur de repos, charges, poids et progrès. Elle marche sans réseau et se synchronise entre téléphone et PC.

Ce dépôt ne contient aucune donnée personnelle. Les saisies restent sur l'appareil et dans la base Firestore privée, protégée par `firestore.rules`.

## Commandes
- Tester les règles d'entraînement et le stockage : `npm test`
- Avant chaque publication : `node tools/version.mjs` (met à jour le cache hors ligne)
- Essayer : `python3 -m http.server`, puis http://localhost:8000

## Activer la synchronisation
1. Créer un projet sur console.firebase.google.com, puis une application web. Copier sa configuration dans `js/config.js`.
2. Authentication : activer Google, et ajouter le domaine du site aux domaines autorisés.
3. Firestore : créer la base en mode production, dans une région européenne. Coller `firestore.rules` avec les vraies adresses, dans la console seulement.
4. Lancer `node tools/version.mjs`, puis publier.
