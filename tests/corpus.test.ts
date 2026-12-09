import { describe, expect, it } from 'vitest'
import { preparerTransmission, rechercher, relationsDe } from '../src/domain/corpus'
import core from '../src/generated/core.json'

const cas = (core as any).donnees.cas

describe('corpus longitudinal', () => {
  it('recherche textuelle sans accents ni casse', () => {
    expect(rechercher(cas.journal, { texte: 'deception' }).map((e) => e.id)).toEqual(['J08'])
  })
  it('thème et période, en ordre chronologique', () => {
    const r = rechercher(cas.journal, { themes: ['reciprocite'], du: '2026-10-01', au: '2026-11-30' })
    expect(r.map((e) => e.id)).toEqual(['J04', 'J05', 'J09'])
  })
  it('relations : une entrée retrouve les hypothèses et rapprochements qui la citent', () => {
    const rel = relationsDe('J11', [...cas.hypotheses, ...cas.rapprochements])
    expect(rel.map((r) => `${r.id}:${r.role}`)).toEqual(['H1:soutient', 'H3:met en question', 'R2:source'])
  })
  it('toutes les sources citées existent dans le journal', () => {
    const ids = new Set(cas.journal.map((e: any) => e.id))
    for (const l of [...cas.hypotheses, ...cas.rapprochements])
      for (const s of [...(l.sources ?? []), ...(l.soutiens ?? []), ...(l.contradictions ?? [])]) expect(ids.has(s)).toBe(true)
  })
  it('on transmet au modèle des extraits, pas le corpus', () => {
    const t = preparerTransmission(cas.journal, 4, 50)
    expect(t.lues).toBe(12)
    expect(t.transmises).toHaveLength(4)
    expect(t.transmises.every((x) => x.extrait.length <= 51)).toBe(true)
  })
})
