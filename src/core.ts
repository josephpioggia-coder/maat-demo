// Accès typé au manifeste de MAAT Core (généré par `npm run core` depuis le dossier core/).
import manifeste from './generated/core.json'
import type { Consentement, Partage } from './domain/acces'
import type { EntreeJournal } from './domain/corpus'

/* eslint-disable @typescript-eslint/no-explicit-any */
const m = manifeste as any

export interface DocumentCore {
  id: string; titre: string; version: string; statut: string; chemin: string; corps: string
  validations: Record<string, { par: string; le: string } | null>
  decisions: string[]; depend_de: string[]; fictif: boolean; redaction?: string; donnees: string[]
}
export interface Agent {
  id: string; version: string; nom: string; mission: string
  perimetre: { modalites: string[]; phases: number[] }
  corpus: string[]; limites: string[]; orientation_professionnel: string[]; sortie: { schema: string }
}
export interface Hypothese {
  id: string; formulee: string; origine: string; texte: string; statut: string; niveau: string
  soutiens: string[]; contradictions: string[]; commentaire_camille: string; audit?: string
}
export interface Rapprochement { id: string; titre: string; axes: string[]; texte: string; sources: string[] }
export interface EntreeProposee { id: string; type: string; texte: string; niveau: string; source: string }

export const core = {
  version: m.version as string,
  documents: m.documents as DocumentCore[],
  agents: m.donnees.agents as Agent[],
  parcours: m.donnees.parcours as {
    phases: { n: number; libelle: string }[]
    carrefours: { id: string; libelle: string; nature: string; apres_phase: number }[]
    modalites: { id: string; libelle: string; resume: string; niveau_max: string; professionnel: string }[]
  },
  niveaux: m.donnees.niveaux as {
    source: string; progression_obligatoire: boolean; issues_reevaluation: string[]
    niveaux: { id: string; libelle: string; definition: string; note?: string; auteur: string }[]; plafond_ia: string
  },
  /** CORE-002 § 4 et § 6 : catégories E01–E21 et statuts épistémologiques (non linéaires). */
  categories: m.donnees.categories_epistemologiques as {
    source: string
    categories: { code: string; libelle: string; definition: string; note?: string; reservee_a?: string; source: string }[]
    statuts_epistemologiques: { lineaire: boolean; source: string; liste: { id: string; libelle: string }[]; applicabilite_par_categorie: string }
  },
  /** CORE-002 § 8 : trois systèmes de validation distincts. */
  validation: m.donnees.systemes_validation as { source: string; systemes: { id: string; libelle: string; definition: string; ne_vaut_pas: string; reservee_a?: string }[] },
  referentiel: m.donnees.referentiel_epistemologique as Record<string, any> & { source: string },
  charte: m.donnees.charte as { source: string; articles: { n: number; titre: string }[]; regles_application: { id: string; article: number; regle: string }[] },
  /** Proposition de Claude, hors CORE-002 (question Q-MET-4). */
  relations: m.donnees.relations_proposees as { origine: string; relations: string[] },
  protocole: m.donnees.protocole_general as { id: string; version: string; etapes: string[]; modes: string[] },
  module: m.donnees.module,
  pvt: m.donnees.pvt as { etapes: string[]; statuts_avis: string[] },
  cas: m.donnees.cas as {
    participant: any; psychologue: { nom: string; qualification: string }; superviseur: { nom: string }
    journal: EntreeJournal[]
    seance: { agent: string; protocole: string; source: string; messages: { de: string; texte: string }[]; entrees: EntreeProposee[] }
    hypotheses: Hypothese[]; rapprochements: Rapprochement[]
    synthese: Record<'observe' | 'ressenti' | 'suppose' | 'a_explorer', string[]>
    carrefour_c1: { question: string; elements_proposes: string[]; elements_non_partages: string[]; questions_ouvertes: string[] }
    avis: any; reevaluation: any; supervision: any; libelles: Record<string, string>
    partages_initiaux: Partage[]; consentements: Consentement[]
    journal_acces_initial: { date: string; qui: string; action: string; objet: string; finalite: string }[]
  },
}

/** « E07 — Interprétation » (CORE-002 § 4). */
export const libelleType = (code: string) => {
  const c = core.categories.categories.find((t) => t.code === code)
  return c ? `${c.code} — ${c.libelle}` : code
}
export const definitionType = (code: string) => core.categories.categories.find((t) => t.code === code)?.definition
export const systemeValidation = (id: 'formative' | 'epistemologique' | 'clinique') => core.validation.systemes.find((x) => x.id === id)!
/** Version du référentiel épistémologique à laquelle se rattachent les productions (CORE-002 § 14). */
export const versionReferentiel = () => core.categories.source
export const entreeJournal = (id: string) => core.cas.journal.find((e) => e.id === id)

/** Libellé lisible de n'importe quel identifiant du cas (J.., E.., H.., R..). */
export function decrire(id: string): string {
  const c = core.cas
  return (
    c.journal.find((e) => e.id === id)?.texte ??
    c.seance.entrees.find((e) => e.id === id)?.texte ??
    c.hypotheses.find((h) => h.id === id)?.texte ??
    c.rapprochements.find((r) => r.id === id)?.titre ??
    id
  )
}

export const lib = (id: string) => core.cas.libelles?.[id] ?? id
