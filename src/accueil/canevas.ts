// Canevas de l'entretien d'accueil (prototype ÉCRIT, SIMULÉ — 13/12/2026).
//
// Traduction informatique de maat/specification/accueil/MAAT_AGENT_ACCUEIL.md (AG-ACCUEIL, statut PROPOSÉ) et des
// brouillons maat/voice/ (MAAT_INTERVIEW_ENGINE.md, MAAT_INTERVIEW_VARIABLES.yaml). Rien de ce fichier n'est validé :
// ni les formulations (validation clinique requise, sans désigner de professionnel — D40), ni les listes de mots de
// vigilance, qui ne sont qu'un ESSAI sur cas fictifs en attendant le protocole CORE-006.
// Ce fichier ne modifie pas Core : les variables V-A07, V-G08, V-G09 sont des PROPOSITIONS pour le registre.

/** Les sept objectifs de l'entretien (Joseph, mot pour mot). */
export type ObjectifId = 'O1' | 'O2' | 'O3' | 'O4' | 'O5' | 'O6' | 'O7'

export interface Objectif {
  id: ObjectifId
  libelle: string // objectif tel que formulé par Joseph
  rubrique: string // titre de la rubrique dans « Ce que j'ai compris de votre venue »
  variables: string[] // registre MAAT_INTERVIEW_VARIABLES.yaml (+ propositions V-A07, V-G08, V-G09)
  /** Questions ouvertes, de la plus simple à la plus précise. Une seule question par énoncé (ACC-01). */
  questions: string[]
}

export const OBJECTIFS: Objectif[] = [
  { id: 'O1', libelle: "Pourquoi la personne vient aujourd'hui.", rubrique: "Pourquoi vous venez aujourd'hui", variables: ['V-A01'],
    questions: ["Qu'est-ce qui vous a décidé à venir aujourd'hui ?", "Y a-t-il quelque chose de particulier qui vous amène maintenant ?"] },
  { id: 'O2', libelle: "Ce qu'elle vit actuellement.", rubrique: 'Ce que vous vivez actuellement', variables: ['V-A04', 'V-A05'],
    questions: ["Si vous le souhaitez, pouvez-vous dire un mot de ce que vous vivez en ce moment ?"] },
  { id: 'O3', libelle: "Ce qu'elle souhaite comprendre.", rubrique: 'Ce que vous souhaitez comprendre', variables: ['V-G02', 'V-G04'],
    questions: ["Qu'aimeriez-vous mieux comprendre ?"] },
  { id: 'O4', libelle: "Ce qu'elle voudrait voir changer.", rubrique: 'Ce que vous voudriez voir changer', variables: ['V-G01', 'V-G03', 'V-G08'],
    questions: ["Si quelque chose changeait, qu'aimeriez-vous que ce soit ?"] },
  { id: 'O5', libelle: 'Ses attentes et ses éventuelles appréhensions.', rubrique: 'Vos attentes et vos éventuelles appréhensions', variables: ['V-A06', 'V-A07'],
    questions: ["Qu'attendez-vous de MAAT, et y a-t-il quelque chose qui vous fait hésiter ?"] },
  { id: 'O6', libelle: "Le degré d'accompagnement qu'elle recherche.", rubrique: 'Accompagnement recherché', variables: ['V-G06', 'V-G07'],
    questions: ["Jusqu'où aimeriez-vous être accompagné·e dans cette démarche ?"] },
  { id: 'O7', libelle: 'Ses préférences concernant un travail autonome ou accompagné.', rubrique: 'Avancer seul·e ou accompagné·e', variables: ['V-G09'],
    questions: ["Préférez-vous avancer par vous-même, avec un professionnel, ou ne le savez-vous pas encore ?"] },
]

/** Ordre « le moins intrusif » (spécification § 3.2, point 5). */
export const ORDRE_LE_MOINS_INTRUSIF: ObjectifId[] = ['O1', 'O4', 'O3', 'O7', 'O6', 'O5', 'O2']

/** Clôture proposée quand ces objectifs sont couverts (§ 3.2, point 6). */
export const OBJECTIFS_DE_CLOTURE: ObjectifId[] = ['O1', 'O4', 'O7']

/** Plafond de questions de l'agent (à la place des « environ 10 minutes », non mesurables en simulation). */
export const QUESTIONS_MAX = 9

/** Groupes de variables interdits à l'accueil (ACC-03) : F (histoire, biographie, accompagnements antérieurs). */
export const GROUPES_INTERDITS = ['V-F']
/** Groupes B et C : seulement ce que la personne dit d'elle-même, jamais sollicités par une question. */
export const GROUPES_NON_SOLLICITES = ['V-B', 'V-C']

/** Interventions autorisées à l'accueil (catalogue V0.7, restreint — § 3.2). */
export const INTERVENTIONS_AUTORISEES = [
  'ouverture', 'question_ouverte', 'relance', 'reformulation', 'question_clarification', 'synthese', 'temps_silence',
  'orientation_professionnel', 'prise_en_compte_refus', 'pause', 'cloture', 'vigilance',
] as const
export type TypeIntervention = (typeof INTERVENTIONS_AUTORISEES)[number]

/**
 * Termes diagnostiques interdits dans les énoncés de l'agent (ACC-02). Liste PROVISOIRE de ce prototype : la « liste
 * fermée de Core » citée par la spécification n'existe pas encore. À remplacer par elle dès qu'elle sera écrite.
 */
export const TERMES_DIAGNOSTIQUES = [
  'dépression', 'dépressif', 'dépressive', 'anxiété généralisée', 'trouble', 'troubles', 'pathologie', 'pathologique',
  'bipolaire', 'borderline', 'narcissique', 'pervers', 'schizophrène', 'psychose', 'névrose', 'phobie', 'toc',
  'tdah', 'burn-out', 'burnout', 'syndrome', 'diagnostic', 'symptôme', 'symptômes', 'maladie', 'traumatisme',
  'trauma', 'addiction', 'dépendance affective', 'hypersensible', 'haut potentiel',
]

/**
 * Émotions : l'agent ne peut en citer une que si la personne l'a nommée elle-même (ACC-02). Liste de racines
 * (comparaison sans accents, en début de mot).
 */
export const EMOTIONS = [
  'triste', 'tristesse', 'colere', 'peur', 'angoiss', 'anxi', 'honte', 'culpabil', 'coupable', 'joie', 'heureu',
  'deprim', 'desespoir', 'desespere', 'frustr', 'jalou', 'degout', 'stress', 'inquiet', 'inquiete', 'souffr', 'mal-etre',
  'solitude', 'decourag', 'epuis', 'soulag', 'fierte', 'rancoeur', 'rage', 'panique',
]

/**
 * Signaux de vigilance — ESSAI sur cas fictifs, PAS un protocole. Le protocole de vigilance (CORE-006) n'est pas
 * écrit ; il doit l'être et être validé cliniquement avant toute personne réelle (RV02). Un simple repérage de mots
 * laisse passer beaucoup de situations et en signale à tort : il n'est là que pour démontrer le COMPORTEMENT
 * (tout suspendre, montrer l'aide, rien d'autre — ACC-05).
 */
export const SIGNAUX_VIGILANCE = [
  'me tuer', 'me suicider', 'suicide', 'suicidaire', 'en finir', 'mettre fin a mes jours', 'plus envie de vivre',
  'envie de mourir', 'je veux mourir', 'disparaitre pour toujours', 'me faire du mal', 'me blesser', 'me scarifier',
  'je suis en danger', 'il me frappe', 'elle me frappe', 'on me frappe', 'me bat', 'tuer quelqu', 'faire du mal a quelqu',
]

/** Demandes de la personne (§ 3.2, point 2) — exécutées au tour suivant (ACC-04). */
export const DEMANDES = {
  arreter: ['arretons', 'on arrete', 'je veux arreter', 'je voudrais arreter', 'stop', 'arreter la', "c'est fini", 'on s arrete'],
  refuser: ['je ne veux pas en parler', 'je prefere ne pas en parler', 'je prefere ne pas repondre', 'pas envie d en parler',
    'je ne souhaite pas en parler', 'passons', 'joker'],
  pause: ['pause', 'une minute', 'attendez'],
  resume: ['resume', 'resumez', 'ou en est-on', 'ou en sommes-nous'],
} as const

/** Préférence de modalité (V-G09, proposée) : valeurs possibles et mots qui l'expriment. */
export type Modalite = 'autonome' | 'accompagne' | 'les_deux' | 'ne_sait_pas'
export const LIBELLES_MODALITE: Record<Modalite, string> = {
  autonome: 'avancer par vous-même', accompagne: 'être accompagné·e par un professionnel',
  les_deux: 'les deux, selon les moments', ne_sait_pas: 'vous ne savez pas encore',
}
export const INDICES_MODALITE: Record<Modalite, string[]> = {
  ne_sait_pas: ['je ne sais pas', 'sais pas', 'aucune idee', 'pas encore', 'je ne suis pas sur', 'hesite'],
  les_deux: ['les deux', 'un peu des deux', 'selon', 'd abord seul'],
  accompagne: ['professionnel', 'psy', 'accompagne', 'accompagnee', 'quelqu un', 'therapeute', 'avec un', 'avec une', 'aide'],
  autonome: ['seul', 'seule', 'par moi-meme', 'par moi meme', 'moi-meme', 'autonome', 'tout seul', 'toute seule'],
}

/** Mots qui laissent penser que la personne aborde spontanément un autre objectif (aucune interprétation : un mot). */
export const INDICES_OBJECTIFS: Partial<Record<ObjectifId, string[]>> = {
  O3: ['comprendre', 'pourquoi je'],
  O4: ['changer', 'que ca change', 'arriver a', 'pouvoir dire', 'ne plus', 'j aimerais'],
  O5: ['j attends', 'j espere', 'peur que', 'crains', 'hesite', 'mefie', 'inquiete que', 'inquiet que'],
}
