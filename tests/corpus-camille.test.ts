import { describe, expect, it } from 'vitest'
// @ts-expect-error module JS sans types
import { controlerCorpus } from '../scripts/corpus-lib.mjs'
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Non-régression du corpus fictif de Camille (lot 0.1.0, Joseph et Eunovia, 11/12/2026).
const copie = () => { const d = mkdtempSync(join(tmpdir(), 'corpus-')); cpSync('corpus/camille', d, { recursive: true }); return d }
const yaml = (d: string) => join(d, 'corpus-camille.yaml')

describe('corpus fictif de Camille — lot 0.1.0', () => {
  const { erreurs, corpus } = controlerCorpus('corpus/camille')
  it('est valide', () => expect(erreurs).toEqual([]))
  it('conserve les identifiants reçus', () => {
    expect(corpus.evenements.map((e: { id: string }) => e.id)).toEqual(Array.from({ length: 12 }, (_, i) => `CAM-${String(i + 1).padStart(3, '0')}`))
    expect(corpus.dossiers.map((e: { id: string }) => e.id)).toEqual(['DT01', 'DT02', 'DT03', 'DT04', 'DT05', 'DT06', 'DT07', 'DT08'])
    expect(corpus.hypotheses.liste.map((e: { id: string }) => e.id)).toEqual(['H01', 'H02', 'H03', 'H04', 'H05', 'H06'])
  })
  it("aucune hypothèse n'a de statut privilégié au départ", () => {
    expect(new Set(corpus.hypotheses.liste.map((h: { statut: string }) => h.statut))).toEqual(new Set(['initiale']))
  })
  it('les interventions cliniques sont marquées simulées', () => {
    for (const id of ['CAM-008', 'CAM-009']) expect(corpus.evenements.find((e: { id: string }) => e.id === id).simule).toBe(true)
  })
  it('refuse une hypothèse transformée en conclusion', () => {
    const d = copie()
    writeFileSync(yaml(d), readFileSync(yaml(d), 'utf8').replace('{ id: H02, texte: attentes insuffisamment explicitées, statut: initiale', '{ id: H02, texte: attentes insuffisamment explicitées, statut: confirmee'))
    expect(controlerCorpus(d).erreurs.join(' ')).toMatch(/H02 : statut « confirmee » interdit/)
  })
  it('refuse un événement présenté comme un fait vérifié', () => {
    const d = copie()
    writeFileSync(yaml(d), readFileSync(yaml(d), 'utf8').replace('id: CAM-003, temporalite: M-12, mois: -12, nature: rapporte', 'id: CAM-003, temporalite: M-12, mois: -12, nature: fait'))
    expect(controlerCorpus(d).erreurs.join(' ')).toMatch(/CAM-003 : un événement du cas est « rapporte »/)
  })
  it('refuse un identifiant en double ou une retouche du texte reçu', () => {
    const d = copie()
    writeFileSync(yaml(d), readFileSync(yaml(d), 'utf8').replace('{ id: DT08,', '{ id: DT07,'))
    const md = join(d, 'CORPUS-CAMILLE-0.1.0.md')
    writeFileSync(md, readFileSync(md, 'utf8').replace('Âge : 42 ans', 'Âge : 43 ans'))
    const e = controlerCorpus(d).erreurs.join(' ')
    expect(e).toMatch(/DT07.*en double/)
    expect(e).toMatch(/empreinte SHA-256 différente/)
  })
  it('refuse un élément de preuve qui ne renvoie à aucun événement', () => {
    const d = copie()
    writeFileSync(yaml(d), readFileSync(yaml(d), 'utf8').replace('{ id: H01, texte: asymétrie effective des investissements, statut: initiale, elements: { favorables: []', '{ id: H01, texte: asymétrie effective des investissements, statut: initiale, elements: { favorables: [CAM-099]'))
    expect(controlerCorpus(d).erreurs.join(' ')).toMatch(/CAM-099.*absent/)
  })
  it('refuse une coordonnée réelle', () => {
    const d = copie()
    writeFileSync(yaml(d), readFileSync(yaml(d), 'utf8').replace('architecte indépendante', 'architecte indépendante, camille@exemple.be'))
    expect(controlerCorpus(d).erreurs.join(' ')).toMatch(/coordonnée réelle/)
  })
})
