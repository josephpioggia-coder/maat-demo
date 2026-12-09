// Corpus personnel longitudinal (V0.5 § 10.6) : recherche chronologique, thématique, relationnelle et textuelle,
// toujours rattachée aux entrées sources. La recherche sémantique (IA) vient en complément, jamais à la place.

export interface EntreeJournal {
  id: string
  date: string
  texte: string
  themes: string[]
  personnes: string[]
}
export interface Liaison { id: string; titre?: string; texte: string; sources?: string[]; soutiens?: string[]; contradictions?: string[] }

export interface Critere {
  texte?: string
  themes?: string[]
  personnes?: string[]
  du?: string
  au?: string
  ordre?: 'chronologique' | 'inverse'
}

export const normaliser = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[’']/g, "'")

export function rechercher(corpus: EntreeJournal[], c: Critere): EntreeJournal[] {
  const mots = normaliser(c.texte ?? '').split(/\s+/).filter((m) => m.length > 1)
  const r = corpus.filter((e) => {
    if (c.du && e.date < c.du) return false
    if (c.au && e.date > c.au) return false
    if (c.themes?.length && !c.themes.some((t) => e.themes.includes(t))) return false
    if (c.personnes?.length && !c.personnes.some((p) => e.personnes.includes(p))) return false
    if (mots.length) {
      const t = normaliser(e.texte)
      if (!mots.every((m) => t.includes(m))) return false
    }
    return true
  })
  r.sort((a, b) => a.date.localeCompare(b.date))
  return c.ordre === 'inverse' ? r.reverse() : r
}

/** Tout ce qui cite une entrée : hypothèses (soutien / contradiction), rapprochements. */
export function relationsDe(id: string, liaisons: Liaison[]) {
  return liaisons
    .map((l) => {
      const role = l.soutiens?.includes(id) ? 'soutient' : l.contradictions?.includes(id) ? 'met en question'
        : l.sources?.includes(id) ? 'source' : null
      return role ? { id: l.id, titre: l.titre ?? l.texte, role } : null
    })
    .filter((x): x is { id: string; titre: string; role: string } => x !== null)
}

/**
 * Distinction des quatre étapes (correctif V0.6, point 5) : on lit beaucoup, on transmet peu.
 * Seuls des extraits des entrées retenues partent vers le modèle, jamais le corpus entier.
 */
export function preparerTransmission(lues: EntreeJournal[], max = 4, longueur = 160) {
  const transmises = lues.slice(0, max).map((e) => ({
    id: e.id, date: e.date, extrait: e.texte.length > longueur ? e.texte.slice(0, longueur) + '…' : e.texte,
  }))
  return { lues: lues.length, transmises, caracteres: transmises.reduce((n, t) => n + t.extrait.length, 0) }
}
