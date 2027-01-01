# MAAT — Confrontation de CORE-004 V0.2.0 avec l'architecture et le Core existant

11/12/2026 — Claude (faisabilité et cohérence informatique). Rien n'a été corrigé dans le texte de CORE-004 : les
divergences sont signalées ici, jamais dans le texte.

## 1. Ce qui a été fait

| Élément | Où | État |
| --- | --- | --- |
| Texte intégral V0.2.0 (Joseph et Eunovia, 11/12/2026) | `core/04_Protocoles/parcours/CORE-004-parcours.md`, statut `propose`, empreinte SHA-256 | Fait, sans retouche |
| Dépendances des brouillons CORE-005, CORE-006, CORE-009 (CORE-004@0.1.0 → 0.2.0) | en-têtes seulement | Fait |
| Configuration `parcours-maat.yaml` | inchangée (celle du brouillon V0.1.0) | **Reportée** après la démonstration du 11/12 (voir § 4) |
| Écrans, tests | inchangés | Reportés |
| Branche | `claude/project-thread-dgfzc4`, partie de la version de la démonstration (`d4ca2e4`) | La démonstration de ce soir n'est pas touchée |

Contrôles : `npm run core` OK (8 documents), `npm test` 52 tests passés, `npm run build` OK.

Ce qui ne fait pas partie du document et n'a pas été déposé : le tableau « État d'avancement actualisé (4 sur 11) » et
le tableau « Décisions rédactionnelles prises » qui accompagnaient le texte dans le message d'Eunovia. Ils sont repris
au § 5 ci-dessous.

## 2. Questions et divergences résolues par CORE-004

| # | Avant | CORE-004 V0.2.0 | Effet |
| --- | --- | --- | --- |
| DV-10 | CORE-003 § 4 : deux modalités ; D23 : trois | § 4 et § 8 : **trois modalités d'accès** (A01 Découverte, A02 Autonomie, A03 Thérapeutique) et **deux modalités de pratique** (P-A autonome, P-B thérapeutique accompagnée). La découverte n'est pas un parcours d'auto-analyse | Résolue. D23 à reformuler en ce sens ; D11 confirmée |
| DV-15 | CORE-003 § 24 : carrefours sans moment fixé | Chaque phase porte son carrefour : P01→C0, P02→C1, P03→C2, P04→C3, P05→C4, P06→C5 ; carrefours réitérables (§ 29, annexe A) | Résolue |
| Q-MET-3 | Durée des phases | § 31 : aucune durée universelle ; repères contextualisés seulement | Résolue |
| Q-MET-12 | PersonalObjective : entité nouvelle ou généralisée ? | § 33 : une entité, cinq natures (formative, exploratoire, expérientielle, décisionnelle, thérapeutique), origine (sujet / IA / professionnel) | Résolue : une seule entité avec un champ `nature` et un champ `origine` |
| Q-MET-7 | Quand proposer un regard clinique en autonomie ? | § 6.4 et critère 14 : orientation humaine possible à tout moment, ni diagnostic ni admission | En grande partie résolue ; les critères de déclenchement relèvent de la vigilance (§ 45–46) |
| D7 | Protocole de crise | § 46 : à valider avant toute utilisation réelle, **autonome comme thérapeutique** | Renforcée ; besoin de validation clinique confirmé |

## 3. Divergences et points à trancher (rien n'a été corrigé)

| # | Constat | Proposition |
| --- | --- | --- |
| DV-18 | **Place de C0.** § 11 : C0 « intervient avant l'activation des fonctionnalités cliniques », dans P01. Annexe A : C0 **avant** l'Appropriation. Les deux sont compatibles si C0 n'active que les fonctionnalités cliniques, l'appropriation pouvant commencer avant | Préciser dans CORE-006 ; le prototype placera C0 au début de P01, en préalable aux seules fonctionnalités cliniques |
| DV-19 | **Évaluation formative en double.** CORE-003 § 36 : `LearningModule`, `LearningAssessment`. CORE-004 § 55 : `Competency`, `CompetencyAssessment`, `FormativeCheckpoint` | Proposé : `CompetencyAssessment` = `LearningAssessment` (une seule entité) ; `Competency` et `FormativeCheckpoint` nouvelles. À confirmer |
| DV-20 | **Entités nouvelles** : ParticipantJourney, AccessMode, PracticeMode, JourneyPhase, JourneyPhaseState, JourneyTransition, JourneyReview, JourneySuspension, JourneyClosure, OrientationRequest, ProfessionalAssignment, SharingAuthorization (§ 55 le dit : ce ne sont pas forcément des tables) | `ProfessionalAssignment` et `SharingAuthorization` recoupent la matrice d'accès et le modèle de consentement (`maat/privacy/`) : à rattacher à CORE-011. Les autres sont des états du parcours : un objet `Parcours` avec historique suffit probablement |
| DV-21 | **Pouvoir du professionnel (Q-MET-10, A1).** CORE-001 art. 11 : « modifier le parcours, suspendre certains exercices ». CORE-004 § 38 et § 43 : suspendre **une intervention dont il assure l'encadrement**, définir des objectifs **avec** le sujet. Le champ est plus étroit | Retenir la lecture de CORE-004 (plus étroite, accord du sujet pour le reste) et le noter à la prochaine version de CORE-001. Q-MET-10 en grande partie résolue |
| DV-22 | **États** : sept états du parcours (§ 56), neuf états de carrefour (§ 57), sept états d'acquisition (§ 20). Aucun ne donne les transitions permises (par exemple : peut-on passer de « Clôturé » à « Actif » sans nouvel examen ?) | § 39 donne un début de réponse (reprise thérapeutique : nouvel examen possible). Table des transitions à fournir, ou à laisser à la configuration |
| DV-23 | **Critères d'acceptation non codés** (§ 59 : numérotés 1 à 17), alors que CORE-003 utilise CA01–CA12 | Proposé : les désigner CP01–CP17 dans les tests ; sans changer le texte |
| DV-24 | **Configuration du prototype** (`parcours-maat.yaml`, brouillon V0.1.0) : libellés de phases différents (« Acquisition des compétences d'auto-analyse »…), carrefours placés « après » chaque phase, pas de modalités de pratique, pas de carrefours formatifs F01–F05 | À aligner après la démonstration (§ 4) |
| DV-25 | Annexe B : Camille, 42 ans | Conforme à CORE-003 et au cas fictif CORE-009 (déjà aligné, DV-16) |

Conformités vérifiées : D26 (corpus et continuité, § 3.4, § 39), D30 (aucun droit général du professionnel, § 43 ;
RP09), D33 (le professionnel peut contester l'IA, § 43), D34 (avis en vigueur et historiques, § 37, RP08, critère 13),
D10 (l'IA ne dépasse pas N3 ; N4–N5 par le professionnel, § 26–27), D36 (espaces clinique et de supervision distincts,
§ 52), D41 (MAAT Book = Manuel d'AutoAnalyse Thérapeutique, distinct du manuel personnel, § 49), D40 (aucun
professionnel désigné, statut final).

## 4. Traduction informatique proposée (après la démonstration, rien n'est fait)

1. `parcours-maat.yaml` : `modalites_acces` (A01–A03), `modalites_pratique` (P-A, P-B), `phases` P01–P06 avec
   finalité et opérations M01–M08 indicatives (§ 10), carrefours cliniques rattachés aux phases, carrefours formatifs
   F01–F05, états (§ 20, § 56, § 57), règles RP01–RP15.
2. `src/domain/` : un module « parcours » (état général, états par objectif et par dossier, transitions qui exigent
   une décision explicite du sujet ou du professionnel).
3. Tests CP01–CP17 (§ 59), sur le cas fictif. Les critères 3, 7, 8, 9, 10 et 17 sont déjà couverts en partie par
   les tests actuels (accès, niveaux, avis).
4. Écran « Parcours » : modalité d'accès, modalité de pratique, phases et carrefours, non linéaire (plusieurs
   dossiers à des états différents).

Estimation : une demi-journée à une journée, sans dépense.

## 5. Accompagnement du texte (message d'Eunovia, non déposé)

- **État d'avancement** : Eunovia compte 4 documents sur 11 rédigés (CORE-001 à 004). Exact pour les textes de Joseph
  et Eunovia ; CORE-005, 006, 008 et 009 existent comme brouillons techniques de Claude, CORE-007, 010 et 011 sans
  fichier.
- **Décisions rédactionnelles d'Eunovia**, soumises à la validation de Joseph : trois accès / deux pratiques ; six
  phases non linéaires ; cinq fonctions de carrefours formatifs ; sept états d'acquisition ; six carrefours C0–C5 ;
  pas de durée universelle ; vigilance préalable aux deux modalités de pratique ; 17 entités, 15 règles, 17 critères.
- Eunovia indique ne pas avoir disposé du brouillon technique CORE-004 de Claude : il se réduisait à une phrase et à
  `parcours-maat.yaml` ; les écarts sont au § 3 (DV-24). Rien de ce brouillon ne mérite d'être repris dans le texte.

## 6. Questions nouvelles

- **Q-MET-15** — Place exacte de C0 (DV-18).
- **Q-MET-16** — Fusion `CompetencyAssessment` / `LearningAssessment` (DV-19).
- **Q-MET-17** — Transitions permises entre états du parcours et des carrefours (DV-22).
