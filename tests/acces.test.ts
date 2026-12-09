import { describe, expect, it } from 'vitest'
import { decider, DOMAINES, type Contexte } from '../src/domain/acces'
import core from '../src/generated/core.json'

const cas = (core as any).donnees.cas
const base = (): Contexte => ({
  partages: structuredClone(cas.partages_initiaux),
  consentements: structuredClone(cas.consentements),
  aujourdhui: '2026-12-11',
})

describe('matrice des accès', () => {
  it('la psychologue voit ce qui est partagé, rien de plus', () => {
    const c = base()
    expect(decider('psychologue', 'journal', c).acces).toBe('oui')
    expect(decider('psychologue', 'recherche', c).acces).toBe('non')
    expect(decider('psychologue', 'technique', c).acces).toBe('non')
  })
  it('révoquer le partage coupe immédiatement l’accès de la psychologue', () => {
    const c = base()
    c.partages.find((p) => p.beneficiaire === 'psychologue')!.actif = false
    for (const d of DOMAINES) expect(decider('psychologue', d.id, c).acces).toBe('non')
  })
  it('un partage expiré ne donne plus accès', () => {
    const c = { ...base(), aujourdhui: '2027-06-01' }
    expect(decider('psychologue', 'journal', c).acces).toBe('non')
  })
  it('aucun accès général des administrateurs aux contenus', () => {
    const c = base()
    for (const d of ['journal', 'analyses', 'clinique', 'avis', 'supervision', 'recherche'] as const)
      expect(decider('administrateur', d, c).acces).toBe('exceptionnel')
  })
  it('les agents IA lisent le corpus autorisé mais pas les notes cliniques ni l’identité', () => {
    const c = base()
    expect(decider('orchestrateur', 'journal', c).acces).toBe('oui')
    expect(decider('orchestrateur', 'analyses', c).acces).toBe('oui')
    expect(decider('orchestrateur', 'clinique', c).acces).toBe('non')
    expect(decider('orchestrateur', 'identification', c).acces).toBe('non')
  })
  it('retirer le consentement à l’analyse IA coupe tous les agents', () => {
    const c = base()
    c.consentements.find((x) => x.finalite === 'analyse_ia')!.accorde = false
    for (const d of DOMAINES) expect(decider('orchestrateur', d.id, c).acces).toBe('non')
  })
  it('le superviseur ne voit que le cas pseudonymisé', () => {
    const c = base()
    expect(decider('superviseur', 'supervision', c).acces).toBe('oui')
    expect(decider('superviseur', 'identification', c).acces).toBe('non')
    expect(decider('superviseur', 'journal', c).acces).toBe('non')
  })
  it('le chercheur n’a rien sans consentement à la recherche', () => {
    expect(decider('chercheur', 'recherche', base()).acces).toBe('non')
  })
})

import { peutEcrireAvis } from '../src/domain/acces'
describe('avis thérapeutiques', () => {
  it('ni l’IA ni la participante ne peuvent écrire un avis', () => {
    expect(peutEcrireAvis('orchestrateur', base()).acces).toBe('non')
    expect(peutEcrireAvis('participant', base()).acces).toBe('non')
    expect(peutEcrireAvis('psychologue', base()).acces).toBe('oui')
  })
})
