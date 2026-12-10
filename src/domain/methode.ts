// Règles de CORE-003 (V0.1.0, proposé) traduites en fonctions pures, testées par tests/acceptation-core003.test.ts.
// Aucune de ces règles n'est validée scientifiquement, cliniquement ni juridiquement : elles traduisent le texte
// tel qu'il a été reçu, pour que la démonstration s'y tienne et qu'un écart soit visible dans un test.
import type { Role } from './acces'

export type Auteur = 'sujet' | 'ia' | 'psychologue' | 'superviseur'
export type Niveau = 'N0' | 'N1' | 'N2' | 'N3' | 'N4' | 'N5'

/** R01 / CA01 — une reformulation est un objet DISTINCT de l'expression originale, qui reste intacte. */
export interface Expression { id: string; texte: string; auteur: Auteur; niveau: Niveau }
export interface Reformulation extends Expression { source: string }
export function reformuler(original: Expression, texte: string, auteur: Auteur, n: number): { original: Expression; reformulation: Reformulation } {
  return {
    original: { ...original },
    reformulation: { id: `${original.id}-R${n}`, texte, auteur, niveau: 'N1', source: original.id },
  }
}

/** CA02 / CA03 — une hypothèse est reliée à des observations, plusieurs hypothèses coexistent sans en exclure aucune. */
export interface Hypothese { id: string; texte: string; statut: string; soutiens: string[]; contradictions: string[] }
export const hypothesesActives = (hs: Hypothese[]) => hs.filter((h) => !['Retiré', 'Remplacé'].includes(h.statut))
export const observationsDe = (h: Hypothese) => [...h.soutiens, ...h.contradictions]

/** CA04 / R08 — toute conclusion reste révisable : la révision crée une nouvelle version, l'ancienne est gardée. */
export interface Version<T> { valeur: T; le: string; par: Auteur; motif: string }
export function reviser<T>(historique: Version<T>[], valeur: T, le: string, par: Auteur, motif: string): Version<T>[] {
  if (!motif.trim()) throw new Error('Une révision doit être motivée (CORE-003 § 13)')
  return [...historique, { valeur, le, par, motif }]
}

/** CA07 / R04 — un agent ne peut attribuer ni un statut clinique ni un niveau supérieur à N3 (CORE-002 § 5). */
export function peutAttribuerNiveau(auteur: Auteur, niveau: Niveau): boolean {
  if (niveau === 'N4' || niveau === 'N5') return auteur === 'psychologue'
  if (auteur === 'ia') return niveau !== 'N0' // N0 = expression du sujet lui-même
  return true
}
export const peutAttribuerStatutClinique = (auteur: Auteur) => auteur === 'psychologue'

/** CA08 — un carrefour clinique (C1–C5) n'est franchi que par la décision humaine requise. */
export interface DecisionCarrefour { carrefour: string; par: Role | 'participant'; sujetAConsenti: boolean }
export function peutFranchirCarrefour(d: DecisionCarrefour): { ok: boolean; raison: string } {
  if (d.par === 'orchestrateur') return { ok: false, raison: 'L’orchestrateur prépare le carrefour, il ne le franchit pas (CORE-003 § 37)' }
  if (!d.sujetAConsenti) return { ok: false, raison: 'Le sujet n’a pas accepté de partager le dossier du carrefour' }
  if (d.carrefour === 'C0' || d.carrefour === 'C1') return d.par === 'participant' || d.par === 'psychologue'
    ? { ok: true, raison: 'Décision humaine' } : { ok: false, raison: 'Décision du sujet ou du professionnel requise' }
  return d.par === 'psychologue' ? { ok: true, raison: 'Décision du professionnel' } : { ok: false, raison: 'Décision du professionnel requise' }
}

/** CA09 — un avis historique, retiré ou remplacé n'est jamais présenté comme en vigueur. */
export const avisEnVigueur = (statut: string) => !['retiré', 'historique', 'remplacé', 'Retiré', 'Remplacé'].includes(statut)

/** CA10 / R03 — une proposition de l'IA n'entre au manuel que par une décision explicite du sujet. */
export interface ElementManuel { id: string; texte: string; origine: Auteur; decisionSujet?: { le: string; choix: 'retenu' | 'nuancé' } }
export function integrerAuManuel(manuel: ElementManuel[], e: ElementManuel): ElementManuel[] {
  if (e.origine === 'ia' && !e.decisionSujet) throw new Error('Intégration silencieuse refusée : le sujet doit décider (CORE-003 R03)')
  return manuel.some((x) => x.id === e.id) ? manuel : [...manuel, e]
}

/** M07 / § 12 — l'IA peut PROPOSER une expérimentation, jamais la prescrire ; une action risquée exige un professionnel. */
export interface Experimentation { risque: 'faible' | 'eleve'; proposeePar: Auteur; choisiePar?: 'sujet' | 'psychologue' }
export function experimentationAutorisee(x: Experimentation): { ok: boolean; raison: string } {
  if (!x.choisiePar) return { ok: false, raison: 'Une proposition reste une proposition tant que le sujet ne l’a pas choisie' }
  if (x.risque === 'eleve' && x.choisiePar !== 'psychologue') return { ok: false, raison: 'Expérimentation à risque : examen par un professionnel requis (§ 12)' }
  return { ok: true, raison: 'Choisie par le sujet' }
}

/** R13 — le sujet peut interrompre à tout moment ; rien n'est perdu, rien n'est conclu à sa place. */
export interface Seance { etape: number; suspendue: boolean; reprendreA?: number }
export const suspendre = (s: Seance): Seance => ({ ...s, suspendue: true, reprendreA: s.etape })
export const reprendre = (s: Seance): Seance => ({ etape: s.reprendreA ?? s.etape, suspendue: false })

/** R05 — le cycle n'est pas linéaire : depuis n'importe quelle opération, on peut revenir à n'importe quelle autre. */
export const OPERATIONS = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08'] as const
export const transitionPossible = (de: string, vers: string) => OPERATIONS.includes(de as never) && OPERATIONS.includes(vers as never)

/** CA12 — seules les entrées du sujet lui-même peuvent être mobilisées ; une entrée sans propriétaire est écartée. */
export function mobilisables<T extends { participant?: string }>(entrees: T[], sujet: string): T[] {
  return entrees.filter((e) => e.participant === sujet)
}
