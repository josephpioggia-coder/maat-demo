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
