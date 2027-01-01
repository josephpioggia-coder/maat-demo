// Module transversal de relecture professionnelle — modèle de données.
// Indépendant de tout questionnaire : il ne connaît que la projection InstrumentRelu, produite par un adaptateur
// (src/relecture/instruments.ts). Document de conception : docs/MAAT_MODULE_RELECTURE.md.

export type TypeInstrument = 'questionnaire' | 'grille_observation' | 'autre'
export type TypeElement = 'question' | 'echelle' | 'structure' | 'texte'

export interface ElementRelu {
  /** Stable d'une version à l'autre, même si le texte ou le numéro change. Jamais réattribué. */
  id: string
  type: TypeElement
  domaine: string
  texte: string
}
export interface DomaineRelu { id: string; libelle: string; definition: string }
export interface InstrumentRelu {
  id: string
  version: string
  titre: string
  type: TypeInstrument
  mesure: string
  public: string
  /** Mention affichée partout : aucun instrument n'est validé à ce jour. */
  etat: string
  domaines: DomaineRelu[]
  elements: ElementRelu[]
  questions: { id: string; texte: string }[]
  /** Modifications déclarées par l'auteur depuis la version précédente. */
  revisions?: { element: string; changement: string; motif: string }[]
}

/** Dimension notée de 1 à 4, sans note neutre (Désormeaux-Moreau et al., 2020, p. 79-80). */
export interface Critere { id: string; libelle: string; consigne: string; niveaux: [string, string, string, string] }

export type Expertise = 'scientifique' | 'professionnelle' | 'experientielle'
export interface Relecteur { code: string; expertise: Expertise; profil: string }

export interface Seuils {
  /** Indice par élément en dessous duquel il est à revoir. */
  element: number
  /** Indice moyen visé (vérifié à partir du 2e tour). */
  moyenne: number
  /** Sous ce nombre de notes, aucun indice n'est interprété. */
  minimum: number
}

export type EtatTour = 'preparation' | 'ouvert' | 'clos'
export interface Tour {
  numero: number
  version: string
  /** Texte exact soumis aux relecteurs, conservé avec le tour : les avis restent lisibles quand l'instrument évolue. */
  instrument: InstrumentRelu
  etat: EtatTour
  relecteurs: string[]
  seuils: Seuils
  /** Version des critères d'exclusion, figée à l'ouverture du tour. */
  regles: string
  ouvertLe: string | null
  closLe: string | null
}

export interface Note { valeur: 1 | 2 | 3 | 4; commentaire: string }
export type Conclusion = 'favorable' | 'apres_corrections' | 'defavorable'
export interface ContenuAvis {
  /** notes[element][critere] */
  notes: Record<string, Record<string, Note>>
  /** exhaustivite[domaine] : ce qui manque, ce qu'il faudrait retirer */
  exhaustivite: Record<string, { ajouter: string; retirer: string }>
  reponses: Record<string, string>
  /** Risque signalé : toujours examiné, même si l'avis est écarté du calcul. */
  alerte: string
  conclusion: Conclusion | null
  /** Déclarations du relecteur, sur lesquelles reposent les critères E1 à E3. */
  accordUtilisation: boolean
  participationRedaction: boolean
  interetFinancier: boolean
  lienAuteur: string
}
export interface Avis extends ContenuAvis {
  id: string
  tour: number
  version: string
  relecteur: string
  deposeLe: string
  /** Un avis déposé n'est jamais modifié : un nouveau dépôt remplace le précédent, qui reste consultable. */
  remplacePar: string | null
}

export type EffetDecision = 'ecarte_du_calcul' | 'non_reinvite'
export interface DecisionAvis { avis: string; effet: EffetDecision; critere: string; motif: string; par: string; le: string; annulee: { motif: string; par: string; le: string } | null }

export type ActionElement = 'conserver' | 'reformuler' | 'retirer'
export interface DecisionElement { tour: number; element: string; action: ActionElement; motif: string; par: string; le: string }

export interface Evenement { le: string; par: string; action: string; objet: string; detail: string }

export interface Campagne {
  id: string
  instrument: string
  relecteurs: Relecteur[]
  tours: Tour[]
  avis: Avis[]
  decisionsAvis: DecisionAvis[]
  decisionsElements: DecisionElement[]
  journal: Evenement[]
}

export const CRITERES: Critere[] = [
  { id: 'pertinence', libelle: 'Pertinence', consigne: 'L’élément représente-t-il bien ce que l’instrument veut observer dans ce domaine ?',
    niveaux: ['Pas pertinent', 'À revoir largement', 'Retouche mineure', 'Pertinent'] },
  { id: 'clarte', libelle: 'Clarté', consigne: 'La personne concernée comprendra-t-elle cet élément sans aide ?',
    niveaux: ['Pas clair', 'À revoir largement', 'Retouche mineure', 'Clair'] },
]
export const SEUILS_PROPOSES: Seuils = { element: 0.78, moyenne: 0.9, minimum: 3 }

export const avisVide = (): ContenuAvis => ({
  notes: {}, exhaustivite: {}, reponses: {}, alerte: '', conclusion: null,
  accordUtilisation: false, participationRedaction: false, interetFinancier: false, lienAuteur: '',
})
