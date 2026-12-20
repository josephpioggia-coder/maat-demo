// Révision ciblée du 19/12/2026 : CORE-002 V0.2.0 (D56, D61) et CORE-003 V0.2.0 (D53, D54, D55, D57).
import { describe, expect, it } from 'vitest'
// @ts-expect-error module JS sans types
import { construireCore } from '../scripts/core-lib.mjs'

const { manifeste, erreurs } = construireCore('core')
const doc = (id: string) => manifeste.documents.find((x: { id: string }) => x.id === id)

describe('CORE-002 V0.2.0 — qualification des connaissances générales', () => {
  const q = (manifeste.donnees as any).qualification_connaissances
  it('texte déposé avec empreinte, statut « propose »', () => {
    expect(erreurs).toEqual([])
    const d = doc('CORE-002')
    expect(d.version).toBe('0.2.0')
    expect(d.statut).toBe('propose')
    expect(d.corps).toContain('## 12 bis. Qualification des connaissances générales')
    expect(d.corps).toContain('## 12 ter. Connaissances générales et connaissances personnelles')
  })
  it('quatre axes indépendants ; l\'expérience du sujet n\'en fait pas partie', () => {
    expect(q.axes.map((a: { id: string }) => a.id)).toEqual(['origine', 'nature', 'etayage', 'debat'])
    expect(q.registres.map((r: { id: string }) => r.id)).toEqual(['general', 'personnel'])
  })
  it('étayage en huit valeurs, par usage ; sans source, « indéterminé » et jamais « non évaluée »', () => {
    const e = q.axes.find((a: { id: string }) => a.id === 'etayage')
    expect(e.valeurs).toHaveLength(8)
    expect(e.par_usage).toBe(true)
    expect(e.valeur_ia_sans_source).toBe('indeterminee')
    expect(e.valeur_ia_sans_source).not.toBe('non_evaluee')
  })
  it('la tradition est une origine, pas une valeur d\'étayage ; origine multiple', () => {
    const [origine, , etayage] = q.axes
    expect(origine.multiple).toBe(true)
    expect(origine.valeurs).toContain('traditionnelle')
    expect(etayage.valeurs.map((v: { id: string }) => v.id)).not.toContain('traditionnelle')
  })
})

describe('CORE-003 V0.2.0 — principe, cycle pédagogique, sécurité, dimensions', () => {
  const d = doc('CORE-003')
  it('version et dépendance à jour', () => {
    expect(d.version).toBe('0.3.0')
    expect(d.depend_de).toContain('CORE-002@0.2.0')
    expect(d.decisions).toEqual(expect.arrayContaining(['D53', 'D54', 'D55', 'D57']))
  })
  it('principe directeur et représentation pédagogique avec M06 comme point d\'articulation', () => {
    expect(d.corps).toContain('### 5.1. Principe directeur')
    expect(d.corps).toContain('### 5.3. Représentation pédagogique du cycle')
    expect(d.corps).toMatch(/Point d'articulation : appropriation personnelle \| M06/)
    expect(d.corps).toContain('ne remplace pas les opérations M01 à M08')
  })
  it('M07 : contre-indications, signaux d\'arrêt, recours, protocole de crise, relecture préalable', () => {
    for (const t of ['contre-indications connues', "signaux d'arrêt", 'recours à un professionnel qualifié', 'protocole de vigilance', 'relecture médicale et clinique préalable']) expect(d.corps).toContain(t)
  })
  it('§ 32 : protocole de crise validé avant toute mise à disposition, autonome comme accompagné (V0.2.1)', () => {
    expect(d.corps).toContain("avant toute mise à disposition du dispositif auprès de personnes réelles, qu'il s'agisse du parcours autonome ou du parcours thérapeutique accompagné")
    expect(d.corps).not.toContain('Ce protocole doit être validé avant toute utilisation réelle du parcours thérapeutique.')
  })
  it('quatorze dimensions de référence et notions préservées', () => {
    expect((manifeste.donnees as any).methodologie.dimensions.liste).toHaveLength(14)
    expect(d.corps).toContain('### 14.2. Notions préservées')
    for (const n of ['Identité', 'Finitude', 'Polarités', 'Contradictions']) expect(d.corps).toContain(`| ${n}`)
  })
  it('§ 17.1 : principe du coin de ciel bleu et ses conditions (V0.3.0, D78)', () => {
    expect(d.corps).toContain('### 17.1. Principe du coin de ciel bleu')
    expect(d.corps).toContain("ne jamais réduire l'existence d'une personne à ce qui la fait souffrir")
    expect(d.corps).toContain("Aucune phrase d'ouverture n'est présentée sur l'écran d'aide urgente ni pendant un échange de vigilance")
    expect(d.corps).toContain("La personne peut masquer les phrases d'ouverture.")
  })
})
