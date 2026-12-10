# Confrontation de CORE-001 et CORE-002 (V0.1.1) avec la V0.5, l'addendum V0.6 et les décisions D26 à D34

Version 0.1 · 10/12/2026 · Claude (confrontation informatique). Document de travail, non validé.

**Statut des deux textes.** CORE-001 (Charte fondatrice) et CORE-002 (Référentiel épistémologique), V0.1.1, sont
des propositions méthodologiques de la direction du projet (Joseph, avec Eunovia). Ils ne sont validés ni
scientifiquement, ni cliniquement, ni juridiquement. Dans le dépôt, ils portent le statut `propose` et aucune
validation (stratégique, informatique, clinique) n'y est cochée.

**Règle suivie.** Les deux textes sont déposés **mot pour mot**. Aucune divergence n'a été corrigée dans les
textes. Chaque divergence est signalée ci-dessous, et les ajustements faits l'ont été **côté application ou
cahier des charges**, jamais dans les textes.

## 1. Ce qui a été déposé (dépôt maat-demo, branche `claude/project-thread-dc3o6u`)

| Fichier | Contenu |
| --- | --- |
| `core/01_Fondements/CORE-001-charte-fondatrice.md` | Texte intégral V0.1.1, historique des versions compris, sous un en-tête de métadonnées. |
| `core/01_Fondements/CORE-002-referentiel-epistemologique.md` | Texte intégral V0.1.1, annexes A et B et historique compris. |
| `categories-epistemologiques.yaml` | E01 à E21 (libellé et définition recopiés, source citée) ; les 12 statuts du § 6, marqués « non linéaires ». |
| `niveaux.yaml` | N0 à N5 avec les libellés et définitions du § 7 ; « progression obligatoire : non » ; issues de N5 : maintenu, modifié, retiré. |
| `systemes-validation.yaml` | Les trois systèmes du § 8 (formatif, épistémologique, clinique) et ce que chacun ne vaut pas. |
| `referentiel-epistemologique.yaml` | Listes des § 3, 5, 9, 10, 11, 12, 13, 13.1, 13.2, 14, 15, 15.2 et les 18 obligations du § 16. |
| `charte.yaml` | Index des 18 articles de CORE-001 et six règles d'application dérivées (marquées comme dérivées par Claude). |
| `core/02_Methodologie/relations-proposees.yaml` | Les relations entre entrées (soutient, met en question…), **déplacées hors de CORE-002** : ce sont une proposition de Claude (Q-MET-4), pas un contenu du référentiel. |

**Intégrité.** Chaque texte porte une empreinte SHA-256 de son contenu. Le contrôle automatique (`npm run core`,
lancé avant chaque construction et chaque test) refuse la publication si un seul caractère a changé. Toute
modification devra donc passer par une nouvelle version.

**Historique.** Les brouillons précédents de Claude (CORE-001 et CORE-002 en V0.1.0) restent consultables dans
l'historique git ; les fichiers ont été renommés (`git mv`), pas supprimés. Les documents qui dépendaient de
CORE-002@0.1.0 dépendent maintenant de CORE-002@0.1.1.

## 2. Divergences et incompatibilités

### T — Points de texte (à trancher par Joseph et Eunovia, rien n'a été corrigé)

| # | Constat | Proposition |
| --- | --- | --- |
| T1 | CORE-002 § 6 écrit « **Contradit** par les éléments disponibles ». La forme correcte est « contredit ». Recopié tel quel dans le texte et dans la configuration. | Corriger en V0.1.2. |
| T2 | CORE-001 est en texte brut, CORE-002 en Markdown. Sans effet sur le fond ; l'application reconnaît les intertitres des deux formes. | Aligner la forme des prochains documents (Markdown). |

### M — Divergences avec la V0.5 et l'addendum V0.6

| # | Sujet | V0.5 / V0.6 | CORE-001 / CORE-002 | Effet |
| --- | --- | --- | --- | --- |
| M1 | Statuts | V0.5 § 8.3 : 7 statuts **des hypothèses** (à explorer, plausible, insuffisamment étayée, contestée, retenue provisoirement, révisée, abandonnée). | § 6 : 12 statuts **épistémologiques**, pour toute production, non linéaires. « À explorer » n'existe plus ; « Non examiné » s'en approche. | CORE-002 prime. Le prototype utilise les 12. **Question nouvelle Q-MET-9** : quels statuts valent pour quelle catégorie ? Le § 6 dit qu'ils ne s'appliquent pas tous de la même façon, sans en donner la table. |
| M2 | Définition de N5 | V0.5 § 7 : « avis professionnel réévalué **et maintenu** ». | § 7 : nouvel examen, l'avis peut être **maintenu, modifié ou retiré**. | Incompatibilité réelle : un avis retiré était hors de N5 en V0.5, il est en N5 avec CORE-002. Le prototype suit CORE-002. V0.5 § 7 à mettre à jour. |
| M3 | Deux typologies de validation | V0.5 § 3 : méthodologique / thérapeutique / scientifique (par objet) et formative / épistémologique / clinique (par nature) ; articulation « provisoire », Q-MET-2. | § 8 retient formative / épistémologique / clinique et précise qu'un avis clinique ne vaut pas validation scientifique de la méthode. | Q-MET-2 en grande partie résolue. Reste : où se place la validation « méthodologique » des protocoles ? |
| M4 | Liste des types d'entrées | V0.5 § 10.1 : 21 types sans codes. | § 4 : E01 à E21, avec codes et définitions. | Cohérent. Les codes deviennent l'identifiant stable. |
| M5 | Relations entre entrées | V0.5 § 10.1 : liste OUVERTE (Q-MET-4). | Annexe B en exige, sans liste. | Q-MET-4 reste ouverte. La liste du prototype est marquée « proposition de Claude ». |
| M6 | Axes de recherche du corpus | V0.6 § 10.6 : sémantique, chronologique, thématique, relationnelle. | § 13.1 ajoute **épistémologique** (par catégorie et statut). | Ajout cohérent ; à prévoir dans la recherche (voir § 3). |
| M7 | Contrôle des sources par le sujet | V0.6 : « ce que l'IA a lu » affiché. | § 13.2 : le sujet peut **signaler une source omise, demander une recherche complémentaire, contester la sélection** ; l'IA ne doit jamais prétendre avoir lu tout le corpus. | Nouveau droit. Intégré au prototype. |
| M8 | Raisonnement et domaines | Absents de la V0.5. | § 3 (trois domaines de connaissance) et § 5 (six modes de raisonnement). | Nouveaux. Configurés, non exploités par l'application (voir § 3). |
| M9 | Références scientifiques | V0.5 § 4 règle 5 : contradictions « étayées par des références ». | § 12 : dix champs par référence, huit natures de source, interdiction d'inventer une référence. | Exigence forte : interdire l'invention suppose un mécanisme de vérification (voir R4). |

### D — Confrontation avec les décisions D26 à D34

| Décision | Constat |
| --- | --- |
| D26 corpus longitudinal | Conforme : CORE-001 art. 18 et CORE-002 § 13 reprennent les quatre opérations distinctes (accès, recherche, transmission, conservation). |
| D27 neuf zones | Pas de divergence. |
| D28 chiffrement | Hors du champ des deux textes (renvoi à CORE-011). |
| D29 fournisseurs d'IA | Conforme : CORE-001 art. 13 interdit l'entraînement et le profilage commercial. |
| **D30 aucun accès général** | **Élargi** : CORE-001 art. 13 vise « administrateurs, développeurs **et dirigeants** ». La direction du projet (Joseph compris) n'a donc aucun droit général de consultation. La matrice d'accès n'a pas de rôle « direction » : à ajouter explicitement, avec « aucun accès aux contenus ». |
| D31 notes cliniques | Pas de divergence. CORE-002 § 13 cite « les avis thérapeutiques accessibles » dans le corpus mobilisable, pas les notes. |
| D32 CORE-011 | Conforme : les deux textes renvoient à CORE-011 pour le traitement des données. Le tableau des documents (D24) doit faire figurer CORE-011. |
| D33 indépendance épistémologique | Conforme et précisé : CORE-002 § 15.2 donne six motifs de contestation et trois interdits (modifier l'avis, retirer la validation, substituer une prescription). L'annexe B demande un **mécanisme de documentation des divergences** : non construit. |
| D34 avis historiques | Conforme : CORE-001 art. 12 et CORE-002 § 15.1. |

### A — Point d'articulation avec la matrice d'accès

**A1.** CORE-001 art. 11 donne au professionnel le pouvoir de « modifier le parcours, suspendre certains
exercices ou proposer une orientation différente ». La matrice d'accès ne lui donne sur la zone pédagogique (Z3)
qu'une lecture de ce qui a été partagé. Il manque une permission « agir sur le parcours ».
**Question nouvelle Q-MET-10** : cette action exige-t-elle l'accord du participant, et en modalité autonome
aussi ?

## 3. Classement des dispositions

### Déjà implémentées dans le prototype (avant ce dépôt)

- L'IA ne valide, ne renouvelle ni ne maintient aucun avis (CORE-001 art. 10 et 12) : le bouton « Faire valider
  par l'IA » est refusé par la règle d'accès, pas par une consigne.
- Le sujet accepte ou refuse chaque élément proposé ; rien n'entre dans son manuel sans lui (art. 2).
- Distinction lus / transmis et pseudonymisation de ce qui part vers le fournisseur (art. 18, § 13.1).
- Sources originales consultables depuis chaque élément (§ 13).
- Partages révocables, consentements par finalité, journal des accès (art. 13).
- Aucun rôle technique n'accède aux contenus (art. 13 ; voir D30 pour la direction).
- Avis attribué, daté, avec périmètre, réserves et date de réexamen (art. 12).
- Exercice de l'Academy (art. 4).

### Intégrées au prototype aujourd'hui

- Catégories E01 à E21 et 12 statuts, lus depuis la configuration ; le cas fictif est contrôlé contre eux.
- N0 à N5 avec les définitions de CORE-002 ; N5 après toute issue de réexamen (maintenu, modifié, retiré).
- Les trois systèmes de validation, affichés là où ils s'appliquent (exercice = formatif, Auditeur = épistémologique,
  PVT = clinique).
- « Sources mobilisées : 3 sur 12 », avec la mention que l'IA n'a pas tout lu ; signaler une source omise ;
  contester la sélection (enregistré dans le journal ; la nouvelle analyse est simulée).
- Traçabilité de la séance : agent, protocole, modèle (« aucun, scénario »), version du référentiel.
- Avis retiré ou modifié affiché comme « historique, n'est plus en vigueur ».
- Texte intégral des documents consultable dans l'écran MAAT Core.

### À reporter (après vendredi), par ordre de priorité proposé

| # | Disposition | Pourquoi plus tard |
| --- | --- | --- |
| R1 | Mécanisme de documentation des divergences épistémologiques (annexe B, D33) : l'IA conteste un avis, le professionnel répond, tout reste tracé. | Demande une entité et un circuit avec le professionnel. |
| R2 | Recherche épistémologique dans le corpus (par catégorie et statut, § 13.1) et recherche complémentaire réellement relancée (§ 13.2). | Demande l'IA en direct ou un index. |
| R3 | Versionnement complet des productions (historique de chaque modification, § 14-15) dans la base, avec respect des droits de rectification et d'effacement. | Architecture de la base cible. |
| R4 | Fiche de référence scientifique (dix champs, § 12) et vérification qu'une référence existe avant de l'afficher. | Demande une source vérifiable (base bibliographique) ; même principe que la vérification mécanique déjà faite dans Cursus. |
| R5 | Permission « agir sur le parcours » pour le professionnel (A1, Q-MET-10). | Décision méthodologique et clinique d'abord. |
| R6 | Modes de raisonnement (§ 5) et domaines de connaissance (§ 3) dans l'Academy et les sorties des agents. | Contenu pédagogique à écrire (CORE-008). |
| R7 | Les 18 obligations des agents (§ 16) traduites en jeu d'essai automatique (V0.5 § 15). | Demande l'IA en direct. |
| R8 | Évaluation scientifique (CORE-001 art. 15) et gouvernance clinique (art. 14). | Relèvent de CORE-006 / CORE-010 à venir. |

## 4. Questions nouvelles (à ajouter à MAAT_OPEN_QUESTIONS.md)

- **Q-MET-9** — Table d'applicabilité des 12 statuts aux 21 catégories (CORE-002 § 6).
- **Q-MET-10** — Pouvoir du professionnel de modifier le parcours ou suspendre des exercices (CORE-001 art. 11) :
  accord du participant requis ? valable en modalité autonome ?
- **Q-MET-11** — Correction « Contradit » → « Contredit » (CORE-002 § 6), en V0.1.2.
- **Q-PRIV** (pour le fil RGPD) — Rôle « direction du projet » dans la matrice d'accès, sans accès aux contenus
  (CORE-001 art. 13).

## 5. Ce qui n'a pas été vérifié

- Le rendu des deux textes a été contrôlé dans l'écran MAAT Core, pas relu ligne par ligne à l'écran. La fidélité
  du dépôt a été contrôlée par comparaison automatique avec le texte reçu (identique au caractère près).
- Aucune de ces dispositions n'est testée avec une IA réelle : la démonstration fonctionne sans IA.
