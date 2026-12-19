import { describe, expect, it } from 'vitest'
// @ts-expect-error module JS sans types
import { construireCore } from '../scripts/core-lib.mjs'
import { mkdtempSync, writeFileSync, mkdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

describe('contrôle de MAAT Core', () => {
  it('le référentiel actuel est valide', () => {
    expect(construireCore('core').erreurs).toEqual([])
  })
  it('refuse un cas non marqué fictif', () => {
    const d = mkdtempSync(join(tmpdir(), 'core-'))
    mkdirSync(join(d, 'x'))
    writeFileSync(join(d, 'VERSION'), '0.0.1')
    writeFileSync(join(d, 'x', 'CAS.md'), '---\nid: CORE-X\ntitre: t\nversion: 0.0.1\nstatut: brouillon\nvalidations: {}\ndecisions: []\ndepend_de: []\nfictif: false\ndonnees: [c.yaml]\n---\n')
    writeFileSync(join(d, 'x', 'c.yaml'), 'type: cas\nfictif: false\n')
    const e = construireCore(d).erreurs.join(' | ')
    expect(e).toMatch(/fictif: true/)
  })
})

describe('CORE-001 V0.1.1 et CORE-002 V0.2.0', () => {
  const { manifeste } = construireCore('core')
  it('textes intégraux déposés, statut « propose », aucune validation acquise', () => {
    for (const [id, version] of [['CORE-001', '0.1.1'], ['CORE-002', '0.2.0']]) {
      const d = manifeste.documents.find((x: { id: string }) => x.id === id)
      expect(d.version).toBe(version)
      expect(d.statut).toBe('propose')
      expect(d.validations).toEqual({ strategique: null, informatique: null, clinique: null })
      expect(d.empreinte_sha256).toMatch(/^[0-9a-f]{64}$/)
    }
  })
  it('21 catégories E01–E21 et 12 statuts non linéaires', () => {
    const c = manifeste.donnees.categories_epistemologiques
    expect(c.categories.map((x: { code: string }) => x.code)).toEqual(Array.from({ length: 21 }, (_, i) => `E${String(i + 1).padStart(2, '0')}`))
    expect(c.statuts_epistemologiques.liste).toHaveLength(12)
    expect(c.statuts_epistemologiques.lineaire).toBe(false)
  })
  it('N0–N5, trois systèmes de validation, 18 obligations des agents', () => {
    expect(manifeste.donnees.niveaux.niveaux.map((n: { id: string }) => n.id)).toEqual(['N0', 'N1', 'N2', 'N3', 'N4', 'N5'])
    expect(manifeste.donnees.niveaux.progression_obligatoire).toBe(false)
    expect(manifeste.donnees.systemes_validation.systemes.map((s: { id: string }) => s.id)).toEqual(['formative', 'epistemologique', 'clinique'])
    expect(manifeste.donnees.referentiel_epistemologique.obligations_agents).toHaveLength(18)
    expect(manifeste.donnees.charte.articles).toHaveLength(18)
  })
  it('refuse un texte intégral modifié', () => {
    const d = mkdtempSync(join(tmpdir(), 'core-'))
    writeFileSync(join(d, 'VERSION'), '0.0.1')
    writeFileSync(join(d, 'A.md'), '---\nid: CORE-X\ntitre: t\nversion: 0.0.1\nstatut: propose\nvalidations: {}\ndecisions: []\ndepend_de: []\nfictif: false\nempreinte_sha256: ' + 'ab'.repeat(32) + '\n---\nTexte retouché.\n')
    expect(construireCore(d).erreurs.join(' | ')).toMatch(/empreinte/)
  })
})

describe('Entretien vocal simulé (addendum V0.7 § 14)', () => {
  const { manifeste, erreurs } = construireCore('core')
  const ent = (manifeste.donnees as any).entretien_simule
  it('fictif, simulé, et couvre les 11 temps demandés', () => {
    expect(erreurs).toEqual([])
    expect(ent.fictif).toBe(true)
    expect(ent.simule).toBe(true)
    expect(ent.temps.filter((t: any) => Number.isInteger(t.n) && t.n <= 11)).toHaveLength(11)
    expect(ent.temps.every((t: any) => t.audio_conserve !== true)).toBe(true)
  })
  it('le carrefour est préparé, jamais franchi ; la transcription corrigée reste distincte', () => {
    expect(ent.temps.find((t: any) => t.carrefour).carrefour.franchi).toBe(false)
    const r = ent.temps.find((t: any) => t.revision).revision
    expect(r.avant).not.toBe(r.apres)
  })
  it('refuse un entretien non marqué simulé', () => {
    const d = mkdtempSync(join(tmpdir(), 'core-'))
    writeFileSync(join(d, 'VERSION'), '0.0.1')
    writeFileSync(join(d, 'A.md'), '---\nid: CORE-X\ntitre: t\nversion: 0.0.1\nstatut: brouillon\nvalidations: {}\ndecisions: []\ndepend_de: []\nfictif: true\ndonnees: [e.yaml]\n---\n')
    writeFileSync(join(d, 'e.yaml'), 'type: entretien_simule\nfictif: true\nsimule: false\ntemps: []\n')
    expect(construireCore(d).erreurs.join(' | ')).toMatch(/simule: true/)
  })
})
