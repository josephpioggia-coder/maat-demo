// Critères d'exclusion des avis — PROPOSÉS, à valider par Joseph avant toute relecture réelle.
// Principe : seul un fait vérifiable écarte un avis du calcul. Un comportement de notation se signale, et un humain
// décide de la réinvitation. Un désaccord n'est jamais un motif.
import type { Avis, Critere, EffetDecision, InstrumentRelu } from './modele'
import { ivcElement } from './accord'

export const VERSION_REGLES = '0.1-proposée'

export interface Regle { code: string; effet: EffetDecision; libelle: string; justification: string; origine: string }

export const REGLES: Regle[] = [
  { code: 'E1', effet: 'ecarte_du_calcul', libelle: 'Accord d’utilisation absent ou retiré',
    justification: 'Sans accord, ni les notes ni les commentaires ne peuvent être utilisés.', origine: 'Proposition MAAT (droits et protection des données)' },
  { code: 'E2', effet: 'ecarte_du_calcul', libelle: 'Participation à la rédaction de l’instrument, ou intérêt financier direct',
    justification: 'On ne peut pas être juge indépendant de son propre travail. Connaître l’auteur n’est pas un motif : ce lien est déclaré et publié.', origine: 'Proposition MAAT ; l’article évoque le manque d’objectivité (p. 82)' },
  { code: 'E3', effet: 'ecarte_du_calcul', libelle: 'Profil hors du panel défini avant l’ouverture',
    justification: 'Les relecteurs sont choisis pour une expertise avérée, scientifique, professionnelle ou vécue.', origine: 'Désormeaux-Moreau et al. (2020), p. 80' },
  { code: 'R1', effet: 'non_reinvite', libelle: 'Notes uniformes, sans explication utile',
    justification: 'Des 4 partout n’aident pas à corriger l’instrument. Ils peuvent aussi être sincères : l’avis reste compté dans son tour.', origine: 'Désormeaux-Moreau et al. (2020), p. 83 ; Polit et al. (2007)' },
  { code: 'R2', effet: 'non_reinvite', libelle: 'Incohérence constatée entre les notes et les commentaires',
    justification: 'À établir par des exemples précis, cités dans le motif. L’avis reste compté dans son tour.', origine: 'Désormeaux-Moreau et al. (2020), p. 83' },
]

/** Ce que MAAT s'interdit, y compris quand la source le permet. */
export const JAMAIS: string[] = [
  'Être défavorable, sévère ou minoritaire. L’article permet de ne pas réinviter ceux dont les commentaires s’écartent de la plupart des autres ; MAAT propose de ne pas suivre ce point, car un avis isolé peut être le seul à voir un risque.',
  'Faire baisser un indice sous le seuil.',
  'Avoir signalé un risque. Une alerte est examinée même si l’avis est écarté du calcul.',
]

export interface Signal { code: string; texte: string }

/** Repères calculés. Aucun n'entraîne une décision : il faut un motif écrit. */
export function signaux(a: Avis, inst: InstrumentRelu, criteres: Critere[], tous: Avis[]): Signal[] {
  const s: Signal[] = []
  const notes = Object.values(a.notes).flatMap((n) => Object.values(n))
  if (!a.accordUtilisation) s.push({ code: 'E1', texte: 'Accord d’utilisation non donné' })
  if (a.participationRedaction) s.push({ code: 'E2', texte: 'Déclare avoir participé à la rédaction' })
  if (a.interetFinancier) s.push({ code: 'E2', texte: 'Déclare un intérêt financier direct' })
  if (notes.length && new Set(notes.map((n) => n.valeur)).size === 1) {
    const commente = notes.some((n) => n.commentaire.trim()) || Object.values(a.exhaustivite).some((x) => x.ajouter.trim() || x.retirer.trim())
    s.push({ code: 'R1', texte: `Note ${notes[0].valeur} partout, ${commente ? 'avec' : 'sans'} commentaire` })
  }
  const attendues = inst.elements.length * criteres.length
  if (notes.length < attendues) s.push({ code: 'info', texte: `${attendues - notes.length} note(s) absente(s) : compté seulement là où il a noté` })
  const isoles = inst.elements.flatMap((e) => criteres.filter((c) => {
    const v = a.notes[e.id]?.[c.id]?.valeur
    if (v === undefined) return false
    const autres = ivcElement(tous.filter((x) => x.id !== a.id).flatMap((x) => x.notes[e.id]?.[c.id]?.valeur ?? []))
    return autres !== null && ((v <= 2 && autres === 1) || (v >= 3 && autres === 0))
  }))
  if (isoles.length) s.push({ code: 'info', texte: `${isoles.length} note(s) où il est seul de son avis : à lire en priorité` })
  return s
}
