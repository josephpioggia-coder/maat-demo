// Opérations sur une campagne de relecture. Fonctions pures : chacune rend une nouvelle campagne et inscrit
// l'opération au journal, qui ne fait que s'allonger. Une opération interdite lève une erreur lisible.
import type { ActionElement, Avis, Campagne, ContenuAvis, Critere, InstrumentRelu, Relecteur, Seuils, Tour } from './modele'
import { REGLES, VERSION_REGLES } from './regles'

export interface Contexte { par: string; le: string }

const tracer = (c: Campagne, x: Contexte, action: string, objet: string, detail = ''): Campagne =>
  ({ ...c, journal: [...c.journal, { ...x, action, objet, detail }] })
function exiger(ok: unknown, message: string): asserts ok { if (!ok) throw new Error(message) }
export const tourDe = (c: Campagne, n: number): Tour => {
  const t = c.tours.find((x) => x.numero === n)
  exiger(t, `Tour ${n} inconnu`)
  return t
}
const majTour = (c: Campagne, n: number, p: Partial<Tour>): Campagne => ({ ...c, tours: c.tours.map((t) => (t.numero === n ? { ...t, ...p } : t)) })

/** Avis en vigueur d'un tour (le dernier dépôt de chaque relecteur). */
export const avisDuTour = (c: Campagne, n: number): Avis[] => c.avis.filter((a) => a.tour === n && !a.remplacePar)
export const decisionActive = (c: Campagne, avis: string) => c.decisionsAvis.find((d) => d.avis === avis && !d.annulee)
export const avisRetenus = (c: Campagne, n: number): Avis[] =>
  avisDuTour(c, n).filter((a) => decisionActive(c, a.id)?.effet !== 'ecarte_du_calcul')
export const nonReinvites = (c: Campagne): string[] =>
  c.decisionsAvis.filter((d) => !d.annulee).flatMap((d) => c.avis.find((a) => a.id === d.avis)?.relecteur ?? [])

export function preparerTour(c: Campagne, x: Contexte, p: { instrument: InstrumentRelu; seuils: Seuils }): Campagne {
  const dernier = c.tours[c.tours.length - 1]
  exiger(p.instrument.id === c.instrument, 'Cet instrument n’est pas celui de la campagne.')
  exiger(!dernier || dernier.etat === 'clos', 'Le tour précédent doit être clos avant d’en préparer un autre.')
  const numero = (dernier?.numero ?? 0) + 1
  const t: Tour = { numero, version: p.instrument.version, instrument: structuredClone(p.instrument), etat: 'preparation', relecteurs: [], seuils: { ...p.seuils }, regles: VERSION_REGLES, ouvertLe: null, closLe: null }
  return tracer({ ...c, tours: [...c.tours, t] }, x, 'a préparé', `tour ${numero}`, `version ${p.instrument.version}`)
}

export function inviter(c: Campagne, x: Contexte, n: number, r: Relecteur): Campagne {
  const t = tourDe(c, n)
  exiger(t.etat === 'preparation', 'Le panel est figé à l’ouverture du tour.')
  exiger(r.code.trim(), 'Un code de relecteur est nécessaire.')
  exiger(!t.relecteurs.includes(r.code), `${r.code} est déjà dans ce tour.`)
  exiger(!nonReinvites(c).includes(r.code), `${r.code} ne peut pas être réinvité : une décision motivée l’exclut.`)
  const connu = c.relecteurs.some((y) => y.code === r.code)
  return tracer({ ...majTour(c, n, { relecteurs: [...t.relecteurs, r.code] }), relecteurs: connu ? c.relecteurs : [...c.relecteurs, r] },
    x, 'a invité', r.code, `tour ${n}, expertise ${r.expertise}`)
}

export function ouvrirTour(c: Campagne, x: Contexte, n: number): Campagne {
  const t = tourDe(c, n)
  exiger(t.etat === 'preparation', 'Ce tour a déjà été ouvert.')
  exiger(t.relecteurs.length >= t.seuils.minimum, `Il faut au moins ${t.seuils.minimum} relecteurs.`)
  return tracer(majTour(c, n, { etat: 'ouvert', ouvertLe: x.le, regles: VERSION_REGLES }), x, 'a ouvert', `tour ${n}`,
    `version ${t.version}, ${t.relecteurs.length} relecteurs, critères d’exclusion ${VERSION_REGLES} et seuils figés`)
}

/** Ce qui manque avant dépôt. Les notes inférieures à 4 demandent une explication (Désormeaux-Moreau et al., p. 80). */
export function manques(a: ContenuAvis, inst: InstrumentRelu, criteres: Critere[]): string[] {
  const m: string[] = []
  const cles = inst.elements.flatMap((e) => criteres.map((c) => a.notes[e.id]?.[c.id]))
  const vides = cles.filter((n) => !n).length
  const muettes = cles.filter((n) => n && n.valeur < 4 && !n.commentaire.trim()).length
  if (vides) m.push(`${vides} note(s) à donner`)
  if (muettes) m.push(`${muettes} note(s) sous 4 à expliquer`)
  if (!a.conclusion) m.push('votre conclusion')
  if (!a.accordUtilisation) m.push('votre accord d’utilisation')
  return m
}

export function deposer(c: Campagne, x: Contexte, n: number, relecteur: string, contenu: ContenuAvis, criteres: Critere[]): Campagne {
  const t = tourDe(c, n)
  exiger(t.etat === 'ouvert', 'Ce tour n’accepte pas d’avis.')
  exiger(t.relecteurs.includes(relecteur), `${relecteur} ne fait pas partie du panel de ce tour.`)
  const m = manques(contenu, t.instrument, criteres)
  exiger(!m.length, `Avis incomplet : ${m.join(', ')}.`)
  const ancien = avisDuTour(c, n).find((a) => a.relecteur === relecteur)
  const id = `T${n}-${relecteur}-${c.avis.filter((a) => a.tour === n && a.relecteur === relecteur).length + 1}`
  const a: Avis = { ...structuredClone(contenu), id, tour: n, version: t.version, relecteur, deposeLe: x.le, remplacePar: null }
  return tracer({ ...c, avis: [...c.avis.map((y) => (y.id === ancien?.id ? { ...y, remplacePar: id } : y)), a] },
    x, ancien ? 'a remplacé son avis' : 'a déposé son avis', id, ancien ? `remplace ${ancien.id}, conservé` : '')
}

export function cloreTour(c: Campagne, x: Contexte, n: number): Campagne {
  const t = tourDe(c, n)
  exiger(t.etat === 'ouvert', 'Seul un tour ouvert peut être clos.')
  exiger(avisDuTour(c, n).length > 0, 'Aucun avis déposé.')
  return tracer(majTour(c, n, { etat: 'clos', closLe: x.le }), x, 'a clos', `tour ${n}`, `${avisDuTour(c, n).length} avis sur ${t.relecteurs.length} invités`)
}

export function deciderAvis(c: Campagne, x: Contexte, avis: string, code: string, motif: string): Campagne {
  const a = c.avis.find((y) => y.id === avis)
  const r = REGLES.find((y) => y.code === code)
  exiger(a && !a.remplacePar, 'Avis inconnu ou remplacé.')
  exiger(tourDe(c, a.tour).etat === 'clos', 'Une décision se prend après la clôture du tour.')
  exiger(r, 'Critère inconnu : seuls les critères définis avant le tour sont admis.')
  exiger(motif.trim().length >= 15, 'Un motif écrit et précis est obligatoire.')
  exiger(!decisionActive(c, avis), 'Une décision existe déjà pour cet avis.')
  return tracer({ ...c, decisionsAvis: [...c.decisionsAvis, { avis, effet: r.effet, critere: code, motif: motif.trim(), ...x, annulee: null }] },
    x, r.effet === 'ecarte_du_calcul' ? 'a écarté du calcul' : 'a décidé de ne pas réinviter l’auteur de', avis, `${code} : ${motif.trim()}`)
}

export function annulerDecisionAvis(c: Campagne, x: Contexte, avis: string, motif: string): Campagne {
  const d = decisionActive(c, avis)
  exiger(d, 'Aucune décision à annuler.')
  exiger(motif.trim(), 'Un motif est obligatoire.')
  return tracer({ ...c, decisionsAvis: c.decisionsAvis.map((y) => (y === d ? { ...y, annulee: { motif: motif.trim(), ...x } } : y)) },
    x, 'a annulé la décision sur', avis, motif.trim())
}

export function deciderElement(c: Campagne, x: Contexte, tour: number, element: string, action: ActionElement, motif: string): Campagne {
  exiger(tourDe(c, tour).etat === 'clos', 'Une décision se prend après la clôture du tour.')
  exiger(motif.trim(), 'Un motif est obligatoire.')
  return tracer({ ...c, decisionsElements: [...c.decisionsElements, { tour, element, action, motif: motif.trim(), ...x }] },
    x, `a décidé de ${action}`, element, motif.trim())
}
export const decisionElement = (c: Campagne, tour: number, element: string) =>
  c.decisionsElements.filter((d) => d.tour === tour && d.element === element).at(-1)

/** Ordre de présentation propre à chaque relecteur, stable quand il revient (évite un biais d'ordre). */
export function ordrePour<T>(liste: T[], graine: string): T[] {
  let h = 2166136261
  for (const ch of graine) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) }
  const r = [...liste]
  for (let i = r.length - 1; i > 0; i--) {
    h = (h + 0x6d2b79f5) | 0
    let t = Math.imul(h ^ (h >>> 15), 1 | h)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    const j = ((t ^ (t >>> 14)) >>> 0) % (i + 1)
    ;[r[i], r[j]] = [r[j], r[i]]
  }
  return r
}
