import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { FICHES, FLUX, INTERDITS, fiche } from '../src/domain/ecosysteme'

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const ecrans = new Set([...app.matchAll(/\{ id: '([a-z0-9-]+)'/g)].map((m) => m[1]))

describe('Écosystème MAAT', () => {
  it('chaque fiche remplit toute la grille commune', () => {
    for (const f of FICHES) {
      for (const champ of [f.finalite, f.pourQui, f.donnees, f.noteStatut]) expect(champ.length, f.id).toBeGreaterThan(5)
      for (const liste of [f.onYFait, f.iaFait, f.iaNeFaitJamais, f.gardeFous]) expect(liste.length, f.id).toBeGreaterThan(0)
    }
  })
  it('identifiants uniques, modules rattachés à une composante existante', () => {
    expect(new Set(FICHES.map((f) => f.id)).size).toBe(FICHES.length)
    for (const f of FICHES.filter((x) => x.genre === 'module')) expect(fiche(f.parent ?? '')?.genre, f.id).toBe('composante')
  })
  it('les flux relient des fiches existantes et ont un filtre', () => {
    for (const x of FLUX) {
      expect(fiche(x.de), x.id).toBeDefined()
      expect(fiche(x.vers), x.id).toBeDefined()
      expect(x.filtre.length, x.id).toBeGreaterThan(3)
    }
  })
  it('aucun flux ne contredit une interdiction', () => {
    for (const i of INTERDITS) expect(FLUX.some((x) => x.de === i.de && x.vers === i.vers), `${i.de}→${i.vers}`).toBe(false)
  })
  it('rien ne sort de la supervision ; la recherche exige un consentement distinct', () => {
    expect(FLUX.filter((x) => x.de === 'supervision')).toEqual([])
    for (const x of FLUX.filter((y) => y.vers === 'research')) expect(x.filtre).toMatch(/[Cc]onsentement|Mêmes conditions/)
  })
  it('la supervision ne promet jamais une anonymisation', () => {
    const s = fiche('supervision')!
    expect(s.iaNeFaitJamais.join(' ')).toMatch(/Garantir une anonymisation/)
    expect(s.donnees).toMatch(/personnelles/)
  })
  it('les écrans cités existent dans la démo', () => {
    expect(ecrans.has('ecosysteme')).toBe(true)
    for (const f of FICHES) for (const e of f.ecransDemo) expect(ecrans.has(e), `${f.id} → ${e}`).toBe(true)
  })
})

describe('Écosystème — grille à dix rubriques', () => {
  it('dépendances et critères de mise en service renseignés partout', () => {
    for (const f of FICHES) { expect(f.dependances.length, f.id).toBeGreaterThan(0); expect(f.criteres.length, f.id).toBeGreaterThan(0) }
  })
  it('le cloisonnement des agents est entre composantes, pas entre agents d’un même participant (D26)', () => {
    expect(fiche('agents')!.donnees).toMatch(/D26/)
    expect(fiche('agents')!.donnees).toMatch(/ENTRE composantes/)
  })
  it('supervision : quatre étapes et aucune réinjection', () => {
    const s = fiche('supervision')!
    expect(s.onYFait[0]).toMatch(/1\..*2\..*3\..*4\./)
    expect(INTERDITS.some((x) => x.de === 'supervision' && x.vers === 'agents')).toBe(true)
  })
})
