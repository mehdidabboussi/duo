# Séance plein écran : conception

**But.** Noter une série d'un seul geste, lire son téléphone posé au sol, et sentir ses progrès. Validé sur prototype le 31 décembre.

**Principe.** Chaque exercice prend la couleur d'un disque olympique et remplit l'écran. La barre du haut se charge d'un disque par série. Pendant le repos, la couleur descend avec le temps.

**Règles.**
- Un seul état : les données restent dans `magasin.js`, le minuteur dans `app.js`. `js/focus.js` ne fait que les montrer.
- Répétitions présélectionnées : ce que la personne a fait la dernière fois, jamais l'objectif. Un appui rapide ne doit pas gonfler les résultats.
- Grand moment « record » pour les exercices repères seulement ; un simple bandeau pour les autres.
- L'ancienne vue en liste reste disponible (réglages, et par défaut sur ordinateur).
- `prefers-reduced-motion` : aucun mouvement, mêmes fonctions.

**Approches écartées.** Polir l'existant (reste un formulaire). Réécriture Android (deux applications à maintenir, rien pour l'iPhone).
