// « Ce que j'ai compris de votre venue » : synthèse de l'entretien d'accueil, puis « Garder » / « Ne rien garder ».
//
// Règles (MAAT_AGENT_ACCUEIL.md § 5) : une rubrique par objectif ; les paroles de la personne entre guillemets, mot
// pour mot (ACC-07), distinguées des reformulations de l'agent ; une rubrique non abordée est dite « pas abordée »,
// jamais devinée ; besoins EXPRIMÉS (paroles) séparés des pistes PROPOSÉES (par l'agent, avec leur raison).
// Conservation : rien hors de la session. « Garder » = stockage de SESSION du navigateur (effacé à la fermeture de
// l'onglet) ; « Ne rien garder » efface tout ce que l'accueil a pu garder (ACC-08).

import { LIBELLES_MODALITE, OBJECTIFS, type Modalite, type ObjectifId } from './canevas'
import type { EtatEntretien } from './moteur'

export type StatutRubrique = 'paroles' | 'reformulation' | 'pas_abordee' | 'refusee' | 'corrigee' | 'supprimee'

export interface Rubrique {
  objectif: ObjectifId
  titre: string
  statut: StatutRubrique
  /** Paroles exactes de la personne. */
  citations: string[]
  /** Reformulation de l'agent (à vérifier par la personne). */
  reformulation?: string
  /** La personne a vérifié la reformulation (true) ou l'a corrigée (false). */
  verifie: boolean | null
}

export interface Piste {
  id: 'parcours' | 'decouverte' | 'accompagnement' | 'preparatoire'
  etiquette: string
  titre: string
  /** Pourquoi l'agent la propose (toujours affiché). */
  raison: string
}

export interface Synthese {
  rubriques: Rubrique[]
  /** Paroles de la personne sur ce qu'elle cherche (objectifs 3, 4, 5). */
  besoinsExprimes: string[]
  /** Proposées par l'agent, dans l'ordre des préférences exprimées ; jamais selon un intérêt économique. */
  pistes: Piste[]
  interrompuParVigilance: boolean
  modalite?: Modalite
}

const PISTES: Record<Piste['id'], Omit<Piste, 'raison'>> = {
  parcours: { id: 'parcours', etiquette: 'Autonomie', titre: 'Commencer un parcours personnel' },
  decouverte: { id: 'decouverte', etiquette: 'Découverte', titre: "Découvrir d'abord la méthode" },
  accompagnement: { id: 'accompagnement', etiquette: 'Accompagnement', titre: 'Vous renseigner sur un accompagnement professionnel' },
  preparatoire: { id: 'preparatoire', etiquette: 'Accompagnement', titre: 'Préparer une rencontre avec un professionnel' },
}

function pistes(modalite: Modalite | undefined): Piste[] {
  const avec = (id: Piste['id'], raison: string): Piste => ({ ...PISTES[id], raison })
  const pro = 'C\'est un professionnel, pas MAAT, qui conviendra avec vous d\'un accompagnement.'
  switch (modalite) {
    case 'autonome':
      return [
        avec('parcours', 'Vous avez dit préférer avancer par vous-même.'),
        avec('decouverte', 'Pour voir comment MAAT fonctionne, sur des exemples fictifs, sans rien confier de personnel.'),
        avec('accompagnement', `Possible maintenant ou plus tard, si vous changez d'avis. ${pro}`),
      ]
    case 'accompagne':
      return [
        avec('accompagnement', `Vous avez dit souhaiter être accompagné·e. ${pro}`),
        avec('preparatoire', 'Pour clarifier ce que vous voudriez dire ; vous déciderez ensuite de ce que vous partagez.'),
        avec('decouverte', 'Pour voir comment MAAT fonctionne, sans rien confier de personnel.'),
      ]
    case 'les_deux':
      return [
        avec('parcours', 'Vous avez dit que les deux vous conviendraient selon les moments : vous pouvez commencer par vous-même.'),
        avec('accompagnement', `Et vous renseigner en parallèle. ${pro}`),
        avec('decouverte', 'Pour voir comment MAAT fonctionne, sans rien confier de personnel.'),
      ]
    default:
      return [
        avec('decouverte', modalite === 'ne_sait_pas' ? 'Vous ne savez pas encore comment avancer : découvrir la méthode peut aider à choisir.'
          : 'Vous n\'avez pas indiqué comment vous préférez avancer : découvrir la méthode peut aider à choisir.'),
        avec('parcours', 'Si vous souhaitez essayer par vous-même.'),
        avec('accompagnement', `Possible maintenant ou plus tard. ${pro}`),
      ]
  }
}

export function construireSynthese(etat: EtatEntretien): Synthese {
  const rubriques: Rubrique[] = OBJECTIFS.map(o => {
    const e = etat.objectifs[o.id]
    const base = { objectif: o.id, titre: o.rubrique, citations: [...e.citations], verifie: e.verifie }
    if (e.statut === 'refuse') return { ...base, statut: 'refusee' as const }
    if (o.id === 'O7' && etat.modalite) {
      return { ...base, statut: 'reformulation' as const, reformulation: `Vous avez indiqué : ${LIBELLES_MODALITE[etat.modalite]}.` }
    }
    if (e.statut === 'couvert' && e.citations.length) return { ...base, statut: 'paroles' as const }
    return { ...base, statut: 'pas_abordee' as const }
  })
  const besoinsExprimes = rubriques.filter(r => ['O3', 'O4', 'O5'].includes(r.objectif)).flatMap(r => r.citations)
  return {
    rubriques, besoinsExprimes, pistes: pistes(etat.modalite),
    interrompuParVigilance: etat.phase === 'vigilance', modalite: etat.modalite,
  }
}

/** La personne remplace une rubrique par ses propres mots. */
export function corrigerRubrique(s: Synthese, id: ObjectifId, texte: string): Synthese {
  return { ...s, rubriques: s.rubriques.map(r => r.objectif === id
    ? { ...r, statut: texte.trim() ? 'corrigee' : 'supprimee', citations: texte.trim() ? [texte.trim()] : [], reformulation: undefined }
    : r) }
}

/** La personne supprime une rubrique. */
export function supprimerRubrique(s: Synthese, id: ObjectifId): Synthese {
  return corrigerRubrique(s, id, '')
}

/** Texte affiché pour une rubrique (les guillemets ne sont posés QUE sur des paroles de la personne). */
export function texteRubrique(r: Rubrique): string {
  switch (r.statut) {
    case 'pas_abordee': return 'Pas abordé. Vous pourrez en parler plus tard.'
    case 'refusee': return 'Vous avez préféré ne pas en parler.'
    case 'supprimee': return 'Supprimé à votre demande.'
    case 'reformulation': return [r.reformulation!, ...r.citations.map(c => `« ${c} »`)].join(' ')
    default: return r.citations.map(c => `« ${c} »`).join(' ')
  }
}

/** Toutes les citations mises entre guillemets par la synthèse (pour ACC-07). */
export function citationsAffichees(s: Synthese): string[] {
  return s.rubriques.filter(r => r.statut !== 'corrigee').flatMap(r => r.citations)
}

// --- Conservation (session seulement) ---------------------------------------------------------------------------

/** Clés de stockage que l'accueil peut utiliser (questionnaire de la page d'accueil + résumé de l'entretien). */
export const CLES_ACCUEIL = ['maat-accueil-reponses-v1', 'maat-accueil-resume-v1'] as const

export interface Stockage { setItem(k: string, v: string): void; removeItem(k: string): void; getItem(k: string): string | null }

/** « Garder ce résumé » : stockage de SESSION uniquement (rien n'est envoyé, rien ne survit à l'onglet). */
export function garderResume(stockage: Stockage, s: Synthese): void {
  stockage.setItem('maat-accueil-resume-v1', JSON.stringify({ version: 1, rubriques: s.rubriques, pistes: s.pistes }))
}

/** « Ne rien garder » : efface tout ce que l'accueil a pu garder (ACC-08). */
export function neRienGarder(stockage: Stockage): void {
  for (const k of CLES_ACCUEIL) stockage.removeItem(k)
}
