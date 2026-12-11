// Écosystème MAAT : composantes, modules et circulation des informations entre elles.
// Source : maat/specification/MAAT_ECOSYSTEME.md (11/12/2026). Proposition d'organisation
// d'Eunovia (11/12) confrontée à la V0.5 § 2 ; statuts explicites, rien n'est validé en silence.

export type Statut = 'valide' | 'propose' | 'non_valide'

export type Genre = 'socle' | 'composante' | 'module' | 'transversal'

export interface Fiche {
  id: string
  nom: string
  genre: Genre
  parent?: string // pour un module : la composante qui le porte
  statut: Statut // statut de sa POSITION dans l'architecture
  noteStatut: string
  finalite: string
  pourQui: string
  onYFait: string[]
  iaFait: string[]
  iaNeFaitJamais: string[]
  donnees: string
  gardeFous: string[]
  ecransDemo: string[] // identifiants d'écrans de la démo qui l'illustrent
  dependances: string[] // ce dont la composante a besoin pour fonctionner
  criteres: string[] // critères de validation avant mise en service réelle
}

export const FICHES: Fiche[] = [
  {
    id: 'core', nom: 'MAAT Core', genre: 'socle', statut: 'valide',
    noteStatut: 'Socle commun — V0.5 § 2 et § 11, D3, D24, D25',
    finalite: 'Définir la méthode : principes, catégories épistémologiques, niveaux N0–N5, dimensions, protocoles, consignes des agents, contenus de formation. Référentiel versionné, indépendant du code et des fournisseurs d’IA.',
    pourQui: 'Auteurs de la méthode (Joseph, Eunovia), validation clinique par un professionnel compétent (à désigner) ; lu par toutes les autres composantes.',
    onYFait: ['Rédiger et versionner les documents CORE-001 à 011', 'Publier une version étiquetée après validation', 'Tracer quelle version de Core a servi à chaque production'],
    iaFait: ['Rien en production : Core est écrit et validé par des humains'],
    iaNeFaitJamais: ['Modifier Core', 'Publier une version'],
    donnees: 'Aucune donnée personnelle. Textes de méthode et cas fictifs seulement.',
    gardeFous: ['Lecture seule pour l’App, Academy, Pro et les agents (D25)', 'Publication par version validée, empreinte de contrôle'],
    ecransDemo: ['core', 'moteur'],
    dependances: ["Aucune : socle de toutes les autres composantes"],
    criteres: ["Chaque document validé par Joseph (S), Claude (I), un professionnel compétent (C) pour sa partie clinique", "Manifeste de version contrôlé, empreintes vérifiées"],
  },
  {
    id: 'book', nom: 'MAAT Book', genre: 'composante', statut: 'valide',
    noteStatut: 'Composante autonome — V0.1 § 2, V0.5 § 2',
    finalite: 'Manuel d’AutoAnalyse Thérapeutique : exposer la méthode sous forme d’ouvrage de référence : fondements théoriques, méthodologie, limites.',
    pourQui: 'Grand public, participants, professionnels, formateurs.',
    onYFait: ['Lire la méthode de façon suivie, hors de l’application', 'Citer une version précise de la méthode'],
    iaFait: ['Éventuellement aider à la rédaction, sous contrôle des auteurs'],
    iaNeFaitJamais: ['Publier un contenu non relu par les auteurs'],
    donnees: 'Aucune donnée personnelle.',
    gardeFous: ['Dérivé de Core : en cas d’écart, Core fait foi', 'Chaque édition indique la version de Core dont elle découle'],
    ecransDemo: [],
    dependances: ["Core (version citée)"],
    criteres: ["Relecture par les auteurs ; conformité à la version de Core citée"],
  },
  {
    id: 'app', nom: 'MAAT App', genre: 'composante', statut: 'valide',
    noteStatut: 'Composante autonome, cœur opérationnel — V0.5 § 2, § 8',
    finalite: 'Permettre à chacun d’appliquer la méthode à sa propre expérience et de construire son manuel personnel de fonctionnement.',
    pourQui: 'Participants, en modalité Découverte, Autonomie ou Thérapeutique (D23, proposée).',
    onYFait: ['Journal et entretiens (écrits ou dictés)', 'Séances d’auto-analyse : distinguer faits, émotions, interprétations, croyances, hypothèses', 'Registre d’hypothèses, regards croisés, mémoire longitudinale', 'Manuel personnel', 'Décider de ce qu’on partage, avec qui, jusqu’à quand'],
    iaFait: ['Questionner, structurer, proposer des hypothèses (jusqu’à N3)', 'Relier des passages de dates différentes en citant ses sources'],
    iaNeFaitJamais: ['Poser un diagnostic', 'Produire un avis thérapeutique (N4–N5)', 'Inscrire quoi que ce soit au manuel sans l’accord du participant', 'Franchir un carrefour clinique'],
    donnees: 'Z2 journal et conversations, Z3 parcours pédagogique, Z4 hypothèses et manuel : le corpus personnel du participant.',
    gardeFous: ['Le participant reste souverain : accepter, modifier, refuser', 'Texte original conservé à part des analyses', '« Ce que l’IA a lu » consultable (D26)', 'Vigilance et orientation vers une aide humaine'],
    ecransDemo: ['seance', 'entretien', 'memoire', 'synthese', 'manuel', 'donnees'],
    dependances: ["Core (protocoles, niveaux)", "Agents (registre, orchestrateur)", "Academy (parcours pédagogique, facultatif)"],
    criteres: ["Hébergement UE et chiffrement des champs sensibles (D5, D6, D28)", "Fournisseur d’IA sans entraînement ni conservation indue (D29)", "Protocole de crise (D7)", "Examen juridique avant tout usage réel (Q-JUR-1)"],
  },
  {
    id: 'academy', nom: 'MAAT Academy', genre: 'composante', statut: 'valide',
    noteStatut: 'Composante autonome — V0.5 § 8.9 ; élargissement aux approches thérapeutiques : avis favorable d’Eunovia (Q-ECO-2), à valider',
    finalite: 'Apprendre la méthode et découvrir les approches psychologiques et thérapeutiques : leurs fondements, leur niveau de validation scientifique, leurs complémentarités et leurs limites (élargissement proposé).',
    pourQui: 'Participants et public intéressé.',
    onYFait: ['Modules, capsules, exercices, études de cas fictifs', 'Évaluations formatives et suivi de progression'],
    iaFait: ['Agent Formateur : expliquer, proposer des exercices, évaluer une compétence (carrefours formatifs)'],
    iaNeFaitJamais: ['Recommander une thérapie à une personne précise', 'Présenter une approche comme scientifiquement validée sans source'],
    donnees: 'Z3 parcours pédagogique personnel ; contenus issus de Core.',
    gardeFous: ['Contenus créés et versionnés dans Core, pas dans le code', 'Statistiques de contenu agrégées seulement'],
    ecransDemo: ['academy', 'progression'],
    dependances: ["Core (modules)", "Book (contenus pédagogiques)", "Agents (Formateur)"],
    criteres: ["Modules relus et validés dans Core ; sources citées pour toute approche présentée"],
  },
  {
    id: 'academy-pro', nom: 'Academy Pro', genre: 'module', parent: 'academy', statut: 'non_valide',
    noteStatut: 'Prévue par la V0.4 ; absente de la proposition du 11/12 ; rattachement à Academy proposé par Claude',
    finalite: 'Former les psychologues et professionnels à la méthode et à l’outil avant toute intervention dans Pro.',
    pourQui: 'Professionnels qualifiés au profil vérifié.',
    onYFait: ['Modules sur les niveaux N0–N5, le PVT, les carrefours, la lecture d’un dossier préparé par l’IA', 'Cas fictifs commentés'],
    iaFait: ['Agent Formateur, sur cas fictifs uniquement'],
    iaNeFaitJamais: ['Utiliser des cas réels de participants'],
    donnees: 'Profil professionnel et progression ; aucune donnée de participant.',
    gardeFous: ['Formation suivie = condition d’accès au rôle de référent (proposition)'],
    ecransDemo: ['contributions'],
    dependances: ["Academy (moteur pédagogique)", "Core (protocoles cliniques)"],
    criteres: ["Contenus validés cliniquement (professionnels qualifiés, à désigner)", "Vérification du profil professionnel"],
  },
  {
    id: 'pro', nom: 'MAAT Pro', genre: 'composante', statut: 'valide',
    noteStatut: 'Composante autonome — D8 (principe validé), V0.5 § 8.10',
    finalite: 'Environnement des professionnels : examiner ce qui leur est partagé, tenir les carrefours, formuler et réviser des avis tracés.',
    pourQui: 'Psychologues et professionnels qualifiés au profil vérifié ; superviseurs.',
    onYFait: ['Porte les modules Clinical et Supervision'],
    iaFait: ['Voir les modules'],
    iaNeFaitJamais: ['Attribuer, renouveler ou retirer une validation'],
    donnees: 'Voir les modules : Z5, Z6, Z7.',
    gardeFous: ['Jamais d’accès automatique intégral à un participant', 'Observations du professionnel identifiables et distinctes de celles de l’IA et du participant', 'Authentification renforcée'],
    ecransDemo: ['pro'],
    dependances: ["App (partages du participant)", "Academy Pro (formation des professionnels)", "Core (protocoles)"],
    criteres: ["Validation clinique et déontologique des protocoles", "Profils professionnels vérifiés", "Authentification renforcée"],
  },
  {
    id: 'clinical', nom: 'Clinical', genre: 'module', parent: 'pro', statut: 'propose',
    noteStatut: 'Module de Pro — proposition d’Eunovia (11/12), cohérente avec V0.5 § 2 « Pro / Clinical » (provisoire)',
    finalite: 'Articuler l’auto-analyse et l’accompagnement individuel : préparer les séances, tenir les carrefours C0–C5, appliquer le PVT, suivre le cheminement.',
    pourQui: 'Le psychologue référent et le participant qui l’a choisi. Côté participant, la préparation et le partage se font depuis l’App.',
    onYFait: ['Lire le dossier préparatoire (N1–N3, sources citées)', 'Revue de carrefour', 'Avis thérapeutique N4, réévaluation N5', 'Notes cliniques du professionnel'],
    iaFait: ['Agent Préparateur : rassembler un dossier N1–N3 avec sources', 'Proposer une réévaluation', 'Contester de façon argumentée les fondements d’un avis (D33)'],
    iaNeFaitJamais: ['Écrire une revue clinique', 'Changer le statut d’un avis', 'Lire les notes cliniques (par défaut, D31)'],
    donnees: 'Z5 notes cliniques, Z6 avis thérapeutiques ; lecture de ce que le participant a partagé (Z2, Z4).',
    gardeFous: ['Partage décidé par le participant : finalité, durée, révocable, journalisé', 'Blocage des carrefours par les droits en base, pas par une consigne', 'Chaque lecture visible du participant'],
    ecransDemo: ['c1', 'pro', 'pvt', 'reevaluation'],
    dependances: ["App (partage décidé par le participant)", "Agents (Préparateur)", "Academy Pro"],
    criteres: ["Carrefours bloqués par les droits en base, testés", "PVT validé cliniquement", "Cadre juridique du dossier patient (droit belge)"],
  },
  {
    id: 'supervision', nom: 'Supervision', genre: 'module', parent: 'pro', statut: 'propose',
    noteStatut: 'Module de Pro — proposé (D36) ; composante à part dans la V0.4. Supervision et intervision entre pairs, modalités distinctes (Q-ECO-3, avis favorable d’Eunovia)',
    finalite: 'Permettre aux professionnels de confronter observations, hypothèses et pratiques sur des cas, dans le respect du secret professionnel.',
    pourQui: 'Supervision : un professionnel et son superviseur. Intervision : des pairs entre eux. Modalités distinctes, à définir.',
    onYFait: ['Partage en quatre étapes : 1. sélection des informations communicables ; 2. pseudonymisation automatique ; 3. relecture et validation par le professionnel ; 4. partage soumis aux autorisations et au cadre juridique', 'Commenter, confronter des hypothèses de travail'],
    iaFait: ['Proposer une pseudonymisation (noms, lieux, dates, tiers) que le professionnel relit et corrige', 'Signaler les éléments encore identifiants'],
    iaNeFaitJamais: ['Garantir une anonymisation', 'Envoyer un cas sans validation du professionnel', 'Lire ou résumer des échanges de supervision pour le participant'],
    donnees: 'Z7 : cas pseudonymisés et revues. Données toujours personnelles au sens du RGPD.',
    gardeFous: ['Pseudonymisation par défaut, relue par le professionnel', 'Participant informé (consentement C4, modalités à définir)', 'Aucun accès du superviseur au participant', 'Intégré à Pro sans fusion des données : rien ne revient dans le dossier du participant ni ne devient accessible à ses agents', 'La relecture humaine ne rend pas les données anonymes'],
    ecransDemo: ['supervision'],
    dependances: ["Clinical (cas soumis par le professionnel)"],
    criteres: ["Base juridique du secret partagé (juriste)", "Information ou consentement du participant fixé (Q-ECO-4)", "Contrôle de pseudonymisation éprouvé sur cas fictifs"],
  },
  {
    id: 'research', nom: 'MAAT Research', genre: 'composante', statut: 'valide',
    noteStatut: 'Composante autonome — V0.1 § 2 (dispositif d’évaluation), V0.4, V0.5 § 8.12',
    finalite: 'Évaluer la méthode (pertinence, utilité, effets indésirables) et faire évoluer les connaissances, dans un cadre de recherche distinct.',
    pourQui: 'Chercheurs, comité d’éthique ; participants volontaires.',
    onYFait: ['Évaluations par les participants', 'Études sur extractions pseudonymisées ou anonymisées', 'Propositions de révision de Core'],
    iaFait: ['Éventuellement assister l’analyse statistique, dans l’environnement de recherche'],
    iaNeFaitJamais: ['Accéder à la base de production'],
    donnees: 'Z8, séparée physiquement de la production.',
    gardeFous: ['Consentement distinct et retirable', 'Avis éthique', 'Aucune efficacité revendiquée avant évaluation'],
    ecransDemo: ['experimentation'],
    dependances: ["App et Pro (extractions consenties)", "Core (protocoles d’évaluation)"],
    criteres: ["Avis d’un comité d’éthique", "Consentement distinct", "Environnement séparé physiquement de la production"],
  },
  {
    id: 'agents', nom: 'MAAT Agents', genre: 'transversal', statut: 'propose',
    noteStatut: 'Fonction transversale — proposition d’Eunovia (11/12), cohérente avec D12 (registre + orchestrateur)',
    finalite: 'Fournir des assistants IA spécialisés, décrits dans un registre versionné, au service de l’App, d’Academy et de Pro.',
    pourQui: 'Utilisés par les participants et les professionnels ; configurés dans Core.',
    onYFait: ['Registre : mission, périmètre, corpus, protocoles, limites, critères d’orientation', 'Orchestration côté serveur selon le parcours'],
    iaFait: ['Accompagnateur, Auditeur épistémologique, Explorateur d’options, Regards croisés, Formateur, Préparateur de dossier, Vigilance, Synthétiseur'],
    iaNeFaitJamais: ['Dépasser N3', 'Lire une zone que la composante où il agit ne lui ouvre pas (notes cliniques, supervision, recherche)', 'Servir à entraîner un modèle (D29)'],
    donnees: 'Aucune donnée propre. Dans l’App, tous les agents d’un même participant lisent son corpus unifié autorisé (D26, pas de cloisonnement entre eux) ; le cloisonnement s’applique ENTRE composantes : App, Clinical, Supervision, Research.',
    gardeFous: ['Trois axes indépendants : fonction (que fait-il ?), angle de lecture (sous quel éclairage ?), périmètre informationnel (à quelles données ?)', 'Transversal par le registre, cloisonné par composante (D26, D31)', 'Registre de transmission vers le fournisseur (Z9)'],
    ecransDemo: ['agents'],
    dependances: ["Core (consignes, protocoles, angles de lecture)", "Composante hôte (données autorisées)"],
    criteres: ["Chaque agent : mission, limites, critères d’orientation versionnés et validés", "Tests de non-dépassement de N3 et de cloisonnement entre composantes"],
  },
]

export interface Flux {
  id: string
  de: string
  vers: string
  quoi: string
  filtre: string
  donneesPersonnelles: boolean
  reference: string
}

export const FLUX: Flux[] = [
  { id: 'E1', de: 'core', vers: 'book', quoi: 'Texte de la méthode', filtre: 'Rédaction dérivée ; l’édition cite la version de Core', donneesPersonnelles: false, reference: 'V0.5 § 2' },
  { id: 'E2', de: 'core', vers: 'app', quoi: 'Protocoles, catégories, niveaux, dimensions', filtre: 'Lecture seule d’une version publiée et validée', donneesPersonnelles: false, reference: 'D25' },
  { id: 'E3', de: 'core', vers: 'agents', quoi: 'Consignes et protocoles des agents', filtre: 'Lecture seule, version tracée dans chaque production', donneesPersonnelles: false, reference: 'D12, D25' },
  { id: 'E4', de: 'core', vers: 'academy', quoi: 'Modules de formation', filtre: 'Contenus versionnés dans Core', donneesPersonnelles: false, reference: 'V0.5 § 8.9' },
  { id: 'E5', de: 'book', vers: 'academy', quoi: 'Chapitres repris à des fins pédagogiques', filtre: 'Aucun', donneesPersonnelles: false, reference: 'Proposition du 11/12' },
  { id: 'E6', de: 'academy', vers: 'app', quoi: 'Progression et productions d’exercices', filtre: 'Reste dans l’espace du participant (Z3)', donneesPersonnelles: true, reference: 'V0.5 § 10.6' },
  { id: 'E7', de: 'app', vers: 'agents', quoi: 'Corpus personnel autorisé', filtre: 'Minimisation à la transmission ; aucun entraînement ; registre de transmission', donneesPersonnelles: true, reference: 'D26, D29' },
  { id: 'E8', de: 'app', vers: 'clinical', quoi: 'Ce que le participant choisit de partager ; dossier préparatoire N1–N3', filtre: 'Accord du participant : destinataire, finalité, durée ; révocable ; journalisé', donneesPersonnelles: true, reference: 'F7, F8' },
  { id: 'E9', de: 'clinical', vers: 'app', quoi: 'Avis N4/N5 partagé au participant', filtre: 'Statut explicite (en vigueur, révisé, retiré) ; notes cliniques exclues', donneesPersonnelles: true, reference: 'F10, D31, D34' },
  { id: 'E10', de: 'clinical', vers: 'supervision', quoi: 'Cas soumis', filtre: 'Extraits choisis par le professionnel, pseudonymisés puis relus ; participant informé', donneesPersonnelles: true, reference: 'F11, consentement C4' },
  { id: 'E11', de: 'academy-pro', vers: 'pro', quoi: 'Attestation de formation', filtre: 'Condition d’accès au rôle de référent (proposition)', donneesPersonnelles: true, reference: 'Gouvernance clinique § 4' },
  { id: 'E12', de: 'app', vers: 'research', quoi: 'Évaluations et extractions', filtre: 'Consentement distinct ; pseudonymisation ou anonymisation ; environnement séparé', donneesPersonnelles: true, reference: 'F12' },
  { id: 'E13', de: 'clinical', vers: 'research', quoi: 'Extractions cliniques', filtre: 'Mêmes conditions + avis éthique ; à préciser avec un juriste', donneesPersonnelles: true, reference: 'F12' },
  { id: 'E14', de: 'research', vers: 'core', quoi: 'Résultats agrégés, propositions de révision', filtre: 'Aucune donnée de cas ; révision validée par Joseph, Eunovia et, pour la partie clinique, un professionnel compétent', donneesPersonnelles: false, reference: 'V0.5 § 8.12' },
]

/** Circulations exclues par principe : elles ne doivent apparaître dans aucun flux. */
export const INTERDITS: { de: string; vers: string; raison: string }[] = [
  { de: 'supervision', vers: 'app', raison: 'Les échanges de supervision ne reviennent jamais dans l’espace du participant.' },
  { de: 'supervision', vers: 'agents', raison: 'Aucun agent ne lit la supervision (Z7 hors corpus).' },
  { de: 'research', vers: 'app', raison: 'Aucune donnée de recherche ne retourne en production.' },
  { de: 'app', vers: 'academy', raison: 'Les contenus personnels ne nourrissent pas les contenus de formation (statistiques agrégées seulement).' },
  { de: 'app', vers: 'supervision', raison: 'Un cas n’est soumis que par le professionnel, jamais directement depuis l’App.' },
]

/** Agents : trois axes indépendants (Eunovia, 11/12). Les angles de lecture viennent de Core. */
export const AXES_AGENTS = [
  { axe: 'Fonction', question: 'Que doit-il faire ?', exemples: 'Formateur, Accompagnateur, Auditeur épistémologique, Préparateur de dossier, Vigilance' },
  { axe: 'Angle de lecture', question: 'Sous quel éclairage examine-t-il la situation ?', exemples: 'Les treize dimensions de la V0.5 § 5, définies dans Core (Q-ECO-1 : avis d’Eunovia du 11/12, maintien des treize)' },
  { axe: 'Périmètre informationnel', question: 'À quelles données peut-il accéder ?', exemples: 'Celles de la composante où il agit et que les autorisations ouvrent ; corpus unifié du participant dans l’App (D26)' },
]

export const fiche = (id: string) => FICHES.find((f) => f.id === id)
export const modulesDe = (id: string) => FICHES.filter((f) => f.parent === id)
export const interditsDe = (id: string) => INTERDITS.filter((x) => x.de === id || x.vers === id)
export const fluxDe = (id: string) => FLUX.filter((f) => f.de === id || f.vers === id)
