import { createContext, useContext, useEffect, useReducer, type ReactNode } from 'react'
import { core } from './core'
import type { Consentement, Partage } from './domain/acces'

export interface Trace { date: string; qui: string; action: string; objet: string; finalite: string }

export interface Etat {
  partages: Partage[]
  consentements: Consentement[]
  journalAcces: Trace[]
  exercice: Record<number, string>
  seanceEtape: number
  entrees: Record<string, 'acceptee' | 'refusee'>
  hypStatuts: Record<string, string>
  c1: 'en_attente' | 'partage' | 'refuse'
  c1Selection: string[]
  avisStatut: string
  avisIntegre: boolean
  reeval: string | null
  supprime: boolean
  seanceSuspendue: boolean
  difficulte: 'non_vue' | 'maintenant' | 'plus_tard' | 'non'
  x1Choisie: boolean
  x1Observations: { date: string; indicateur: string; texte: string }[]
  x1Arret: boolean
  x1Eval: Record<string, 'retenu' | 'nuance' | 'non'>
  actionsCliniques: Record<number, string>
  entretienPas: number
  entretienVoix: boolean
}

const CLE = 'maat-demo-etat-v1'
export const AUJOURDHUI = '2026-12-11' // date fictive de la démonstration

export function etatInitial(): Etat {
  const c = core.cas
  return {
    partages: structuredClone(c.partages_initiaux),
    consentements: structuredClone(c.consentements),
    journalAcces: structuredClone(c.journal_acces_initial),
    exercice: {},
    seanceEtape: 2,
    entrees: {},
    hypStatuts: {},
    c1: 'en_attente',
    c1Selection: [...c.carrefour_c1.elements_proposes],
    avisStatut: c.avis.statut_initial,
    avisIntegre: false,
    reeval: null,
    supprime: false,
    seanceSuspendue: false,
    difficulte: 'non_vue',
    x1Choisie: false,
    x1Observations: structuredClone(c.experimentation.observations),
    x1Arret: false,
    x1Eval: {},
    actionsCliniques: {},
    entretienPas: 0,
    entretienVoix: false,
  }
}

type Action =
  | { type: 'maj'; patch: Partial<Etat> }
  | { type: 'trace'; trace: Omit<Trace, 'date'> }
  | { type: 'reinitialiser' }

function reduire(e: Etat, a: Action): Etat {
  switch (a.type) {
    case 'maj': return { ...e, ...a.patch }
    case 'trace': {
      const d = new Date()
      const date = `${AUJOURDHUI}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      return { ...e, journalAcces: [...e.journalAcces, { date, ...a.trace }] }
    }
    case 'reinitialiser': return etatInitial()
  }
}

function charger(): Etat {
  try {
    const s = localStorage.getItem(CLE)
    if (s) return { ...etatInitial(), ...JSON.parse(s) }
  } catch { /* état corrompu : on repart du scénario */ }
  return etatInitial()
}

const Ctx = createContext<{ etat: Etat; maj: (p: Partial<Etat>) => void; tracer: (t: Omit<Trace, 'date'>) => void; reinitialiser: () => void } | null>(null)

export function FournisseurEtat({ children }: { children: ReactNode }) {
  const [etat, dispatch] = useReducer(reduire, undefined, charger)
  useEffect(() => { localStorage.setItem(CLE, JSON.stringify(etat)) }, [etat])
  return (
    <Ctx.Provider value={{
      etat,
      maj: (patch) => dispatch({ type: 'maj', patch }),
      tracer: (trace) => dispatch({ type: 'trace', trace }),
      reinitialiser: () => dispatch({ type: 'reinitialiser' }),
    }}>{children}</Ctx.Provider>
  )
}

export function useEtat() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useEtat hors FournisseurEtat')
  return c
}
