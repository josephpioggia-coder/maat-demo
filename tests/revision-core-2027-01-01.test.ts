// Révision du 01/01/2027 : intelligence augmentative (D90 à D95). Vérifie la présence des textes, pas leur validité clinique.
import { describe, expect, it } from 'vitest'
// @ts-expect-error module JS sans types
import { construireCore } from '../scripts/core-lib.mjs'

const { manifeste, erreurs } = construireCore('core')
const doc = (id: string) => manifeste.documents.find((x: { id: string }) => x.id === id)
const d = manifeste.donnees as any
const section = (id: string, titre: string) => {
  const c: string = doc(id).corps
  const i = c.indexOf(`## ${titre}`)
  return c.slice(i, c.indexOf('\n## ', i + 4))
}
const DEFINITION = "anifestation corporelle nouvelle, persistante, inexpliquée ou qui s'aggrave"

describe('Révision du 01/01/2027', () => {
  it('versions, statut « propose » et aucune validation cochée', () => {
    expect(erreurs).toEqual([])
    for (const [id, v] of [['CORE-001', '0.2.0'], ['CORE-002', '0.3.0'], ['CORE-003', '0.4.0'], ['CORE-004', '0.3.0']]) {
      expect(doc(id).version).toBe(v)
      expect(doc(id).statut).toBe('propose')
      expect(Object.values(doc(id).validations)).toEqual([null, null, null])
    }
  })
  it("D90 : le principe ouvre l'article 10 de la charte", () => {
    expect(doc('CORE-001').corps).toMatch(/Article 10 — [^\n]+\nPrincipe d'intelligence augmentative et de non-substitution\n/)
  })
  it('D91 : treize critères, six questions, cinq appréciations, conformes au texte', () => {
    const r = d.referentiel_epistemologique
    expect(r.criteres_hypothese).toHaveLength(13)
    expect(r.questions_hypothese).toHaveLength(6)
    expect(r.appreciations_hypothese).toHaveLength(5)
    const s = section('CORE-002', '9.')
    for (const q of [...r.criteres_hypothese, ...r.questions_hypothese]) expect(s).toContain(q)
    for (const a of r.appreciations_hypothese) expect(s).toContain(`**${a.libelle}** : ${a.question}`)
    expect(s).toContain("n'attribue ni note ni pourcentage de probabilité")
  })
  it('D92 : même définition des manifestations corporelles dans CORE-003 § 32, CORE-004 § 45 et les agents', () => {
    expect(section('CORE-003', '32.')).toContain(DEFINITION)
    const s45 = section('CORE-004', '45.')
    expect(s45).toContain(DEFINITION)
    expect(s45).toContain('CORE-003, section 32, qui fait seule référence')
    expect(d.methodologie.situations_intervention_humaine.some((x: string) => x.includes(DEFINITION))).toBe(true)
    const acc = d.agents.find((a: any) => a.id === 'AG-ACCOMPAGNATEUR')
    expect(acc.orientation_professionnel.some((x: string) => x.includes(DEFINITION))).toBe(true)
    for (const id of ['CORE-003', 'CORE-004']) expect(doc(id).corps).not.toContain('manifestations physiques')
  })
  it("D93 : document de préparation dans les deux parcours, hypothèses de l'IA absentes par défaut", () => {
    expect(section('CORE-003', '25 bis.')).toContain('absentes par défaut')
    expect(doc('CORE-004').corps).toContain('CORE-003, section 25 bis')
    expect(d.methodologie.document_preparation_rdv.hypotheses_ia_par_defaut).toBe(false)
    const prep = d.agents.find((a: any) => a.id === 'AG-PREPARATEUR')
    expect(prep.perimetre.modalites).toEqual(['autonomie', 'therapeutique'])
    expect(prep.limites.join(' ')).toContain('jamais un dossier clinique')
  })
  it('D94, D95 : confirmation rapportée jamais N4 ou N5 ; un témoignage ne prouve rien', () => {
    expect(section('CORE-002', '14.')).toContain('Elle ne reçoit pas les niveaux N4 ou N5')
    expect(section('CORE-002', '12.')).toContain("ni de la validité de MAAT")
  })
  it('tous les agents : ni maladie nommée, ni pourcentage, ni ressenti prétendu', () => {
    for (const a of d.agents) {
      const l = a.limites.join(' ')
      for (const x of ['Ne nomme aucune maladie', 'pourcentage de probabilité', 'Ne prétend ni éprouver']) expect(l).toContain(x)
    }
  })
})
