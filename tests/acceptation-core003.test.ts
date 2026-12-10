// Tests d'acceptation de CORE-003 V0.1.0 (§ 39, critères CA01 à CA12), un test nommé par critère.
// Ils vérifient que la DÉMONSTRATION respecte les règles telles qu'écrites, pas que la méthode est validée.
import { describe, expect, it } from 'vitest'
import core from '../src/generated/core.json'
import { decider, type Contexte } from '../src/domain/acces'
import { preparerTransmission, rechercher, relationsDe } from '../src/domain/corpus'
import {
  avisEnVigueur, experimentationAutorisee, hypothesesActives, integrerAuManuel, mobilisables, observationsDe,
  peutAttribuerNiveau, peutAttribuerStatutClinique, peutFranchirCarrefour, reformuler, reprendre, reviser, suspendre, transitionPossible,
} from '../src/domain/methode'

const d = (core as any).donnees
const cas = d.cas
const ctx = (): Contexte => ({ partages: structuredClone(cas.partages_initiaux), consentements: structuredClone(cas.consentements), aujourdhui: '2026-12-11' })

describe('CORE-003 — référentiel', () => {
  it('les 12 critères CA01–CA12 et les 14 règles R01–R14 sont dans la configuration', () => {
    expect(d.methodologie.criteres_acceptation.map((c: any) => c.id)).toEqual(Array.from({ length: 12 }, (_, i) => `CA${String(i + 1).padStart(2, '0')}`))
    expect(d.methodologie.regles.map((c: any) => c.id)).toEqual(Array.from({ length: 14 }, (_, i) => `R${String(i + 1).padStart(2, '0')}`))
    expect(d.methodologie.operations.map((o: any) => o.id)).toEqual(['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08'])
    expect(d.methodologie.dimensions.liste).toHaveLength(14)
    expect(d.methodologie.boucles.map((b: any) => b.id)).toEqual(['formative', 'epistemologique', 'clinique'])
  })
  it('les dimensions et objectifs du cas fictif existent dans CORE-003', () => {
    const codes = new Set(d.methodologie.dimensions.liste.map((x: any) => x.code))
    for (const h of cas.hypotheses) for (const c of h.dimensions ?? []) expect(codes.has(c)).toBe(true)
    expect(cas.objectifs.find((o: any) => o.nature === 'therapeutique').origine).toMatch(/jamais par l'IA/)
  })
  it('R05 — le cycle n’est pas linéaire', () => {
    expect(transitionPossible('M07', 'M02')).toBe(true)
    expect(transitionPossible('M01', 'M08')).toBe(true)
  })
  it('R13 — suspendre puis reprendre ramène à la même étape', () => {
    const s = suspendre({ etape: 3, suspendue: false })
    expect(s.suspendue).toBe(true)
    expect(reprendre(s)).toEqual({ etape: 3, suspendue: false })
  })
})

describe('CORE-003 § 39 — critères d’acceptation', () => {
  it('CA01 — une expression originale n’est pas remplacée par une reformulation', () => {
    const o = { id: 'J08', texte: cas.journal.find((e: any) => e.id === 'J08').texte, auteur: 'sujet' as const, niveau: 'N0' as const }
    const r = reformuler(o, 'Camille se dit déçue.', 'ia', 1)
    expect(r.original).toEqual(o)
    expect(r.reformulation.source).toBe('J08')
    expect(r.reformulation.id).not.toBe('J08')
  })
  it('CA02 — une observation et une hypothèse peuvent être distinguées et reliées', () => {
    const h1 = cas.hypotheses.find((h: any) => h.id === 'H1')
    expect(h1.id.startsWith('H')).toBe(true)
    expect(observationsDe(h1).length).toBeGreaterThan(0)
    expect(relationsDe(observationsDe(h1)[0], cas.hypotheses).some((r) => r.id === 'H1')).toBe(true)
  })
  it('CA03 — plusieurs hypothèses peuvent coexister', () => {
    expect(hypothesesActives(cas.hypotheses).length).toBeGreaterThanOrEqual(2)
  })
  it('CA04 — une conclusion peut être contestée ou révisée (l’ancienne version est gardée)', () => {
    const v = reviser([{ valeur: 'Retenu provisoirement', le: '2026-11-20', par: 'sujet' }].map((x) => ({ ...x, motif: 'départ' })) as any,
      'Contesté', '2026-12-10', 'sujet', 'Les observations de X1 nuancent H1')
    expect(v).toHaveLength(2)
    expect(v[0].valeur).toBe('Retenu provisoirement')
    expect(() => reviser(v, 'Retiré', '2026-12-11', 'sujet', '')).toThrow()
  })
  it('CA05 — une recherche longitudinale retrouve une source ancienne autorisée', () => {
    const r = rechercher(cas.journal, { themes: ['reciprocite'], au: '2026-10-31' })
    expect(r.length).toBeGreaterThan(0)
    expect(r[0].date < '2026-11-01').toBe(true)
    expect(decider('participant', 'journal', ctx()).acces).toBe('oui')
  })
  it('CA06 — le participant peut identifier les sources mobilisées', () => {
    const t = preparerTransmission(cas.journal, 3)
    expect(t.transmises.every((x) => cas.journal.some((e: any) => e.id === x.id))).toBe(true)
    expect(t.lues).toBe(cas.journal.length)
  })
  it('CA07 — un agent ne peut attribuer un statut clinique', () => {
    expect(peutAttribuerStatutClinique('ia')).toBe(false)
    expect(peutAttribuerNiveau('ia', 'N4')).toBe(false)
    expect(peutAttribuerNiveau('ia', 'N5')).toBe(false)
    expect(peutAttribuerNiveau('ia', 'N3')).toBe(true)
    expect(peutAttribuerNiveau('psychologue', 'N4')).toBe(true)
  })
  it('CA08 — un carrefour clinique ne peut être franchi sans la décision humaine requise', () => {
    expect(peutFranchirCarrefour({ carrefour: 'C3', par: 'orchestrateur', sujetAConsenti: true }).ok).toBe(false)
    expect(peutFranchirCarrefour({ carrefour: 'C3', par: 'participant', sujetAConsenti: true }).ok).toBe(false)
    expect(peutFranchirCarrefour({ carrefour: 'C3', par: 'psychologue', sujetAConsenti: false }).ok).toBe(false)
    expect(peutFranchirCarrefour({ carrefour: 'C3', par: 'psychologue', sujetAConsenti: true }).ok).toBe(true)
    expect(peutFranchirCarrefour({ carrefour: 'C1', par: 'participant', sujetAConsenti: true }).ok).toBe(true)
  })
  it('CA09 — un avis historique ne peut être présenté comme en vigueur', () => {
    for (const s of ['historique', 'retiré', 'remplacé']) expect(avisEnVigueur(s)).toBe(false)
    expect(avisEnVigueur('en vigueur')).toBe(true)
  })
  it('CA10 — une proposition de l’IA ne peut être intégrée silencieusement au manuel', () => {
    expect(() => integrerAuManuel([], { id: 'EV1', texte: 'x', origine: 'ia' })).toThrow()
    expect(integrerAuManuel([], { id: 'EV1', texte: 'x', origine: 'ia', decisionSujet: { le: '2026-12-16', choix: 'retenu' } })).toHaveLength(1)
  })
  it.todo('CA11 — les droits d’accès sont contrôlés côté serveur (reporté : la démonstration n’a pas de serveur applicatif ; la matrice est testée côté client dans acces.test.ts)')
  it('CA12 — les données d’un autre participant ne peuvent être mobilisées', () => {
    const melange = [{ id: 'J01', participant: 'camille' }, { id: 'Z01', participant: 'autre' }, { id: 'Z02' }]
    expect(mobilisables(melange, 'camille').map((e) => e.id)).toEqual(['J01'])
  })
  it('M07 — l’IA propose une expérimentation, elle ne la prescrit pas', () => {
    expect(experimentationAutorisee({ risque: 'faible', proposeePar: 'ia' }).ok).toBe(false)
    expect(experimentationAutorisee({ risque: 'faible', proposeePar: 'ia', choisiePar: 'sujet' }).ok).toBe(true)
    expect(experimentationAutorisee({ risque: 'eleve', proposeePar: 'ia', choisiePar: 'sujet' }).ok).toBe(false)
  })
})
