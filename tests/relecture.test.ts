import { describe, expect, it } from 'vitest'
import { arrondi, ivcElement, ivcMoyen, kappaModifie, ratioSatisfaction, resultat, resultats } from '../src/relecture/accord'
import { avisFictif, campagnesExemple } from '../src/relecture/exemple'
import { csv, csvNotes, csvResultats, dossierJson } from '../src/relecture/exports'
import { instrument, INSTRUMENTS } from '../src/relecture/instruments'
import { CRITERES, SEUILS_PROPOSES, avisVide, type Campagne } from '../src/relecture/modele'
import { annulerDecisionAvis, avisDuTour, avisRetenus, cloreTour, deciderAvis, deposer, inviter, manques, ordrePour, ouvrirTour, preparerTour } from '../src/relecture/moteur'
import { signaux } from '../src/relecture/regles'
import { comparer, differences } from '../src/relecture/versions'

const x = { par: 'test', le: '2027-02-01T10:00' }
const srda = () => campagnesExemple()[0]
const essai = () => campagnesExemple()[1]

// Désormeaux-Moreau et al. (2020), figure 4, p. 83 : 10 énoncés notés par 9 experts.
const FIG4 = ['244344444', '333444433', '344444414', '444344433', '324444443', '434444444', '334444434', '123444423', '333244414', '234344444']
  .map((l) => [...l].map(Number))

describe('indices d’accord', () => {
  it('retrouvent l’exemple publié (figure 4)', () => {
    expect(FIG4.map((l) => arrondi(ivcElement(l)!))).toEqual([0.89, 1, 0.89, 1, 0.89, 1, 1, 0.67, 0.78, 0.89])
    expect(arrondi(FIG4.reduce((s, l) => s + ivcElement(l)!, 0) / 10)).toBe(0.9)
  })
  it('acceptent 7 accords sur 9 au seuil de 0,78 et refusent 6 sur 9', () => {
    expect(resultat(FIG4[8], SEUILS_PROPOSES).verdict).toBe('atteint')
    expect(resultat(FIG4[7], SEUILS_PROPOSES).verdict).toBe('a_revoir')
  })
  // Le tableau publié part de valeurs déjà arrondies : il affiche 0,81, 0,57, 0,65 et 0,88 là où le calcul exact donne 0,82, 0,56, 0,66 et 0,87.
  it('retrouvent le kappa modifié publié (Polit et al., 2007, tableau 4) à 0,01 près', () => {
    const k = (n: number, a: number) => arrondi(kappaModifie([...Array(a).fill(4), ...Array(n - a).fill(1)])!)
    expect([k(3, 2), k(4, 3), k(5, 4), k(6, 5), k(6, 4), k(7, 5), k(8, 7), k(8, 6), k(9, 7)]).toEqual([0.47, 0.67, 0.76, 0.82, 0.56, 0.66, 0.87, 0.72, 0.76])
  })
  it('n’interprètent rien sous trois notes, et exigent l’unanimité à 3 ou 4', () => {
    expect(resultat([4, 4], SEUILS_PROPOSES).verdict).toBe('trop_peu')
    expect(kappaModifie([4, 4])).toBeNull()
    expect(ivcElement([])).toBeNull()
    expect(resultat([4, 4, 1], SEUILS_PROPOSES).verdict).toBe('a_revoir')
    expect(resultat([4, 4, 4, 1], SEUILS_PROPOSES).verdict).toBe('a_revoir')
  })
})

describe('exclusion des avis', () => {
  it('n’écarte que sur décision, garde les deux calculs et signale le changement de lecture', () => {
    const c = srda(), i = instrument('srda', '0.1')
    expect(avisDuTour(c, 1)).toHaveLength(8)
    expect(avisRetenus(c, 1).map((a) => a.relecteur)).not.toContain('R8')
    expect(avisRetenus(c, 1).map((a) => a.relecteur)).toContain('R3') // non réinvité, mais toujours compté
    const l = resultats(i, CRITERES, avisRetenus(c, 1), avisDuTour(c, 1), SEUILS_PROPOSES).find((y) => y.element === 'srda.e3')!.parCritere.pertinence
    expect([l.tous.verdict, l.retenus.verdict, l.change]).toEqual(['a_revoir', 'atteint', true])
  })
  it('signale les notes uniformes et le conflit d’intérêts, jamais la sévérité comme motif', () => {
    const c = srda(), i = instrument('srda', '0.1'), tous = avisDuTour(c, 1)
    const codes = (r: string) => signaux(tous.find((a) => a.relecteur === r)!, i, CRITERES, tous).map((s) => s.code)
    expect(codes('R3')).toContain('R1')
    expect(codes('R8')).toContain('E2')
    expect(codes('R4')).not.toContain('R1')
    expect(ratioSatisfaction(tous.find((a) => a.relecteur === 'R3')!, 'clarte')).toBe(1)
  })
  it('exige un critère défini, un motif écrit et un tour clos ; l’annulation laisse une trace', () => {
    const c = srda()
    expect(() => deciderAvis(c, x, 'T1-R5-1', 'DESACCORD', 'Trop sévère à mon goût, je retire.')).toThrow(/critères définis/)
    expect(() => deciderAvis(c, x, 'T1-R5-1', 'R2', 'bof')).toThrow(/motif/)
    expect(() => deciderAvis(essai(), x, 'T2-R1-1', 'R2', 'Une raison suffisamment longue.')).toThrow(/clôture/)
    const d = annulerDecisionAvis(c, x, 'T1-R8-1', 'Erreur de saisie')
    expect(avisRetenus(d, 1)).toHaveLength(8)
    expect(d.decisionsAvis).toHaveLength(c.decisionsAvis.length)
    expect(d.journal).toHaveLength(c.journal.length + 1)
  })
})

describe('tours de relecture', () => {
  const neuve = (): Campagne => ({ ...essai(), relecteurs: [], tours: [], avis: [], decisionsAvis: [], decisionsElements: [], journal: [] })
  const r = (code: string) => ({ code, expertise: 'professionnelle' as const, profil: '' })
  it('figent le panel, et refusent moins de trois relecteurs', () => {
    let c = preparerTour(neuve(), x, { instrument: instrument('essai', '0.1'), seuils: SEUILS_PROPOSES })
    c = inviter(inviter(c, x, 1, r('A')), x, 1, r('B'))
    expect(() => ouvrirTour(c, x, 1)).toThrow(/au moins 3/)
    c = ouvrirTour(inviter(c, x, 1, r('C')), x, 1)
    expect(() => inviter(c, x, 1, r('D'))).toThrow(/figé/)
    expect(() => preparerTour(c, x, { instrument: instrument('essai', '0.2'), seuils: SEUILS_PROPOSES })).toThrow(/clos/)
  })
  it('refusent un avis incomplet, d’une autre version ou hors panel', () => {
    const c = essai(), i = instrument('essai', '0.2')
    expect(manques(avisVide(), i, CRITERES)).toHaveLength(3)
    expect(() => deposer(c, x, 2, 'R3', avisVide(), CRITERES)).toThrow(/incomplet/)
    const muet = avisFictif(i); muet.notes['essai.fin'].clarte = { valeur: 2, commentaire: ' ' }
    expect(() => deposer(c, x, 2, 'R3', muet, CRITERES)).toThrow(/à expliquer/)
    expect(() => deposer(c, x, 2, 'R3', avisFictif(instrument('essai', '0.1')), CRITERES)).toThrow(/incomplet/)
    expect(() => deposer(c, x, 2, 'R7', avisFictif(i), CRITERES)).toThrow(/panel/)
  })
  it('conservent l’avis remplacé et ne comptent que le dernier', () => {
    const i = instrument('essai', '0.2')
    const c = deposer(essai(), x, 2, 'R1', avisFictif(i, { 'essai.lieu': { c: [3, 'Trop vague.'] } }), CRITERES)
    expect(c.avis.filter((a) => a.tour === 2 && a.relecteur === 'R1')).toHaveLength(2)
    expect(avisDuTour(c, 2).filter((a) => a.relecteur === 'R1').map((a) => a.id)).toEqual(['T2-R1-2'])
  })
  it('n’autorisent pas la réinvitation d’un relecteur écarté', () => {
    const c = preparerTour(srda(), x, { instrument: instrument('srda', '0.2'), seuils: SEUILS_PROPOSES })
    expect(() => inviter(c, x, 2, r('R3'))).toThrow(/réinvité/)
    expect(() => inviter(c, x, 2, r('R1'))).not.toThrow()
  })
  it('permettent un deuxième tour complet avec indice moyen', () => {
    const i = instrument('essai', '0.2')
    const c = cloreTour(deposer(essai(), x, 2, 'R3', avisFictif(i), CRITERES), x, 2)
    const l = resultats(i, CRITERES, avisRetenus(c, 2), avisDuTour(c, 2), SEUILS_PROPOSES)
    expect(ivcMoyen(l, 'clarte')).toBe(1)
  })
  it('présentent les éléments dans un ordre propre à chaque relecteur, et stable', () => {
    const l = instrument('srda', '0.1').elements.map((e) => e.id)
    expect(ordrePour(l, 'T1-R1')).toEqual(ordrePour(l, 'T1-R1'))
    expect(ordrePour(l, 'T1-R1')).not.toEqual(ordrePour(l, 'T1-R2'))
    expect([...ordrePour(l, 'T1-R1')].sort()).toEqual([...l].sort())
  })
})

describe('versions et exportation', () => {
  it('chaque instrument a des identifiants uniques et des domaines connus', () => {
    for (const i of INSTRUMENTS) {
      expect(new Set(i.elements.map((e) => e.id)).size).toBe(i.elements.length)
      for (const e of i.elements) expect(i.domaines.map((d) => d.id)).toContain(e.domaine)
    }
  })
  it('comparent par identifiant, pas par position', () => {
    const l = comparer(instrument('essai', '0.1'), instrument('essai', '0.2'))
    expect(Object.fromEntries(l.map((y) => [y.id, y.changement]))).toEqual({ 'essai.lieu': 'inchange', 'essai.fait': 'reformule', 'essai.emotion': 'inchange', 'essai.corps': 'inchange', 'essai.fin': 'ajoute' })
    expect(comparer(instrument('essai', '0.2'), instrument('essai', '0.1')).find((y) => y.id === 'essai.fin')?.changement).toBe('retire')
    expect(differences('un chat noir', 'un chien noir').map((m) => m.type)).toEqual(['egal', 'retrait', 'ajout', 'egal'])
  })
  it('lisent le format commun des instruments et y retrouvent les changements déclarés', () => {
    const a = instrument('srda', '0.1'), b = instrument('srda', '0.2')
    const l = Object.fromEntries(comparer(a, b).map((y) => [y.id, y.changement]))
    expect([l['srda.k2'], l['srda.g2'], l['srda.cout'], l['srda.a1'], l['srda.g5']]).toEqual(['reformule', 'reformule', 'reformule', 'inchange', 'inchange'])
    expect(Object.values(l).filter((y) => y === 'ajoute' || y === 'retire')).toHaveLength(0)
    expect(b.elements.filter((e) => /^srda\.[a-f]\d$/.test(e.id))).toHaveLength(18)
  })
  it('conservent le texte exact soumis au tour', () => {
    const c = srda()
    expect(c.tours[0].instrument.elements.find((e) => e.id === 'srda.k2')?.texte).toMatch(/vêtements/)
  })
  it('exportent sans formule exécutable, avec la portée écrite', () => {
    expect(csv([['=1+1', 'a;b', 0.5]])).toBe('\uFEFF\'=1+1;"a;b";0,5')
    const c = srda(), i = instrument('srda', '0.1')
    expect(csvResultats(c, 1, CRITERES)).toMatch(/Ne constitue ni une validation psychométrique/)
    expect(csvNotes(c, 1, CRITERES).split('\r\n')).toHaveLength(4 + 8 * i.elements.length * 2)
  })
  it('ne livrent pas les avis d’un tour encore ouvert', () => {
    const c = essai()
    expect(() => csvResultats(c, 2, CRITERES)).toThrow(/clôture/)
    expect(JSON.parse(dossierJson(c, CRITERES)).campagne.avis.every((a: { tour: number }) => a.tour === 1)).toBe(true)
  })
})
