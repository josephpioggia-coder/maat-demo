// Format commun des instruments MAAT (questionnaires, grilles d'auto-observation, cahiers…), version 1.
// Un nouvel instrument = un fichier de données conforme à ce type. L'écran de remplissage, le calcul des repères et
// les contrôles (controle.ts) n'ont pas à être réécrits. Documentation : docs/MAAT_FORMAT_INSTRUMENT.md

/** Identifiant stable : ne change pas quand le texte ou le numéro change ; un identifiant retiré n'est jamais réattribué. */
export type Id = string

/** Trois états indépendants. Aucun ne se déduit d'un autre. */
export interface Statuts {
  technique: { etat: 'prototype' | 'en_service'; note: string }
  relecture: { etat: 'non_commencee' | 'en_cours' | 'terminee'; note: string }
  validation: { etat: 'aucune' | 'en_etude' | 'etablie'; note: string }
}

export interface Bloc { id: Id; titre?: string; texte: string }
export interface Domaine { id: Id; code: string; libelle: string; expose: string; definition: string }
export interface Echelle { id: Id; libelle: string; colonne: string; definition: string; niveaux: string[] }
export interface Element { id: Id; texte: string; domaine?: Id }
export interface Question { id: Id; texte: string; aide?: string }

interface BaseSection { id: Id; titre: string; intro: string; facultative: boolean }

/** Éléments notés sur une ou plusieurs échelles. Repère = moyenne, jamais un seuil ni un diagnostic. */
export interface SectionCotee extends BaseSection {
  genre: 'cotation'
  echelles: Id[]
  elements: Element[]
  nonConcerne: boolean
  /** Part minimale de réponses pour afficher un repère (2/3 : deux réponses sur trois). */
  partMinimale: number
  /** Affiche une ligne qui réunit tous les domaines. */
  ensemble: boolean
  situationPersonnelle?: Question
  preciser?: Question
  questions?: Question[]
  note?: string
}
/** Questions libres, jamais comptées. */
export interface SectionOuverte extends BaseSection {
  genre: 'ouverte'
  /** Affiche les repères calculés au-dessus des questions. */
  reperes?: boolean
  groupes: { id: Id; titre?: string; intro?: string; questions?: Question[]; choix?: Question[] }[]
}
export type Section = SectionCotee | SectionOuverte

export interface Source { id: Id; citation: string; usage: string; controle: 'lu' | 'notice' }
export interface Revision { version: string; element: Id; changement: string; motif: string }

export interface Instrument {
  format: 1
  id: Id
  version: string
  date: string
  type: 'questionnaire' | 'grille_auto_observation' | 'cahier' | 'autre'
  titre: string
  sousTitre: string
  mesure: string
  public: string
  statuts: Statuts
  auteur: string
  origine: string
  presentation: Bloc[]
  aide: Bloc
  domaines: Domaine[]
  echelles: Echelle[]
  sections: Section[]
  textes: Bloc[]
  sources: Source[]
  revisions: Revision[]
}

/** Réponses. `null` = non concerné ; absence de clé = pas de réponse. Les deux sont exclus des moyennes. */
export interface Reponses {
  notes: Record<Id, Record<Id, number | null>>
  textes: Record<Id, string>
  choix: Id[]
}
/** Jeu d'exemple : toujours fictif. */
export interface Exemple { id: Id; nom: string; fictif: true; instrument: Id; version: string; resume: string; reponses: Reponses }
