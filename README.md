# Duo

Application web installable de suivi d'entraînement : séances, minuteur de repos, charges, poids et progrès. Elle marche sans réseau et se synchronise entre téléphone et PC.

Ce dépôt ne contient aucune donnée personnelle. Les saisies restent sur l'appareil et dans la base Firestore privée, protégée par `firestore.rules`.

## Commandes
- Tester les règles d'entraînement et le stockage : `npm test`
- Tester les écrans dans un vrai navigateur (Playwright) : `python3 -m http.server 8124`, puis `node tests/e2e/plein-ecran.mjs`
- Avant chaque publication : `node tools/version.mjs` (met à jour le cache hors ligne)
- Essayer : `python3 -m http.server`, puis http://localhost:8000

## Activer la synchronisation
1. Créer un projet sur console.firebase.google.com, puis une application web. Copier sa configuration dans `js/config.js`.
2. Authentication : activer Google, et ajouter le domaine du site aux domaines autorisés.
3. Firestore : créer la base en mode production, dans une région européenne. Coller `firestore.rules` avec les vraies adresses, dans la console seulement.
4. Lancer `node tools/version.mjs`, puis publier.

## Application Android
`android/` contient une petite application qui affiche ce même site et confie le minuteur au téléphone : il sonne et s'affiche même écran verrouillé. Les pages et les programmes se mettent à jour tout seuls ; il ne faut une nouvelle version que si `android/` change.

1. Augmenter `VERSION` dans `MainActivity.java`, et `APK` dans `js/app.js`.
2. `ANDROID_HOME=… CLE=duo.keystore MDP=… android/construire.sh app/duo.apk`, avec la même clé que la première fois. La clé n'est pas dans ce dépôt.
