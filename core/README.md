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

**Texte intégral reçu** : le corps du fichier est le texte reçu, sans aucune retouche. Ajouter
`empreinte_sha256` (empreinte du corps) à l'en-tête : le contrôle refuse alors toute modification, même d'un
caractère. Une divergence se signale dans une note de confrontation (`docs/`), jamais dans le texte.

## Historique

| Date | Version | Changement |
| --- | --- | --- |
| 09/12/2026 | 0.1.0-brouillon | Brouillons de Claude (CORE-001 à CORE-009) d'après la V0.5. |
| 10/12/2026 | 0.2.0-brouillon | CORE-001 Charte fondatrice et CORE-002 Référentiel épistémologique **V0.1.1 (Joseph et Eunovia)** remplacent les brouillons, statut `propose`, avec leurs configurations YAML. Confrontation : `docs/MAAT_CONFRONTATION_CORE-001-002.md`. |
| 10/12/2026 | 0.3.0-brouillon | CORE-003 Méthodologie générale **V0.1.0 (Joseph et Eunovia)** remplace le brouillon PROTO-001, statut `propose` ; configuration `methodologie.yaml` (M01–M08, 14 dimensions, trois boucles, R01–R14, CA01–CA12). Confrontation : `docs/MAAT_CONFRONTATION_CORE-003.md`. |
| 10/12/2026 | 0.3.0-brouillon | Entretien vocal simulé (addendum V0.7 § 14) : `08_Cas_fictifs/entretien-001.yaml`, repris du scénario du fil « entretien vocal » (`maat/voice/`), `fictif` et `simule` obligatoires. |
| 11/12/2026 | 0.4.0-brouillon | CORE-004 Parcours formatif et thérapeutique **V0.2.0 (Joseph et Eunovia)** remplace le brouillon, statut `propose` (trois modalités d'accès, deux de pratique, six phases P01–P06, carrefours F01–F05 et C0–C5, RP01–RP15). Configuration `parcours-maat.yaml` pas encore alignée. Confrontation : `docs/MAAT_CONFRONTATION_CORE-004.md`. |

État au 11/12/2026 : CORE-001 à CORE-004 sont les textes de Joseph et Eunovia (proposés, **non validés
scientifiquement, cliniquement ni juridiquement**). CORE-005, 006, 008 et 009 restent des brouillons de Claude en
attendant leurs textes. Aucun document n'a de validation clinique.
