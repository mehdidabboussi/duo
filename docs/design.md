# Duo : conception

**But.** Remplacer PDF, tableur et dossier de vidéos par une seule application, rapide à la salle, utilisable sur téléphone et PC, améliorable sans changer de fichier.

**Approche choisie.** Application web installable (PWA), synchronisée par Firebase. Écartées : app dans Claude (hors ligne peu sûr, compte Claude requis pour chacun), APK Android (pas de PC, réinstallation à chaque version).

**Objectifs.** Noter une série en deux touches. Marcher sans réseau. Données privées par personne. Mises à jour automatiques.
**Hors périmètre.** Calories, réseau social, montre connectée, création libre de programmes.
**À éviter absolument.** Perdre une saisie ; publier une donnée personnelle dans le code.

**Choix faits.**
- JavaScript sans framework ni étape de construction ; seul Firebase est regroupé dans `vendor/`.
- L'appareil fait foi : tout est écrit localement d'abord, puis synchronisé. En cas de conflit, la saisie la plus récente gagne, élément par élément.
- Une entrée par exercice et par semaine, pour qu'un téléphone et un PC ne s'écrasent pas.
- Les animations sont du code (environ 40 Ko), pas des vidéos.
- Accès limité par les règles Firestore à une liste d'adresses, gardée dans Firebase et jamais dans ce dépôt.

**Identité.** Le métal, le caoutchouc et les couleurs des disques olympiques. Élément signature : la barre qui se charge d'un disque par série. Archivo, une seule famille, étroite pour les nombres et large pour les titres.

**Course (programme 24 semaines).** Plan par paliers dans `data/programmes.js`, règles dans `js/course.js`, écrans dans `js/vue-course.js`. Une sortie = une clé `r/AAAA-MM-JJ`. Le palier est recalculé à partir des sorties notées, il n'est jamais enregistré. Tapis et dehors restent deux séries séparées dans les graphiques.
