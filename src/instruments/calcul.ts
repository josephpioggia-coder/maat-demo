// Calcul des repères : moyennes simples. Ni seuil, ni norme, ni interprétation automatique.
import type { Id, Instrument, Reponses, SectionCotee } from './types'

export const reponsesVides = (): Reponses => ({ notes: {}, textes: {}, choix: [] })

export interface Repere { valeur: number | null; repondus: number; nonConcernes: number; total: number }

export function repere(s: SectionCotee, echelle: Id, r: Reponses, domaine?: Id): Repere {
  const elements = s.elements.filter((e) => domaine === undefined || e.domaine === domaine)
  const valeurs = elements.map((e) => r.notes[e.id]?.[echelle])
  const notes = valeurs.filter((v): v is number => typeof v === 'number')
  const assez = elements.length > 0 && notes.length >= Math.ceil(elements.length * s.partMinimale - 1e-9)
  return {
    valeur: assez ? notes.reduce((a, b) => a + b, 0) / notes.length : null,
    repondus: notes.length,
    nonConcernes: valeurs.filter((v) => v === null).length,
    total: elements.length,
  }
}

export const ecrireRepere = (v: number | null) => (v === null ? '—' : v.toFixed(1).replace('.', ','))

/** Un élément est complet s'il a une note pour chaque échelle, ou s'il est déclaré non concerné. */
export const elementComplet = (s: SectionCotee, id: Id, r: Reponses) => s.echelles.every((e) => r.notes[id]?.[e] !== undefined)
export const nbComplets = (s: SectionCotee, r: Reponses) => s.elements.filter((e) => elementComplet(s, e.id, r)).length

export function noter(r: Reponses, element: Id, echelle: Id, note: number): Reponses {
  const avant = r.notes[element] ?? {}
  // Revenir d'un « non concerné » : les autres échelles redeviennent sans réponse.
  const garde = Object.fromEntries(Object.entries(avant).filter(([, v]) => v !== null))
  return { ...r, notes: { ...r.notes, [element]: { ...garde, [echelle]: note } } }
}

export function basculerNonConcerne(s: SectionCotee, r: Reponses, element: Id): Reponses {
  const deja = s.echelles.every((e) => r.notes[element]?.[e] === null)
  const notes = { ...r.notes }
  if (deja) delete notes[element]
  else notes[element] = Object.fromEntries(s.echelles.map((e) => [e, null]))
  return { ...r, notes }
}

/** Contrôle d'un instrument ; liste d'erreurs vide si le fichier est conforme au format. */
export function controler(i: Instrument): string[] {
  const err: string[] = []
  const vus = new Set<Id>()
  const id = (x: Id) => {
    if (!x.startsWith(`${i.id}.`)) err.push(`${x} : doit commencer par « ${i.id}. »`)
    if (vus.has(x)) err.push(`${x} : identifiant en double`)
    vus.add(x)
  }
  const echelles = new Map(i.echelles.map((e) => [e.id, e]))
  const domaines = new Set(i.domaines.map((d) => d.id))
  i.domaines.forEach((d) => { id(d.id); if (d.definition.length < 30) err.push(`${d.id} : définition absente ou trop courte`) })
  i.echelles.forEach((e) => { id(e.id); if (e.niveaux.length < 2) err.push(`${e.id} : niveaux manquants`) })
  ;[...i.presentation, i.aide, ...i.textes].forEach((b) => id(b.id))
  for (const s of i.sections) {
    id(s.id)
    if (s.genre === 'cotation') {
      s.echelles.forEach((e) => { if (!echelles.has(e)) err.push(`${s.id} : échelle inconnue ${e}`) })
      s.elements.forEach((e) => { id(e.id); if (e.domaine && !domaines.has(e.domaine)) err.push(`${e.id} : domaine inconnu ${e.domaine}`) })
      ;[s.situationPersonnelle, s.preciser, ...(s.questions ?? [])].forEach((q) => q && id(q.id))
    } else s.groupes.forEach((g) => { id(g.id); [...(g.questions ?? []), ...(g.choix ?? [])].forEach((q) => id(q.id)) })
  }
  i.revisions.forEach((r) => { if (!vus.has(r.element)) err.push(`révision : élément inconnu ${r.element}`) })
  return err
}
