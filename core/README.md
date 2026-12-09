# MAAT Core — instantané embarqué dans la démonstration

Ce dossier contient la version de **MAAT Core** utilisée par l'application. Il suit les formats de
`MAAT_CORE_INTEGRATION.md` (§ 2) :

- chaque document est un fichier Markdown avec un **en-tête YAML** (`id`, `titre`, `version`, `statut`,
  `validations`, `decisions`, `depend_de`, `fictif`, `donnees`) ;
- les parties lues par l'application sont des fichiers **YAML** cités dans `donnees` ;
- `npm run core` contrôle tout le dossier et produit `src/generated/core.json` (le manifeste lu par l'application).

**Intégrer un document produit avec Eunovia** : remplacer le fichier correspondant (même `id`), passer son `statut`
à `propose`, lancer `npm run core`. Le script signale tout champ manquant, toute référence cassée et tout cas
non marqué `fictif: true`.

État au 09/12/2026 : **tous les documents sont des brouillons rédigés par Claude** d'après la spécification V0.5,
en attendant les textes de Joseph et Eunovia. Aucun n'a de validation clinique.
