// Indices d'accord entre relecteurs (validité de contenu).
// Sources : Désormeaux-Moreau, Naud-Lepage et Drolet (2020), p. 82-84, texte lu ; Polit, Beck et Owen (2007), tableau 4.
// Ces indices décrivent l'accord sur le CONTENU. Ils ne disent rien de la fidélité, de la structure ni de l'usage clinique.
import type { Avis, Critere, InstrumentRelu, Seuils } from './modele'

const moyenne = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : null)
/** Les seuils publiés sont donnés à deux décimales : 7 accords sur 9 (0,777…) valent 0,78. */
export const arrondi = (x: number) => Math.round((x + Number.EPSILON) * 100) / 100

/** IVC-É : part des notes de 3 ou 4 parmi les relecteurs qui ont noté l'élément. */
export function ivcElement(notes: number[]): number | null {
  return notes.length ? notes.filter((n) => n >= 3).length / notes.length : null
}

/** Probabilité que A relecteurs sur N soient d'accord par hasard : C(N, A) × 0,5^N. */
export function probabiliteHasard(n: number, a: number): number {
  let c = 1
  for (let i = 1; i <= a; i++) c = (c * (n - a + i)) / i
  return c * 0.5 ** n
}
/** Kappa modifié k* = (IVC-É − pc) / (1 − pc). Défini pour au moins 3 notes. */
export function kappaModifie(notes: number[]): number | null {
  const i = ivcElement(notes)
  if (i === null || notes.length < 3) return null
  const pc = probabiliteHasard(notes.length, notes.filter((x) => x >= 3).length)
  return (i - pc) / (1 - pc)
}

export type Verdict = 'atteint' | 'a_revoir' | 'trop_peu'
export interface ResultatCritere { n: number; accord: number; ivc: number | null; kappa: number | null; verdict: Verdict }

export function resultat(notes: number[], seuils: Seuils): ResultatCritere {
  const ivc = ivcElement(notes)
  return {
    n: notes.length, accord: notes.filter((x) => x >= 3).length, ivc, kappa: kappaModifie(notes),
    verdict: ivc === null || notes.length < seuils.minimum ? 'trop_peu' : arrondi(ivc) >= seuils.element ? 'atteint' : 'a_revoir',
  }
}

export const notesDe = (avis: Avis[], element: string, critere: string): number[] =>
  avis.flatMap((a) => a.notes[element]?.[critere]?.valeur ?? [])

export interface LigneResultat { element: string; parCritere: Record<string, { retenus: ResultatCritere; tous: ResultatCritere; change: boolean }> }

/** Toujours deux calculs : avis retenus, et tous les avis. Un écart de verdict dû aux exclusions est signalé. */
export function resultats(inst: InstrumentRelu, criteres: Critere[], retenus: Avis[], tous: Avis[], seuils: Seuils): LigneResultat[] {
  return inst.elements.map((e) => ({
    element: e.id,
    parCritere: Object.fromEntries(criteres.map((c) => {
      const r = resultat(notesDe(retenus, e.id, c.id), seuils)
      const t = resultat(notesDe(tous, e.id, c.id), seuils)
      return [c.id, { retenus: r, tous: t, change: r.verdict !== t.verdict }]
    })),
  }))
}

export function ivcMoyen(lignes: LigneResultat[], critere: string, base: 'retenus' | 'tous' = 'retenus'): number | null {
  return moyenne(lignes.flatMap((l) => l.parCritere[critere][base].ivc ?? []))
}

/** Part des éléments qu'un relecteur note 3 ou 4. Sert à repérer, jamais à exclure automatiquement. */
export function ratioSatisfaction(a: Avis, critere: string): number | null {
  return ivcElement(Object.values(a.notes).flatMap((n) => n[critere]?.valeur ?? []))
}
