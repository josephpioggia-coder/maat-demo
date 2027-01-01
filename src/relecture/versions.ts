// Comparaison de deux versions d'un instrument, par identifiant stable.
import type { ElementRelu, InstrumentRelu } from './modele'

export type Changement = 'inchange' | 'reformule' | 'deplace' | 'ajoute' | 'retire'
export interface LigneComparaison { id: string; changement: Changement; avant: ElementRelu | null; apres: ElementRelu | null }

const normal = (t: string) => t.replace(/\s+/g, ' ').trim()

export function comparer(avant: InstrumentRelu, apres: InstrumentRelu): LigneComparaison[] {
  const a = new Map(avant.elements.map((e) => [e.id, e]))
  const b = new Map(apres.elements.map((e) => [e.id, e]))
  const lignes: LigneComparaison[] = apres.elements.map((e) => {
    const x = a.get(e.id) ?? null
    const changement: Changement = !x ? 'ajoute' : normal(x.texte) !== normal(e.texte) ? 'reformule' : x.domaine !== e.domaine ? 'deplace' : 'inchange'
    return { id: e.id, changement, avant: x, apres: e }
  })
  for (const e of avant.elements) if (!b.has(e.id)) lignes.push({ id: e.id, changement: 'retire', avant: e, apres: null })
  return lignes
}

export interface Morceau { type: 'egal' | 'ajout' | 'retrait'; texte: string }
/** Différence mot à mot (plus longue sous-suite commune). */
export function differences(avant: string, apres: string): Morceau[] {
  const a = normal(avant).split(' '), b = normal(apres).split(' ')
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--)
    t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const r: Morceau[] = []
  const pousser = (type: Morceau['type'], mot: string) => {
    const d = r[r.length - 1]
    if (d?.type === type) d.texte += ' ' + mot
    else r.push({ type, texte: mot })
  }
  let i = 0, j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { pousser('egal', a[i]); i++; j++ }
    else if (i < a.length && (j >= b.length || t[i + 1][j] >= t[i][j + 1])) { pousser('retrait', a[i]); i++ }
    else { pousser('ajout', b[j]); j++ }
  }
  return r
}
