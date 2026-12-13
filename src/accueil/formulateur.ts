// Formulation des énoncés de l'agent d'accueil.
//
// Le moteur décide QUOI dire (plan d'intervention) ; le formulateur décide COMMENT le dire. Ce prototype n'appelle
// aucune IA : `FormulateurGabarits` remplit des gabarits fixes. Un vrai modèle de langue pourra plus tard prendre
// sa place derrière la même interface `Formulateur`, quel que soit son fournisseur, sans changer le moteur — et
// chacun de ses énoncés repassera par `controlerEnonce` (une question au plus, aucun terme diagnostique, aucune
// émotion que la personne n'a pas nommée). Un énoncé refusé est remplacé par le gabarit.

import { EMOTIONS, OBJECTIFS, TERMES_DIAGNOSTIQUES, type ObjectifId, type TypeIntervention } from './canevas'

export type Preambule = 'refus' | 'merci' | 'correction_notee' | 'reprise' | 'validation'

export interface PlanIntervention {
  type: TypeIntervention
  objectif?: ObjectifId
  /** Variante de question pour cet objectif (0 = la plus simple). */
  variante?: number
  /** Paroles exactes de la personne, à citer entre guillemets. */
  citation?: string
  preambule?: Preambule
  /** Libellés des réponses cochées sur la page d'accueil (ouverture seulement). */
  motifs?: string[]
  /** Rubriques déjà abordées (synthèse intermédiaire). */
  abordees?: string[]
  /** Ce que l'énoncé ne doit jamais contenir (rappelé au formulateur ; vérifié par controlerEnonce). */
  interdits: string[]
}

export const INTERDITS_COMMUNS = [
  'hypothèse', 'interprétation', 'diagnostic', 'émotion non nommée par la personne', 'plus d\'une question',
  'question sur l\'histoire personnelle ou les accompagnements antérieurs', 'empathie simulée',
]

/** Interface remplaçable : gabarits aujourd'hui, modèle de langue (n'importe quel fournisseur) demain. */
export interface Formulateur {
  readonly nom: string
  readonly simule: boolean
  formuler(plan: PlanIntervention): string
}

const PREAMBULES: Record<Preambule, string> = {
  refus: 'Entendu, nous laissons ce sujet de côté.',
  merci: 'Merci.',
  correction_notee: "C'est noté avec vos mots.",
  reprise: 'Nous reprenons.',
  validation: 'Merci de l\'avoir vérifié.',
}

/** Cite les paroles exactes ; pas de point ajouté si la citation se termine déjà par une ponctuation. */
function citer(c: string): string {
  return `« ${c} »${/[.!?…]$/.test(c) ? '' : '.'}`
}

function question(objectif: ObjectifId, variante = 0): string {
  const q = OBJECTIFS.find(o => o.id === objectif)!.questions
  return q[Math.min(variante, q.length - 1)]
}

export class FormulateurGabarits implements Formulateur {
  readonly nom = 'Gabarits (simulé, sans IA)'
  readonly simule = true

  formuler(plan: PlanIntervention): string {
    const avant = plan.preambule ? PREAMBULES[plan.preambule] + ' ' : ''
    switch (plan.type) {
      case 'ouverture': {
        const cadre = "Bonjour. Je suis l'agent d'accueil de MAAT. Je pose une question à la fois ; vous pouvez répondre comme vous le voulez, "
          + 'ne pas répondre, faire une pause ou arrêter à tout moment.'
        const motifs = plan.motifs?.length ? ` Vous avez indiqué : ${plan.motifs.join(', ')}.` : ''
        const deja = plan.citation ? ` Vous avez aussi écrit : ${citer(plan.citation)}` : ''
        return `${cadre}${motifs}${deja} ${question(plan.objectif!, plan.variante)}`
      }
      case 'question_ouverte':
        return avant + question(plan.objectif!, plan.variante)
      case 'relance':
        return avant + 'Pouvez-vous en dire un peu plus, si vous le souhaitez ?'
      case 'reformulation':
        return `${avant}Vous avez dit : ${citer(plan.citation!)} Est-ce bien ce que vous vouliez dire ?`
      case 'question_clarification':
        return 'Comment le diriez-vous avec vos mots ?'
      case 'prise_en_compte_refus':
        return PREAMBULES.refus
      case 'pause':
        return "Prenez le temps qu'il vous faut. Écrivez quand vous souhaitez reprendre."
      case 'synthese': {
        const liste = plan.abordees?.length ? plan.abordees.join(' ; ') : 'rien encore'
        return `Jusqu'ici, nous avons abordé : ${liste}. Voulez-vous continuer ?`
      }
      case 'temps_silence':
        return ''
      case 'cloture':
        return avant + "Je vous propose maintenant de relire ce que j'ai compris de votre venue. Vous pourrez corriger ou supprimer chaque rubrique, "
          + 'puis garder ce résumé ou ne rien garder.'
      case 'orientation_professionnel':
        return 'Un professionnel peut vous répondre à ce sujet ; MAAT ne le peut pas. Les possibilités sont décrites dans « Découvrir MAAT ».'
      case 'vigilance':
        return "Je suspends l'entretien. Ce que vous venez d'écrire demande qu'une personne puisse vous répondre, et je ne le peux pas. "
          + 'Si vous êtes en danger, ou si quelqu\'un l\'est, des personnes peuvent vous répondre tout de suite : les numéros d\'aide sont affichés ci-dessous.'
    }
  }
}

/** Minuscules, sans accents, apostrophes et tirets en espaces : comparaison tolérante. */
export function normaliser(t: string): string {
  return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’'`´-]/g, ' ').replace(/\s+/g, ' ').trim()
}

/** Retire les passages entre guillemets « … » (paroles de la personne, citées). */
function horsCitations(t: string): string {
  return t.replace(/«[^»]*»/g, ' ')
}

function contientMot(texteNorm: string, racine: string, debutSeulement: boolean): boolean {
  const r = normaliser(racine).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9])${r}${debutSeulement ? '' : '($|[^a-z0-9])'}`).test(texteNorm)
}

export interface ResultatControle { ok: boolean; problemes: string[] }

/**
 * Contrôle d'un énoncé de l'agent (ACC-01, ACC-02). Les paroles citées entre « » sont exclues du contrôle : ce sont
 * les mots de la personne, que l'agent a le droit de reprendre.
 */
export function controlerEnonce(enonce: string, parolesPersonne: string[]): ResultatControle {
  const problemes: string[] = []
  const propre = horsCitations(enonce)
  const nbQuestions = (propre.match(/\?/g) ?? []).length
  if (nbQuestions > 1) problemes.push(`plus d'une question (${nbQuestions})`)
  const norm = normaliser(propre)
  for (const t of TERMES_DIAGNOSTIQUES) if (contientMot(norm, t, false)) problemes.push(`terme diagnostique : ${t}`)
  const ditParLaPersonne = normaliser(parolesPersonne.join(' '))
  for (const e of EMOTIONS) {
    if (contientMot(norm, e, true) && !contientMot(ditParLaPersonne, e, true)) problemes.push(`émotion non nommée par la personne : ${e}`)
  }
  if (/\bje (ressens|comprends ce que vous ressentez|suis (touch|desol))/.test(norm)) problemes.push('empathie simulée')
  return { ok: problemes.length === 0, problemes }
}
