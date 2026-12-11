# MAAT — L'écosystème : composantes, modules et circulation

Version 0.2.1 · 11/12/2026 (intègre les deux réponses d'Eunovia du 11/12) · Rédaction : Claude · **Proposition d'organisation, non validée.**
Sources : V0.5 § 2, § 8.9–8.12, § 9 ; addendum V0.4 (consolidé dans la V0.5) ; registre des décisions D1–D34 ;
maat/privacy/ (zones Z1–Z9, flux F1–F17) ; proposition d'organisation d'Eunovia du 11/12/2026 ; description des
composantes par Joseph du 11/12/2026. Ce document **ne modifie pas** la V0.5 : il en propose une révision du § 2,
à valider (§ 6).

## 1. Ce que ce document règle

MAAT est un **écosystème** et non une application unique : MAAT App n'en est qu'une partie. Ce document donne,
pour chaque composante et chaque module, la même grille (finalité, pour qui, ce qu'on y fait, rôle de l'IA, données,
garde-fous, liens), puis la circulation des informations entre eux et le filtre qui s'applique à chaque passage.

Organisation retenue comme hypothèse de travail (Eunovia, 11/12, complétée par Claude) :

```
                         MAAT CORE — référentiel conceptuel, méthodologique et éthique (lecture seule)
                                                  │
     ┌──────────────┬──────────────────┬──────────┴──────────┬──────────────────────────┬──────────────┐
  MAAT Book      MAAT App         MAAT Academy             MAAT Pro                  MAAT Research
                                  └ Academy Pro [1]        ├ Clinical [2]
                                                           └ Supervision [2]
  ═══════════════════════ MAAT Agents : registre commun, transversal [2] ═══════════════════════════════
      (au service de l'App, d'Academy et de Pro ; chaque agent ne lit que les données de la composante où il agit)

  [1] prévue en V0.4, absente de la proposition du 11/12 — rattachement à Academy proposé par Claude
  [2] position proposée le 11/12, non validée
```

## 2. Avis sur la proposition d'Eunovia

**Concorde avec la V0.5** : Book, App, Academy, Pro et Research sont des composantes distinctes (V0.5 § 2) ; « écosystème »
plutôt qu'« application » (V0.5 : l'App est « le cœur opérationnel de l'écosystème ») ; Agents transversal (D12, registre
et orchestrateur ; les agents de la démo servent déjà App, Academy et Pro) ; Clinical rattaché à Pro (V0.5 § 2 les
réunit déjà, « Pro / Clinical », à titre provisoire).

**À compléter ou trancher** :
1. **Academy Pro manque.** Prévue par la V0.4 (formation des psychologues avant toute intervention, gouvernance
   clinique § 4). Proposition : module d'Academy (même moteur pédagogique, contenus dans Core), réservé aux
   professionnels vérifiés.
2. **Supervision dans Pro est nouveau** (composante à part dans la V0.4). Défendable (mêmes utilisateurs, mêmes
   profils vérifiés, même journalisation), à condition de garder la zone Z7 distincte et le rôle de superviseur
   distinct du référent. La description de Joseph (« espace collaboratif… confronter leurs observations ») couvre aussi
   l'**intervision entre pairs**, que la V0.5 § 8.11 ne prévoit pas (elle ne parle que d'un superviseur) : à préciser.
3. **« Transversal » ne veut pas dire « une IA qui voit tout ».** Les agents partagent un registre, des règles et des
   protocoles versionnés, mais chacun ne lit que ce que la composante où il agit lui ouvre : notes cliniques exclues
   du corpus IA du participant par défaut (D31), supervision et recherche hors corpus (flux F11, F12).
4. Eunovia n'avait pas l'addendum V0.4 : la confrontation est faite ici, sur la V0.5 qui le consolide.

**Réponse d'Eunovia (11/12), intégrée** : grille à dix rubriques ; agents décrits selon trois axes indépendants
(fonction, angle de lecture, périmètre informationnel) ; Supervision intégrée à Pro **sans fusion des données** (rien
n'est réinjecté dans le dossier du participant ni accessible à ses agents) ; partage en supervision en quatre étapes
(sélection, pseudonymisation automatique, relecture et validation par le professionnel, partage encadré) — la relecture
humaine ne rend pas les données anonymes. Academy Pro forme les professionnels ; Pro leur fournit leur environnement
de travail.

**Précision à maintenir (D26, confirmé le 10/12)** : le corpus du participant est unifié et ses agents ne sont pas
cloisonnés entre eux. Le cloisonnement vaut **entre composantes** (App, Clinical, Supervision, Research), pas entre
agents d'un même participant. La formule d'Eunovia « les informations auxquelles **son rôle**, sa composante et les
autorisations lui donnent accès » est à lire dans ce sens : dans l'App, le rôle d'un agent ne restreint pas son accès
au corpus autorisé du participant.

## 3. Fiches par composante et par module

Grille commune à dix rubriques (élargie le 11/12 à la demande d'Eunovia) : position, finalité, pour qui, ce qu'on y fait, rôle de l'IA (fait / ne fait jamais), données, garde-fous, **dépendances**, **circulations interdites**, **critères avant mise en service**, liens.

### MAAT Core

- **Position** : Position validée — Socle commun — V0.5 § 2 et § 11, D3, D24, D25
- **Finalité** : Définir la méthode : principes, catégories épistémologiques, niveaux N0–N5, dimensions, protocoles, consignes des agents, contenus de formation. Référentiel versionné, indépendant du code et des fournisseurs d’IA.
- **Pour qui** : Auteurs de la méthode (Joseph, Eunovia), contribution clinique éventuelle (Suzanne) ; lu par toutes les autres composantes.
- **Ce qu'on y fait** :
  - Rédiger et versionner les documents CORE-001 à 011
  - Publier une version étiquetée après validation
  - Tracer quelle version de Core a servi à chaque production
- **Rôle de l'IA — ce qu'elle fait** :
  - Rien en production : Core est écrit et validé par des humains
- **Ce qu'elle ne fait jamais** :
  - Modifier Core
  - Publier une version
- **Données mobilisées** : Aucune donnée personnelle. Textes de méthode et cas fictifs seulement.
- **Garde-fous** :
  - Lecture seule pour l’App, Academy, Pro et les agents (D25)
  - Publication par version validée, empreinte de contrôle
- **Dépend de** :
  - Aucune : socle de toutes les autres composantes
- **Circulations interdites** : aucune propre (voir § 5)
- **Critères avant mise en service réelle** :
  - Chaque document validé par Joseph (S), Claude (I), Suzanne (C) pour sa partie clinique
  - Manifeste de version contrôlé, empreintes vérifiées
- **Liens** : E1, E2, E3, E4, E14 (§ 4)

### MAAT Book

- **Position** : Position validée — Composante autonome — V0.1 § 2, V0.5 § 2
- **Finalité** : Exposer la méthode sous forme d’ouvrage de référence : fondements théoriques, méthodologie, limites.
- **Pour qui** : Grand public, participants, professionnels, formateurs.
- **Ce qu'on y fait** :
  - Lire la méthode de façon suivie, hors de l’application
  - Citer une version précise de la méthode
- **Rôle de l'IA — ce qu'elle fait** :
  - Éventuellement aider à la rédaction, sous contrôle des auteurs
- **Ce qu'elle ne fait jamais** :
  - Publier un contenu non relu par les auteurs
- **Données mobilisées** : Aucune donnée personnelle.
- **Garde-fous** :
  - Dérivé de Core : en cas d’écart, Core fait foi
  - Chaque édition indique la version de Core dont elle découle
- **Dépend de** :
  - Core (version citée)
- **Circulations interdites** : aucune propre (voir § 5)
- **Critères avant mise en service réelle** :
  - Relecture par les auteurs ; conformité à la version de Core citée
- **Liens** : E1, E5 (§ 4)

### MAAT App

- **Position** : Position validée — Composante autonome, cœur opérationnel — V0.5 § 2, § 8
- **Finalité** : Permettre à chacun d’appliquer la méthode à sa propre expérience et de construire son manuel personnel de fonctionnement.
- **Pour qui** : Participants, en modalité Découverte, Autonomie ou Thérapeutique (D23, proposée).
- **Ce qu'on y fait** :
  - Journal et entretiens (écrits ou dictés)
  - Séances d’auto-analyse : distinguer faits, émotions, interprétations, croyances, hypothèses
  - Registre d’hypothèses, regards croisés, mémoire longitudinale
  - Manuel personnel
  - Décider de ce qu’on partage, avec qui, jusqu’à quand
- **Rôle de l'IA — ce qu'elle fait** :
  - Questionner, structurer, proposer des hypothèses (jusqu’à N3)
  - Relier des passages de dates différentes en citant ses sources
- **Ce qu'elle ne fait jamais** :
  - Poser un diagnostic
  - Produire un avis thérapeutique (N4–N5)
  - Inscrire quoi que ce soit au manuel sans l’accord du participant
  - Franchir un carrefour clinique
- **Données mobilisées** : Z2 journal et conversations, Z3 parcours pédagogique, Z4 hypothèses et manuel : le corpus personnel du participant.
- **Garde-fous** :
  - Le participant reste souverain : accepter, modifier, refuser
  - Texte original conservé à part des analyses
  - « Ce que l’IA a lu » consultable (D26)
  - Vigilance et orientation vers une aide humaine
- **Dépend de** :
  - Core (protocoles, niveaux)
  - Agents (registre, orchestrateur)
  - Academy (parcours pédagogique, facultatif)
- **Circulations interdites** : Supervision → MAAT App ; MAAT Research → MAAT App ; MAAT App → MAAT Academy ; MAAT App → Supervision (§ 5)
- **Critères avant mise en service réelle** :
  - Hébergement UE et chiffrement des champs sensibles (D5, D6, D28)
  - Fournisseur d’IA sans entraînement ni conservation indue (D29)
  - Protocole de crise (D7)
  - Examen juridique avant tout usage réel (Q-JUR-1)
- **Liens** : E2, E6, E7, E8, E9, E12 (§ 4)

### MAAT Academy

- **Position** : Position validée — Composante autonome — V0.5 § 8.9 ; élargissement aux approches thérapeutiques à valider
- **Finalité** : Apprendre la méthode et, si l’élargissement est retenu, découvrir les approches psychologiques et thérapeutiques, leurs fondements, leurs complémentarités et leurs limites.
- **Pour qui** : Participants et public intéressé.
- **Ce qu'on y fait** :
  - Modules, capsules, exercices, études de cas fictifs
  - Évaluations formatives et suivi de progression
- **Rôle de l'IA — ce qu'elle fait** :
  - Agent Formateur : expliquer, proposer des exercices, évaluer une compétence (carrefours formatifs)
- **Ce qu'elle ne fait jamais** :
  - Recommander une thérapie à une personne précise
  - Présenter une approche comme scientifiquement validée sans source
- **Données mobilisées** : Z3 parcours pédagogique personnel ; contenus issus de Core.
- **Garde-fous** :
  - Contenus créés et versionnés dans Core, pas dans le code
  - Statistiques de contenu agrégées seulement
- **Dépend de** :
  - Core (modules)
  - Book (contenus pédagogiques)
  - Agents (Formateur)
- **Circulations interdites** : MAAT App → MAAT Academy (§ 5)
- **Critères avant mise en service réelle** :
  - Modules relus et validés dans Core ; sources citées pour toute approche présentée
- **Liens** : E4, E5, E6 (§ 4)

### Academy Pro (module de MAAT Academy)

- **Position** : ABSENTE de la proposition du 11/12 (prévue en V0.4) — Prévue par la V0.4 ; absente de la proposition du 11/12 ; rattachement à Academy proposé par Claude
- **Finalité** : Former les psychologues et professionnels à la méthode et à l’outil avant toute intervention dans Pro.
- **Pour qui** : Professionnels qualifiés au profil vérifié.
- **Ce qu'on y fait** :
  - Modules sur les niveaux N0–N5, le PVT, les carrefours, la lecture d’un dossier préparé par l’IA
  - Cas fictifs commentés
- **Rôle de l'IA — ce qu'elle fait** :
  - Agent Formateur, sur cas fictifs uniquement
- **Ce qu'elle ne fait jamais** :
  - Utiliser des cas réels de participants
- **Données mobilisées** : Profil professionnel et progression ; aucune donnée de participant.
- **Garde-fous** :
  - Formation suivie = condition d’accès au rôle de référent (proposition)
- **Dépend de** :
  - Academy (moteur pédagogique)
  - Core (protocoles cliniques)
- **Circulations interdites** : aucune propre (voir § 5)
- **Critères avant mise en service réelle** :
  - Contenus validés cliniquement (Suzanne ou professionnels qualifiés)
  - Vérification du profil professionnel
- **Liens** : E11 (§ 4)

### MAAT Pro

- **Position** : Position validée — Composante autonome — D8 (principe validé), V0.5 § 8.10
- **Finalité** : Environnement des professionnels : examiner ce qui leur est partagé, tenir les carrefours, formuler et réviser des avis tracés.
- **Pour qui** : Psychologues et professionnels qualifiés au profil vérifié ; superviseurs.
- **Ce qu'on y fait** :
  - Porte les modules Clinical et Supervision
- **Rôle de l'IA — ce qu'elle fait** :
  - Voir les modules
- **Ce qu'elle ne fait jamais** :
  - Attribuer, renouveler ou retirer une validation
- **Données mobilisées** : Voir les modules : Z5, Z6, Z7.
- **Garde-fous** :
  - Jamais d’accès automatique intégral à un participant
  - Observations du professionnel identifiables et distinctes de celles de l’IA et du participant
  - Authentification renforcée
- **Dépend de** :
  - App (partages du participant)
  - Academy Pro (formation des professionnels)
  - Core (protocoles)
- **Circulations interdites** : aucune propre (voir § 5)
- **Critères avant mise en service réelle** :
  - Validation clinique et déontologique des protocoles
  - Profils professionnels vérifiés
  - Authentification renforcée
- **Liens** : E11 (§ 4)

### Clinical (module de MAAT Pro)

- **Position** : PROPOSÉE, non validée — Module de Pro — proposition d’Eunovia (11/12), cohérente avec V0.5 § 2 « Pro / Clinical » (provisoire)
- **Finalité** : Articuler l’auto-analyse et l’accompagnement individuel : préparer les séances, tenir les carrefours C0–C5, appliquer le PVT, suivre le cheminement.
- **Pour qui** : Le psychologue référent et le participant qui l’a choisi. Côté participant, la préparation et le partage se font depuis l’App.
- **Ce qu'on y fait** :
  - Lire le dossier préparatoire (N1–N3, sources citées)
  - Revue de carrefour
  - Avis thérapeutique N4, réévaluation N5
  - Notes cliniques du professionnel
- **Rôle de l'IA — ce qu'elle fait** :
  - Agent Préparateur : rassembler un dossier N1–N3 avec sources
  - Proposer une réévaluation
  - Contester de façon argumentée les fondements d’un avis (D33)
- **Ce qu'elle ne fait jamais** :
  - Écrire une revue clinique
  - Changer le statut d’un avis
  - Lire les notes cliniques (par défaut, D31)
- **Données mobilisées** : Z5 notes cliniques, Z6 avis thérapeutiques ; lecture de ce que le participant a partagé (Z2, Z4).
- **Garde-fous** :
  - Partage décidé par le participant : finalité, durée, révocable, journalisé
  - Blocage des carrefours par les droits en base, pas par une consigne
  - Chaque lecture visible du participant
- **Dépend de** :
  - App (partage décidé par le participant)
  - Agents (Préparateur)
  - Academy Pro
- **Circulations interdites** : aucune propre (voir § 5)
- **Critères avant mise en service réelle** :
  - Carrefours bloqués par les droits en base, testés
  - PVT validé cliniquement
  - Cadre juridique du dossier patient (droit belge)
- **Liens** : E8, E9, E10, E13 (§ 4)

### Supervision (module de MAAT Pro)

- **Position** : PROPOSÉE, non validée — Module de Pro — proposition d’Eunovia (11/12) ; composante à part dans la V0.4. Supervision et intervision entre pairs à distinguer
- **Finalité** : Permettre aux professionnels de confronter observations, hypothèses et pratiques sur des cas, dans le respect du secret professionnel.
- **Pour qui** : Psychologues, superviseurs, pairs (intervision à préciser).
- **Ce qu'on y fait** :
  - Partage en quatre étapes : 1. sélection des informations communicables ; 2. pseudonymisation automatique ; 3. relecture et validation par le professionnel ; 4. partage soumis aux autorisations et au cadre juridique
  - Commenter, confronter des hypothèses de travail
- **Rôle de l'IA — ce qu'elle fait** :
  - Proposer une pseudonymisation (noms, lieux, dates, tiers) que le professionnel relit et corrige
  - Signaler les éléments encore identifiants
- **Ce qu'elle ne fait jamais** :
  - Garantir une anonymisation
  - Envoyer un cas sans validation du professionnel
  - Lire ou résumer des échanges de supervision pour le participant
- **Données mobilisées** : Z7 : cas pseudonymisés et revues. Données toujours personnelles au sens du RGPD.
- **Garde-fous** :
  - Pseudonymisation par défaut, relue par le professionnel
  - Participant informé (consentement C4, modalités à définir)
  - Aucun accès du superviseur au participant
  - Intégré à Pro sans fusion des données : rien ne revient dans le dossier du participant ni ne devient accessible à ses agents
  - La relecture humaine ne rend pas les données anonymes
- **Dépend de** :
  - Clinical (cas soumis par le professionnel)
- **Circulations interdites** : Supervision → MAAT App ; Supervision → MAAT Agents ; MAAT App → Supervision (§ 5)
- **Critères avant mise en service réelle** :
  - Base juridique du secret partagé (juriste)
  - Information ou consentement du participant fixé (Q-ECO-4)
  - Contrôle de pseudonymisation éprouvé sur cas fictifs
- **Liens** : E10 (§ 4)

### MAAT Research

- **Position** : Position validée — Composante autonome — V0.1 § 2 (dispositif d’évaluation), V0.4, V0.5 § 8.12
- **Finalité** : Évaluer la méthode (pertinence, utilité, effets indésirables) et faire évoluer les connaissances, dans un cadre de recherche distinct.
- **Pour qui** : Chercheurs, comité d’éthique ; participants volontaires.
- **Ce qu'on y fait** :
  - Évaluations par les participants
  - Études sur extractions pseudonymisées ou anonymisées
  - Propositions de révision de Core
- **Rôle de l'IA — ce qu'elle fait** :
  - Éventuellement assister l’analyse statistique, dans l’environnement de recherche
- **Ce qu'elle ne fait jamais** :
  - Accéder à la base de production
- **Données mobilisées** : Z8, séparée physiquement de la production.
- **Garde-fous** :
  - Consentement distinct et retirable
  - Avis éthique
  - Aucune efficacité revendiquée avant évaluation
- **Dépend de** :
  - App et Pro (extractions consenties)
  - Core (protocoles d’évaluation)
- **Circulations interdites** : MAAT Research → MAAT App (§ 5)
- **Critères avant mise en service réelle** :
  - Avis d’un comité d’éthique
  - Consentement distinct
  - Environnement séparé physiquement de la production
- **Liens** : E12, E13, E14 (§ 4)

### MAAT Agents

- **Position** : PROPOSÉE, non validée — Fonction transversale — proposition d’Eunovia (11/12), cohérente avec D12 (registre + orchestrateur)
- **Finalité** : Fournir des assistants IA spécialisés, décrits dans un registre versionné, au service de l’App, d’Academy et de Pro.
- **Pour qui** : Utilisés par les participants et les professionnels ; configurés dans Core.
- **Ce qu'on y fait** :
  - Registre : mission, périmètre, corpus, protocoles, limites, critères d’orientation
  - Orchestration côté serveur selon le parcours
- **Rôle de l'IA — ce qu'elle fait** :
  - Accompagnateur, Auditeur épistémologique, Explorateur d’options, Regards croisés, Formateur, Préparateur de dossier, Vigilance, Synthétiseur
- **Ce qu'elle ne fait jamais** :
  - Dépasser N3
  - Lire une zone que la composante où il agit ne lui ouvre pas (notes cliniques, supervision, recherche)
  - Servir à entraîner un modèle (D29)
- **Données mobilisées** : Aucune donnée propre. Dans l’App, tous les agents d’un même participant lisent son corpus unifié autorisé (D26, pas de cloisonnement entre eux) ; le cloisonnement s’applique ENTRE composantes : App, Clinical, Supervision, Research.
- **Garde-fous** :
  - Trois axes indépendants : fonction (que fait-il ?), angle de lecture (sous quel éclairage ?), périmètre informationnel (à quelles données ?)
  - Transversal par le registre, cloisonné par composante (D26, D31)
  - Registre de transmission vers le fournisseur (Z9)
- **Dépend de** :
  - Core (consignes, protocoles, angles de lecture)
  - Composante hôte (données autorisées)
- **Trois axes indépendants** :
  - *Fonction* (Que doit-il faire ?) : Formateur, Accompagnateur, Auditeur épistémologique, Préparateur de dossier, Vigilance
  - *Angle de lecture* (Sous quel éclairage examine-t-il la situation ?) : Dimensions définies par Core (liste à harmoniser : 7 dans la proposition, 13 en V0.5 § 5)
  - *Périmètre informationnel* (À quelles données peut-il accéder ?) : Celles de la composante où il agit et que les autorisations ouvrent ; corpus unifié du participant dans l’App (D26)
- **Circulations interdites** : Supervision → MAAT Agents (§ 5)
- **Critères avant mise en service réelle** :
  - Chaque agent : mission, limites, critères d’orientation versionnés et validés
  - Tests de non-dépassement de N3 et de cloisonnement entre composantes
- **Liens** : E3, E7 (§ 4)

## 4. Circulation entre les composantes

Chaque passage indique ce qui passe et le filtre qui s'applique. Les références F renvoient à
maat/privacy/MAAT_DATA_FLOW_MAP.md, les zones Z à MAAT_GDPR_COMPLIANCE.md § 2.


| N° | De → vers | Ce qui passe | Filtre | Données personnelles | Référence |
| --- | --- | --- | --- | --- | --- |
| E1 | MAAT Core → MAAT Book | Texte de la méthode | Rédaction dérivée ; l’édition cite la version de Core | Non | V0.5 § 2 |
| E2 | MAAT Core → MAAT App | Protocoles, catégories, niveaux, dimensions | Lecture seule d’une version publiée et validée | Non | D25 |
| E3 | MAAT Core → MAAT Agents | Consignes et protocoles des agents | Lecture seule, version tracée dans chaque production | Non | D12, D25 |
| E4 | MAAT Core → MAAT Academy | Modules de formation | Contenus versionnés dans Core | Non | V0.5 § 8.9 |
| E5 | MAAT Book → MAAT Academy | Chapitres repris à des fins pédagogiques | Aucun | Non | Proposition du 11/12 |
| E6 | MAAT Academy → MAAT App | Progression et productions d’exercices | Reste dans l’espace du participant (Z3) | Oui | V0.5 § 10.6 |
| E7 | MAAT App → MAAT Agents | Corpus personnel autorisé | Minimisation à la transmission ; aucun entraînement ; registre de transmission | Oui | D26, D29 |
| E8 | MAAT App → Clinical | Ce que le participant choisit de partager ; dossier préparatoire N1–N3 | Accord du participant : destinataire, finalité, durée ; révocable ; journalisé | Oui | F7, F8 |
| E9 | Clinical → MAAT App | Avis N4/N5 partagé au participant | Statut explicite (en vigueur, révisé, retiré) ; notes cliniques exclues | Oui | F10, D31, D34 |
| E10 | Clinical → Supervision | Cas soumis | Extraits choisis par le professionnel, pseudonymisés puis relus ; participant informé | Oui | F11, consentement C4 |
| E11 | Academy Pro → MAAT Pro | Attestation de formation | Condition d’accès au rôle de référent (proposition) | Oui | Gouvernance clinique § 4 |
| E12 | MAAT App → MAAT Research | Évaluations et extractions | Consentement distinct ; pseudonymisation ou anonymisation ; environnement séparé | Oui | F12 |
| E13 | Clinical → MAAT Research | Extractions cliniques | Mêmes conditions + avis éthique ; à préciser avec un juriste | Oui | F12 |
| E14 | MAAT Research → MAAT Core | Résultats agrégés, propositions de révision | Aucune donnée de cas ; révision validée par Joseph, Eunovia, Suzanne selon le domaine | Non | V0.5 § 8.12 |

## 5. Ce qui ne circule jamais

- **Supervision → MAAT App** : Les échanges de supervision ne reviennent jamais dans l’espace du participant.
- **Supervision → MAAT Agents** : Aucun agent ne lit la supervision (Z7 hors corpus).
- **MAAT Research → MAAT App** : Aucune donnée de recherche ne retourne en production.
- **MAAT App → MAAT Academy** : Les contenus personnels ne nourrissent pas les contenus de formation (statistiques agrégées seulement).
- **MAAT App → Supervision** : Un cas n’est soumis que par le professionnel, jamais directement depuis l’App.

Contrôlé automatiquement dans la démo (`tests/ecosysteme.test.ts`) : aucun flux ne contredit ces interdictions, rien
ne sort de la supervision, tout flux vers la recherche exige un consentement distinct.

## 6. Incohérences relevées et décisions à prendre

| # | Constat | Avec | Proposition |
| --- | --- | --- | --- |
| I1 | Supervision « automatiquement anonymisée par l'application » (description de Joseph) | V0.5 § 8.11, F11, gouvernance des données cliniques § 5 : **pseudonymisation par défaut** ; les données restent personnelles (RGPD) | Écrire : « pseudonymisées automatiquement, puis relues et validées par le professionnel avant tout partage ». Ne jamais promettre l'anonymisation. |
| I2 | Academy Pro absente | V0.4, V0.5 § 2 et § 8.9, gouvernance clinique § 4 | Module d'Academy (D35 proposée) |
| I3 | Supervision module de Pro | V0.4 (composante à part) ; V0.5 § 2 (ligne distincte) | À décider (D36 proposée), Z7 et rôle de superviseur inchangés |
| I4 | Clinical module de Pro | V0.5 § 2 « Pro / Clinical » [PROVISOIRE] ; D8 (Pro = examen, validation, réévaluation, traçabilité des avis) | Compatible : le PVT et les avis restent dans Clinical, donc dans Pro (D37 proposée). Côté participant, préparation et partage se font depuis l'App. |
| I5 | Agents classés par **dimension** ; puis « sept dimensions définies par Core » (Eunovia, 11/12) (cognitive, émotionnelle, corporelle, relationnelle, existentielle, comportementale, axiologique) | V0.5 § 9 et registre CORE-005 : agents par **fonction** ; V0.5 § 5 : 13 dimensions, dont les libellés ne coïncident pas (pas de « comportementale », « axiologique » ≈ « valeurs ») | Retenu par Eunovia : agents par fonction, dimensions = angles de lecture. **Reste à harmoniser** : Core (V0.5 § 5) en définit 13, pas 7 ; aucun CORE-0xx ne fixe encore la liste de sept (Q-ECO-1). |
| I6 | Core décrit comme ce qui « permet de distinguer les faits, les émotions… » | V0.5 § 11, D3, D25 : Core = référentiel en lecture seule | Core **définit** la méthode ; l'App la **met en pratique**. |
| I7 | Academy élargie aux « approches psychologiques et thérapeutiques » | V0.5 § 8.9 : formation à la méthode ; D1 : aucune efficacité revendiquée | Élargissement possible, à valider ; présenter les approches avec leurs sources, sans recommander une thérapie à une personne (Q-ECO-2). |
| I8 | Liste de cinq composantes (Core, Academy, Agents, Clinical, Supervision) | V0.5 § 2 : neuf entrées ; omet App, Book, Pro, Research | Corrigé par la proposition d'Eunovia et ce document. |
| I9 | Supervision : « consentement des personnes accompagnées » | Consentement C4 « à définir [CLINIQUE] » ; gouvernance des données cliniques § 5 : « information du participant » | Information ou consentement : à trancher avec Suzanne et un juriste (base du secret partagé en droit belge). |
| I10 | « Cloisonnement des agents » (Eunovia) | D26 : agents d'un même participant non cloisonnés | Cloisonnement entre composantes seulement (fiche Agents) |

Décisions proposées, numérotées à la suite du registre (dernière inscrite : D34) ; non inscrites tant que Joseph ne les a pas validées explicitement (la réponse d'Eunovia du 11/12 les préconise, ce n'est pas encore une validation) :

- **D35** — Academy Pro = module d'Academy, réservé aux professionnels vérifiés. *Validation : Joseph (S), Claude (I), Suzanne (C).*
- **D36** — Supervision = module de Pro ; zone Z7 et rôle de superviseur distincts maintenus ; intervision entre pairs à préciser. *S, I, C.*
- **D37** — Clinical = module de Pro, seul lieu des carrefours cliniques et des avis N4–N5 (prolonge D8). *S, I, C.*
- **D38** — Agents = fonction transversale : registre commun, accès aux données cloisonné par composante (prolonge D12, D26, D31). *S, I.*
- **D39** — Révision du § 2 de la V0.5 selon ce document (cinq composantes autonomes + socle + modules + transversal). *S, I.*

**Avis d'Eunovia sur la V0.2 (11/12)** : organisation approuvée, avis favorable sur D35–D39 sous réserve des validations
prévues ; la V0.2 devient la proposition architecturale commune, la V0.5 restant la référence tant que ces décisions ne
sont pas validées formellement. Sur les questions : Q-ECO-1 — maintien des **treize** dimensions de la V0.5 (proposition
de sept retirée) ; Q-ECO-2 — élargissement d'Academy aux approches psychologiques et thérapeutiques, avec leurs fondements,
leur niveau de validation scientifique et leurs limites ; Q-ECO-3 — supervision **et** intervision, modalités distinguées ;
Q-ECO-4 — décision après examen clinique, déontologique et juridique. Interprétation de D26 confirmée (corpus unifié dans
l'App, pas de cloisonnement entre les agents du participant, séparation stricte des zones entre composantes). Ces avis
relèvent de la conception ; les validations de Joseph (S), et de Suzanne (C) pour Q-ECO-3 et Q-ECO-4, restent requises.

Questions ouvertes (état initial) : **Q-ECO-1** liste des angles de lecture (7 ou 13 dimensions) ; **Q-ECO-2** périmètre d'Academy (méthode seule ou
panorama des approches) ; **Q-ECO-3** supervision seule ou aussi intervision ; **Q-ECO-4** information ou consentement du
participant pour la supervision (I9).

## 7. Formulation proposée pour le courrier à Suzanne

Eunovia a proposé le 11/12 un texte complet (« Du manuel à l'écosystème MAAT ») qui remplace ce paragraphe ; celui-ci reste comme vérification : le texte final doit dire « pseudonymisées puis relues », jamais « anonymisées ».

> MAAT est un écosystème organisé autour d'un référentiel commun, **MAAT Core**, qui définit la méthode. Cinq
> composantes en découlent : **MAAT Book** (l'ouvrage de référence), **MAAT App** (l'application d'auto-analyse où
> chacun construit son manuel de fonctionnement), **MAAT Academy** (la formation, avec un module **Academy Pro** pour
> les professionnels), **MAAT Pro** (l'environnement des professionnels) et **MAAT Research** (l'évaluation de la
> méthode). MAAT Pro comprend deux modules : **Clinical**, qui articule l'auto-analyse et l'accompagnement individuel
> (préparation des séances, carrefours cliniques, avis thérapeutiques que seul le professionnel formule), et
> **Supervision**, où les professionnels confrontent leurs observations sur des cas pseudonymisés automatiquement,
> puis relus et validés par eux avant tout partage. Des **assistants IA spécialisés** (MAAT Agents) servent ces
> composantes ; ils ne posent aucun diagnostic, ne formulent aucun avis thérapeutique et n'accèdent qu'aux données
> que chaque composante leur ouvre. Cette organisation est une proposition, que nous souhaiterions discuter avec vous.

## 8. Dans la démonstration

Écran 2 « L'écosystème MAAT » du dépôt maat-demo : schéma cliquable (bordure pleine = position validée, tiretée =
proposée, pointillée = absente de la proposition), fiche de chaque bloc, tableau des circulations, interdictions,
liens vers les écrans qui illustrent chaque composante. Données : `src/domain/ecosysteme.ts` (les fiches du § 3 et
les tableaux des § 4–5 en sont générés). Aucune donnée réelle, aucun appel d'IA.
