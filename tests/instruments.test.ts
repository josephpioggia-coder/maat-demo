import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { basculerNonConcerne, controler, ecrireRepere, nbComplets, noter, repere, reponsesVides } from '../src/instruments/calcul'
import { INSTRUMENTS } from '../src/instruments'
import type { SectionCotee } from '../src/instruments/types'

const { instrument: i, exemple } = INSTRUMENTS[0]
const s1 = i.sections[0] as SectionCotee
const R = 'srda.ressenti', C = 'srda.conduite', K = 'srda.cout'

describe.each(INSTRUMENTS)('Instrument $instrument.id', ({ instrument, exemple: ex }) => {
  it('respecte le format commun', () => expect(controler(instrument)).toEqual([]))
  it('a un exemple fictif, de la même version, dont les réponses existent dans l’instrument', () => {
    expect(ex.fictif).toBe(true)
    expect([ex.instrument, ex.version]).toEqual([instrument.id, instrument.version])
    const texte = JSON.stringify(instrument)
    for (const id of [...Object.keys(ex.reponses.notes), ...Object.keys(ex.reponses.textes), ...ex.reponses.choix]) expect(texte, id).toContain(`"id":"${id}"`)
  })
  it('ne s’annonce ni relu ni validé', () => {
    expect(instrument.statuts.relecture.etat).toBe('non_commencee')
    expect(instrument.statuts.validation.etat).toBe('aucune')
  })
})

describe('Le contrôle du format détecte les erreurs', () => {
  it('identifiant en double, domaine inconnu, révision orpheline', () => {
    const faux = structuredClone(i)
    const s = faux.sections[0] as SectionCotee
    s.elements[1].id = s.elements[0].id
    s.elements[2].domaine = 'srda.zz'
    faux.revisions.push({ version: '0.2', element: 'srda.absent', changement: '', motif: '' })
    const e = controler(faux).join('\n')
    expect(e).toContain('en double'); expect(e).toContain('domaine inconnu'); expect(e).toContain('élément inconnu srda.absent')
  })
})

describe('Calcul des repères', () => {
  const val = (e: string, d?: string) => ecrireRepere(repere(s1, e, exemple.reponses, d).valeur)
  it('retrouve les repères de Nora', () => {
    expect([R, C, K].map((e) => val(e, 'srda.da'))).toEqual(['1,3', '0,7', '1,0'])
    expect([R, C, K].map((e) => val(e, 'srda.db'))).toEqual(['3,0', '0,3', '3,7'])
    expect([R, C, K].map((e) => val(e, 'srda.de'))).toEqual(['3,0', '3,3', '1,7'])
  })
  it('« non concerné » est exclu : deux réponses sur trois suffisent', () => {
    expect(repere(s1, R, exemple.reponses, 'srda.df')).toEqual({ valeur: 2.5, repondus: 2, nonConcernes: 1, total: 3 })
  })
  it('une seule réponse sur trois ne donne aucun repère', () => {
    const r = noter(reponsesVides(), 'srda.a1', R, 4)
    expect(repere(s1, R, r, 'srda.da').valeur).toBeNull()
    expect(ecrireRepere(null)).toBe('—')
  })
  it('la note 0 est une vraie réponse', () => {
    let r = reponsesVides()
    for (const e of ['srda.a1', 'srda.a2', 'srda.a3']) r = noter(r, e, R, 0)
    expect(repere(s1, R, r, 'srda.da').valeur).toBe(0)
  })
  it('passer à « non concerné » puis revenir ne laisse aucune note cachée', () => {
    let r = noter(reponsesVides(), 'srda.a1', R, 3)
    r = basculerNonConcerne(s1, r, 'srda.a1')
    expect(nbComplets(s1, r)).toBe(1)
    r = basculerNonConcerne(s1, r, 'srda.a1')
    expect(r.notes['srda.a1']).toBeUndefined()
  })
})

describe('Garde-fous', () => {
  it('l’écran n’enregistre ni n’envoie aucune réponse', () => {
    for (const f of ['src/ui/RemplirInstrument.tsx', 'src/screens/Questionnaire.tsx', 'src/instruments/calcul.ts']) {
      expect(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), f).not.toMatch(/localStorage|sessionStorage|fetch\(|sendBeacon|indexedDB|useEtat/)
    }
  })
  it('les trois auteurs sont cités, sans approbation supposée', () => {
    expect(i.origine).toMatch(/André.*Légeron.*Pelissolo/)
    expect(i.origine).toContain('n’ont ni relu ni approuvé')
  })
})
