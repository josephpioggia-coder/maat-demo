# MAAT — Confrontation de CORE-003 V0.1.0 avec l'architecture

10/12/2026 · Claude (faisabilité et cohérence informatique) · document reçu de Joseph le 10/12/2026.

CORE-003 V0.1.0, « Méthodologie générale de l'auto-analyse thérapeutique », est **proposé**. Il n'est validé ni
scientifiquement, ni cliniquement, ni juridiquement. Son texte est déposé **mot pour mot** dans
`core/02_Methodologie/CORE-003-methodologie-generale.md`, avec une empreinte SHA-256 qui empêche toute retouche.
Aucune divergence n'a été corrigée dans le texte : elles sont toutes listées ici, au § 6.

## 1. Ce qui a été fait

| Demande | Où | État |
| --- | --- | --- |
| 1. Document intégral dans MAAT Core | `core/02_Methodologie/CORE-003-methodologie-generale.md` (statut `propose`, aucune validation) | Fait. Identité du texte vérifiée automatiquement |
| 2. M01–M08 confrontées à l'architecture | § 2 ci-dessous ; écran « Le moteur méthodologique » | Fait |
| 3. Configuration versionnée en YAML | `core/02_Methodologie/methodologie.yaml` (remplace `protocole-general.yaml`, PROTO-001 retiré) | Fait |
| 4. Les quatorze dimensions | § 3 ci-dessous ; dimensions affichées sur les hypothèses du cas fictif | Fait |
| 5. Trois boucles distinctes | YAML `boucles` ; écran « Le moteur » (3 colonnes) ; Espace de la psychologue | Fait |
| 6. 22 entités ↔ modèle de données | § 4 ci-dessous (aucune structure créée) | Fait |
| 7. R01–R14 au registre des exigences | `MAAT_REQUIREMENTS_TRACEABILITY.md`, lignes EX-044 à EX-057 | Fait |
| 8. Tests d'acceptation | `tests/acceptation-core003.test.ts` : un test par critère CA01–CA12 (CA11 reporté) | Fait |
| 9. Opérationnel / simulé / reporté | § 5 ci-dessous | Fait |
| 10. Incompatibilités et divergences | § 6 ci-dessous | Fait, rien corrigé en silence |

## 2. Les huit opérations face à l'architecture

| Opération | Niveau | Ce qui existe déjà (V0.5) | Dans la démonstration |
| --- | --- | --- | --- |
| M01 Expression libre | N0 | Sources brutes (§ 10.2), conservées à part | Séance (dialogue préécrit) |
| M02 Description et clarification | N1 | Entrées typées E01–E21 (CORE-002) | Séance : Camille accepte ou refuse chaque élément classé |
| M03 Exploration longitudinale | — | Corpus longitudinal (§ 10.6, `corpus.ts`) | Mémoire : recherche réelle dans le journal fictif |
| M04 Hypothèses | N2 | Entrées E08, relations soutient / met en question | Synthèse : plusieurs hypothèses, statuts au choix de Camille |
| M05 Confrontation | N3 | Agents spécialisés (CORE-005) | Regards croisés (simulé) ; Academy |
| M06 Appropriation et examen clinique | N4 si professionnel | Carrefours, partage, TherapeuticOpinion | Synthèse, Carrefour C1, Espace de la psychologue (sa propre boucle) |
| M07 Expérimentation | — | Types E19 / E20 seulement | Nouvel écran : fiche X1, observations, arrêt |
| M08 Évaluation, révision, intégration | N5 si professionnel | Révisions, réévaluation d'avis | Expérimentation (évaluation), Manuel, Réévaluation |

Le cycle n'impose aucun ordre (R05). Rien dans le code ne contraint le passage d'une opération à une autre ;
seuls les carrefours cliniques bloquent, et seulement dans le parcours accompagné.

Règles traduites en fonctions pures, testées (`src/domain/methode.ts`) :
reformulation distincte de l'original (R01), intégration au manuel refusée sans décision du sujet (R03),
niveaux N4–N5 réservés au professionnel (R04), carrefour jamais franchi par l'orchestrateur (§ 37),
avis historique jamais présenté comme en vigueur, expérimentation proposée et jamais prescrite par l'IA (§ 12),
suspension sans perte (R13), données d'un autre participant écartées (CA12).

## 3. Les quatorze dimensions

CORE-003 § 14 propose D01–D14. La V0.5 § 5 (d'après V0.1 § 7, exigence EX-012a) en listait **treize**, autrement
découpées.

| CORE-003 | V0.5 § 5 |
| --- | --- |
| D01 Biographique | Histoire personnelle et événements significatifs |
| D02 Corporelle | Corps et sensations |
| D03 Émotionnelle | Émotions |
| D04 Cognitive | Fonctionnement cognitif |
| D05 Comportementale | — (nouvelle) |
| D06 Relationnelle | Relations interpersonnelles |
| D07 Axiologique | Valeurs |
| D08 Motivationnelle | Besoins et motivations |
| D09 Sensuelle et sexuelle | Sensualité et sexualité |
| D10 Sociale et culturelle | — (nouvelle) |
| D11 Existentielle et spirituelle | Finitude, pertes et séparations (en partie) |
| D12 Créative et symbolique | — (nouvelle) |
| D13 Ressources et vulnérabilités | Ressources et vulnérabilités |
| D14 Décisionnelle et prospective | Projet de vie et devenir |
| — | Identité (absente de CORE-003) |
| — | Polarités et contradictions → traitées à part (CORE-003 § 16), plus comme dimension |

Les dimensions sont de la **configuration** (`methodologie.yaml`), jamais du code : la liste peut évoluer sans
refonte, comme le prévoyait déjà la V0.5. Aucune dimension n'est obligatoire (`obligatoire: false`).
Les hypothèses du cas fictif portent maintenant leurs dimensions (H1 : relationnelle, motivationnelle,
axiologique ; H2 : corporelle, comportementale ; H3 : relationnelle).

## 4. Les 22 entités fonctionnelles face au modèle de données

CORE-003 § 36 les présente comme « des exigences conceptuelles » à rapprocher de l'existant. Aucune structure n'a
été créée. Proposition, à valider :

| Entité CORE-003 | Correspondance V0.5 | Proposition |
| --- | --- | --- |
| PersonalEntry | Source brute (§ 10.2) | Même chose : pas de nouvelle table |
| AnalysisSession | — | **Nouvelle** (séance : modalité libre / formative / orientée, origine de l'orientation, agent, version de Core) |
| MethodologicalOperation | — | **Configuration** dans Core (`operations`), pas une table ; chaque production référence son opération |
| EpistemicEntry | Entrée du manuel (§ 10.1) | Même chose |
| PersonalDimension | Champ « dimension(s) » des entrées (§ 10.1) | **Configuration** dans Core + champ existant |
| PersonalPattern | Rapprochements du cas fictif (R1, R2) | **Nouvelle**, légère : configuration récurrente reliée à ses sources |
| Hypothesis | Entrée de type E08 | Pas de nouvelle table : une entrée E08 |
| EvidenceLink | Relations des entrées (§ 10.1, Q-MET-4) | Pas de nouvelle table : la relation existante |
| Contradiction | Entrée de type E15 + relation « met en question » | Pas de nouvelle table |
| ThematicCase | — (U03) | **Nouvelle** : dossier qui regroupe entrées et hypothèses |
| PersonalObjective | LearningObjective (§ 10.3) — seulement formatif | **Nouvelle** ou généralisation de LearningObjective avec un champ `nature` (5 natures, § 21) — à trancher, pour éviter un doublon |
| LearningModule | Idem (§ 10.3) | Existe |
| LearningAssessment | Idem | Existe |
| PersonalExperiment | Entrée de type E19 | **Nouvelle**, car la fiche du § 12 a neuf champs ; l'entrée E19 la référence |
| ExperimentResult | Entrée de type E20 | Pas de nouvelle table : une entrée E20 rattachée à l'expérimentation |
| ClinicalCheckpoint | Idem | Existe |
| ClinicalReview | Idem | Existe ; sert aussi aux actions cliniques propres (§ 11.2) |
| TherapeuticOpinion | Idem | Existe |
| PersonalManual | — (U05) | **Nouvelle**, une par participant |
| ManualSection | — | **Nouvelle**, d'après la structure en 19 parties (§ 28) |
| RevisionRecord | « historique des révisions » des entrées et des avis | Une seule table d'historique pour toutes les révisions, plutôt qu'un historique par entité |
| OutcomeAssessment | Idem (§ 10.3) | Existe |

Bilan : **8 correspondances directes**, **5 qui n'ont pas besoin de table** (une entrée typée ou une relation
suffisent), **2 en configuration**, **7 nouvelles**, dont une (PersonalObjective) à arbitrer.

Entités de la V0.5 absentes de CORE-003 (elles ne disparaissent pas pour autant) : LearningObjective,
SpecializedAgent, AgentProtocol, PersonalJourney, JourneyPhase, **ClinicalRecommendation**, ProfessionalProfile,
SupervisionCase, SupervisionReview, Consent, AccessGrant, AccessLog, Signal.

Objet manquant dans la liste du § 36 : la **divergence** (§ 26) doit être « enregistrée comme un objet
méthodologique spécifique », mais aucune entité ne la porte. Proposition : une entité `Divergence` (parties,
objet, arguments, statut), distincte de Contradiction (qui porte sur le contenu, pas sur des désaccords entre
intervenants). À confirmer.

## 5. Opérationnel, simulé, reporté

**Opérationnel dans la démonstration** (le code agit réellement, sur des données fictives) : classement accepté ou
refusé, recherche longitudinale, statuts des hypothèses, choix et blocage du carrefour, partage et révocation,
refus d'un avis par l'IA, suspension de séance, choix du module proposé, choix de l'expérimentation, observations,
arrêt, évaluation M08 et alimentation du manuel, actions cliniques propres enregistrées et tracées.

**Simulé** (contenu préécrit, aucune IA appelée) : dialogue de séance, regards croisés des agents, synthèse,
contenu des avis et des actions cliniques, réévaluation, supervision.

**Reporté** : IA en direct (dépense non autorisée) ; contrôle des accès côté serveur (CA11 : pas de serveur
applicatif dans la démo) ; traitement des divergences (§ 26) ; dossiers thématiques (U03) ; manuel complet en
19 parties (§ 28) et son export ; prévention de la dépendance analytique (§ 31) ; situations d'intervention humaine
(§ 32, détection) ; évaluations méthodologique et des résultats (§ 34–35) ; carrefours C2 à C5 ; objectifs
décisionnels.

## 6. Divergences et incompatibilités (rien n'a été corrigé dans le texte)

| # | CORE-003 | Ailleurs | Effet | Proposition |
| --- | --- | --- | --- | --- |
| DV-10 | § 4 : **deux** modalités (autonome, thérapeutique accompagné) | D23 et brouillon CORE-004 : **trois** (Découverte, Autonomie, Thérapeutique) | Le parcours de la démo affiche encore trois modalités | À trancher avec CORE-004, attendu |
| DV-11 | § 5 : huit opérations ; l'examen clinique est fusionné dans M06 | V0.5 § 6.2 : huit étapes, dont un « regard clinique » séparé (étape 6) | EX-011a devient caduc si CORE-003 est retenu | Remplacer EX-011a par M01–M08 (proposé, non appliqué) |
| DV-12 | § 14 : 14 dimensions | V0.5 § 5 / EX-012a : 13, autrement découpées | Voir § 3 | Remplacer la liste de la V0.5 par celle de CORE-003 |
| DV-13 | § 36 : pas de ClinicalRecommendation | V0.5 § 10.3 : ClinicalRecommendation | Rien à casser : rien n'est construit | Garder ou fusionner dans TherapeuticOpinion ? |
| DV-14 | § 26 : la divergence est un objet à part | § 36 : aucune entité pour elle | Voir § 4 | Ajouter `Divergence` |
| DV-15 | § 24 : carrefours sans moment fixé | Brouillon CORE-004 : C0 après la phase 1, etc. | Aucun conflit, CORE-004 précisera | Attendre CORE-004 |
| DV-16 | Annexe A : Camille a **42** ans | Cas fictif CORE-009 : 41 ans | Incohérence entre deux textes fictifs | Le cas fictif (brouillon de Claude) a été aligné sur 42 ; signalé ici |
| DV-17 | § 9 : familles d'hypothèses (dont « affectives », « contextuelles ») | V0.5 : aucune liste de familles | Aucun conflit | Configuration seulement |

Questions ouvertes ajoutées : Q-MET-12 (PersonalObjective : nouvelle entité ou généralisation de
LearningObjective), Q-MET-13 (entité Divergence), Q-MET-14 (ClinicalRecommendation).

## 7. Les trois boucles dans la démonstration

- **Formative** : en séance, une difficulté de méthode (« confusion entre attente personnelle et engagement
  réciproque ») est repérée ; Camille choisit de suivre le module 1 maintenant, plus tard ou pas du tout.
- **Épistémologique** : M01 à M08 sur le cas fictif, jusqu'à l'expérimentation X1 et son évaluation, que Camille
  retient ou non dans son manuel.
- **Clinique** : la psychologue fictive ne fait pas que valider. Dans son espace, elle demande des précisions,
  introduit un élément que l'IA n'a pas vu, conteste un rapprochement, réoriente le travail, évalue les risques et
  demande une réévaluation. Chaque action est attribuée et tracée, puis revient à Camille comme matière à examiner.
  C'est la distinction que Joseph demande de présenter au professionnel chargé de l'examen clinique.

Rien de cela n'a de valeur clinique : tout est fictif.
