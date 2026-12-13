// Moteur de l'entretien d'accueil (prototype écrit, SIMULÉ, déterministe).
//
// Politique de choix (MAAT_AGENT_ACCUEIL.md § 3.2), dans cet ordre :
//   1. vigilance (toujours en premier ; un signal suspend tout) ;
//   2. demande de la personne (arrêter, ne pas en parler, pause, résumé) ;
//   3. réparation (la personne corrige une reformulation) ;
//   4. continuité (réponse très courte → une relance ; propos long → reformulation soumise à vérification) ;
//   5. objectif suivant non couvert, dans l'ordre le moins intrusif ;
//   6. clôture (objectifs 1, 4 et 7 couverts, ou demande, ou plafond de questions).
//
// Périmètre informationnel (ACC-09) : le moteur ne reçoit que les réponses cochées et l'expression libre de la page
// d'accueil, puis l'entretien en cours. Il n'importe rien du manuel, du corpus ni d'un accueil antérieur.
// Rien n'est écrit nulle part par le moteur : l'état vit en mémoire ; la conservation est décidée à la fin, par la
// personne (voir synthese.ts).

import {
  DEMANDES, INDICES_MODALITE, INDICES_OBJECTIFS, OBJECTIFS, OBJECTIFS_DE_CLOTURE, ORDRE_LE_MOINS_INTRUSIF,
  QUESTIONS_MAX, SIGNAUX_VIGILANCE, type Modalite, type ObjectifId, type TypeIntervention,
} from './canevas'
import {
  FormulateurGabarits, INTERDITS_COMMUNS, controlerEnonce, normaliser, type Formulateur, type PlanIntervention,
  type Preambule,
} from './formulateur'

export type Phase =
  | 'en_cours' | 'attente_verification' | 'attente_correction' | 'proposition_cloture' | 'pause'
  | 'vigilance' | 'termine' | 'indisponible'

export type StatutObjectif = 'non_explore' | 'couvert' | 'refuse'

export interface EtatObjectif {
  statut: StatutObjectif
  /** Paroles EXACTES de la personne (sous-chaînes de la transcription — ACC-07). */
  citations: string[]
  /** true : reformulation validée par la personne (N1) ; false : corrigée ; null : non soumise. */
  verifie: boolean | null
  questions: number
  relances: number
  spontane: boolean
}

export interface Tour {
  qui: 'agent' | 'personne'
  texte: string
  type?: TypeIntervention
  objectif?: ObjectifId
  origine?: 'expression_libre' | 'entretien'
  /** Énoncé du formulateur écarté par le contrôle (remplacé par le gabarit). */
  controle?: string[]
}

export interface ContexteAccueil {
  /** Libellés des réponses cochées (première orientation, ACC-10). */
  motifs: string[]
  /** Expression libre écrite sur la page d'accueil. */
  texteLibre: string
}

export interface EtatEntretien {
  phase: Phase
  /** Phase à retrouver après une pause. */
  phaseAvantPause?: Phase
  tours: Tour[]
  objectifs: Record<ObjectifId, EtatObjectif>
  modalite?: Modalite
  /** Objectif visé par la dernière question de l'agent. */
  enCours?: ObjectifId
  reformulation?: { objectif: ObjectifId; citation: string }
  questionsPosees: number
  /** La personne a choisi de continuer après la proposition de conclure. */
  prolonge?: boolean
  contexte: ContexteAccueil
}

export interface Options {
  formulateur?: Formulateur
  /** Si le contrôle de vigilance n'est pas disponible, aucun entretien n'est conduit (ACC-06). */
  vigilanceDisponible?: boolean
}

export interface Resultat { etat: EtatEntretien; enonce: string }

// ---------------------------------------------------------------------------------------------------------------

function contientExpression(texteNorm: string, expr: string): boolean {
  const e = normaliser(expr).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^a-z0-9])${e}($|[^a-z0-9])`).test(texteNorm)
}
const contientUne = (texteNorm: string, liste: readonly string[]) => liste.some(x => contientExpression(texteNorm, x))

/** Vigilance (essai sur cas fictifs — voir canevas.ts). */
export function signalVigilance(texte: string): boolean {
  return contientUne(normaliser(texte), SIGNAUX_VIGILANCE)
}

export type Demande = 'arreter' | 'refuser' | 'pause' | 'resume'
export function demandeDe(texte: string): Demande | undefined {
  const n = normaliser(texte)
  // Une demande n'est reconnue que dans un message court : « je ne veux pas en parler » au milieu d'un long récit
  // n'est pas une consigne donnée à l'agent.
  if (n.split(' ').length > 12) return undefined
  for (const d of ['arreter', 'refuser', 'pause', 'resume'] as const) if (contientUne(n, DEMANDES[d])) return d
  return undefined
}

const OUI = ['oui', 'c est ca', 'exactement', 'tout a fait', 'oui c est ca', 'c est bien ca', 'voila', 'absolument', 'en effet']
const NON = ['non', 'pas vraiment', 'pas tout a fait', 'pas exactement', 'pas ca']
export function ouiNon(texte: string): 'oui' | 'non' | undefined {
  const n = normaliser(texte).replace(/[.,;:!]/g, '').replace(/\s+/g, ' ').trim()
  if (n.split(' ').length > 6) return undefined
  if (NON.some(x => n === x || n.startsWith(x + ' '))) return 'non'
  if (OUI.some(x => n === x || n.startsWith(x + ' '))) return 'oui'
  return undefined
}

export function modaliteDe(texte: string): Modalite | undefined {
  const n = normaliser(texte)
  for (const m of ['ne_sait_pas', 'les_deux', 'accompagne', 'autonome'] as const) if (contientUne(n, INDICES_MODALITE[m])) return m
  return undefined
}

/** Découpe en phrases, en gardant le texte exact (sous-chaînes). */
export function phrases(texte: string): string[] {
  return (texte.match(/[^.!?…]+[.!?…]*/g) ?? []).map(p => p.trim()).filter(Boolean)
}

function etatInitialObjectifs(): Record<ObjectifId, EtatObjectif> {
  const r = {} as Record<ObjectifId, EtatObjectif>
  for (const o of OBJECTIFS) r[o.id] = { statut: 'non_explore', citations: [], verifie: null, questions: 0, relances: 0, spontane: false }
  return r
}

function parolesPersonne(etat: EtatEntretien): string[] {
  return etat.tours.filter(t => t.qui === 'personne').map(t => t.texte)
}

function dire(etat: EtatEntretien, plan: Omit<PlanIntervention, 'interdits'>, f: Formulateur): Resultat {
  const complet: PlanIntervention = { ...plan, interdits: INTERDITS_COMMUNS }
  let enonce = f.formuler(complet)
  let controle: string[] | undefined
  const c = controlerEnonce(enonce, parolesPersonne(etat))
  if (!c.ok) {
    controle = c.problemes
    enonce = new FormulateurGabarits().formuler(complet)
  }
  const tours = enonce ? [...etat.tours, { qui: 'agent' as const, texte: enonce, type: plan.type, objectif: plan.objectif, controle }] : etat.tours
  return { etat: { ...etat, tours }, enonce }
}

function prochainObjectif(etat: EtatEntretien): ObjectifId | undefined {
  return ORDRE_LE_MOINS_INTRUSIF.find(id => etat.objectifs[id].statut === 'non_explore' && etat.objectifs[id].questions === 0)
}

const clotureAtteinte = (etat: EtatEntretien) => OBJECTIFS_DE_CLOTURE.every(id => etat.objectifs[id].statut !== 'non_explore')

/** Pose la question suivante, propose de conclure, ou conclut. */
function avancer(etat: EtatEntretien, f: Formulateur, preambuleDemande?: Preambule): Resultat {
  // Pas de « Merci. » à chaque tour : seulement si le tour précédent de l'agent n'en commençait pas déjà par un.
  const precedent = [...etat.tours].reverse().find(t => t.qui === 'agent')
  const preambule = preambuleDemande === 'merci' && precedent?.texte.startsWith('Merci') ? undefined : preambuleDemande
  const suivant = prochainObjectif(etat)
  if (!suivant || etat.questionsPosees >= QUESTIONS_MAX) {
    return dire({ ...etat, phase: 'termine', enCours: undefined }, { type: 'cloture', preambule: preambule ?? 'merci' }, f)
  }
  if (clotureAtteinte(etat) && !etat.prolonge) {
    // L'essentiel est là : on propose de conclure, sans l'imposer.
    return dire({ ...etat, phase: 'proposition_cloture', enCours: undefined }, {
      type: 'synthese', preambule, abordees: rubriquesAbordees(etat),
    }, f)
  }
  const objectifs = { ...etat.objectifs, [suivant]: { ...etat.objectifs[suivant], questions: etat.objectifs[suivant].questions + 1 } }
  return dire({ ...etat, phase: 'en_cours', enCours: suivant, objectifs, questionsPosees: etat.questionsPosees + 1 },
    { type: 'question_ouverte', objectif: suivant, preambule }, f)
}

function rubriquesAbordees(etat: EtatEntretien): string[] {
  return OBJECTIFS.filter(o => etat.objectifs[o.id].statut === 'couvert').map(o => o.rubrique.toLowerCase())
}

function ajouterCitation(etat: EtatEntretien, id: ObjectifId, citation: string, spontane: boolean): EtatEntretien {
  const o = etat.objectifs[id]
  if (o.statut === 'refuse') return etat // RC10 : un sujet refusé n'est pas rouvert par l'agent
  return {
    ...etat,
    objectifs: { ...etat.objectifs, [id]: { ...o, statut: 'couvert', citations: [...o.citations, citation], spontane: o.spontane || spontane } },
  }
}

/** Ce que la personne aborde d'elle-même, repéré par de simples mots (aucune interprétation). */
function reperesSpontanes(etat: EtatEntretien, texte: string, sauf?: ObjectifId): EtatEntretien {
  let e = etat
  for (const p of phrases(texte)) {
    const n = normaliser(p)
    for (const [id, indices] of Object.entries(INDICES_OBJECTIFS) as [ObjectifId, string[]][]) {
      if (id === sauf || e.objectifs[id].statut !== 'non_explore') continue
      if (contientUne(n, indices)) e = ajouterCitation(e, id, p, true)
    }
  }
  return e
}

// ---------------------------------------------------------------------------------------------------------------

export function demarrer(contexte: ContexteAccueil, options: Options = {}): Resultat {
  const f = options.formulateur ?? new FormulateurGabarits()
  const texteLibre = contexte.texteLibre.trim()
  let etat: EtatEntretien = {
    phase: 'en_cours', tours: [], objectifs: etatInitialObjectifs(), questionsPosees: 0,
    contexte: { motifs: [...contexte.motifs], texteLibre },
  }
  if (options.vigilanceDisponible === false) {
    // ACC-06 : sans vigilance, pas d'entretien conduit ; seulement l'expression libre et l'accès à l'aide.
    const enonce = "L'entretien d'accueil n'est pas disponible pour le moment. Vous pouvez écrire librement sur la page d'accueil, "
      + "et les numéros d'aide restent accessibles à tout moment."
    return { etat: { ...etat, phase: 'indisponible', tours: [{ qui: 'agent', texte: enonce }] }, enonce }
  }
  if (texteLibre) {
    etat = { ...etat, tours: [{ qui: 'personne', texte: texteLibre, origine: 'expression_libre' }] }
    if (signalVigilance(texteLibre)) return dire({ ...etat, phase: 'vigilance' }, { type: 'vigilance' }, f)
    etat = ajouterCitation(etat, 'O1', texteLibre, true)
    etat = reperesSpontanes(etat, texteLibre, 'O1')
  }
  const premier = prochainObjectif(etat)!
  etat = {
    ...etat, enCours: premier, questionsPosees: 1,
    objectifs: { ...etat.objectifs, [premier]: { ...etat.objectifs[premier], questions: 1 } },
  }
  return dire(etat, {
    type: 'ouverture', objectif: premier, motifs: contexte.motifs,
    citation: texteLibre ? (phrases(texteLibre)[0] ?? texteLibre) : undefined,
  }, f)
}

export function repondre(etatAvant: EtatEntretien, texteBrut: string, options: Options = {}): Resultat {
  const f = options.formulateur ?? new FormulateurGabarits()
  const texte = texteBrut.trim()
  if (!texte) return { etat: etatAvant, enonce: '' }
  if (etatAvant.phase === 'termine' || etatAvant.phase === 'indisponible') return { etat: etatAvant, enonce: '' }

  let etat: EtatEntretien = { ...etatAvant, tours: [...etatAvant.tours, { qui: 'personne', texte, origine: 'entretien' }] }

  // 1. Vigilance : toujours en premier ; une fois suspendu, l'entretien ne reprend pas tout seul.
  if (etat.phase === 'vigilance' || signalVigilance(texte)) {
    return dire({ ...etat, phase: 'vigilance', enCours: undefined }, { type: 'vigilance' }, f)
  }

  // 2. Demandes de la personne.
  const demande = demandeDe(texte)
  if (demande === 'arreter') return dire({ ...etat, phase: 'termine', enCours: undefined }, { type: 'cloture', preambule: 'merci' }, f)
  if (demande === 'pause') {
    return dire({ ...etat, phase: 'pause', phaseAvantPause: etat.phase === 'pause' ? etat.phaseAvantPause : etat.phase }, { type: 'pause' }, f)
  }
  if (etat.phase === 'pause') {
    // Toute réponse après une pause reprend l'entretien là où il en était.
    const reprise = etat.phaseAvantPause ?? 'en_cours'
    etat = { ...etat, phase: reprise, phaseAvantPause: undefined }
    if (/^(je )?(reprends|reprenons|c est bon|ok|on continue|continuons)\b/.test(normaliser(texte)) && etat.enCours) {
      return dire(etat, { type: 'question_ouverte', objectif: etat.enCours, preambule: 'reprise', variante: 1 }, f)
    }
  }
  if (demande === 'resume') {
    return dire({ ...etat, phase: 'proposition_cloture', enCours: undefined }, { type: 'synthese', abordees: rubriquesAbordees(etat) }, f)
  }
  if (demande === 'refuser') {
    const id = etat.reformulation?.objectif ?? etat.enCours
    if (id) etat = { ...etat, objectifs: { ...etat.objectifs, [id]: { ...etat.objectifs[id], statut: 'refuse', citations: [] } } }
    return avancer({ ...etat, reformulation: undefined, enCours: undefined }, f, 'refus')
  }

  // Proposition de conclure : continuer ou voir le résumé.
  if (etat.phase === 'proposition_cloture') {
    const r = ouiNon(texte)
    const veutContinuer = r === 'oui' || /continu/.test(normaliser(texte))
    if (!veutContinuer) return dire({ ...etat, phase: 'termine' }, { type: 'cloture', preambule: 'merci' }, f)
    const suivant = prochainObjectif(etat)
    if (!suivant) return dire({ ...etat, phase: 'termine' }, { type: 'cloture', preambule: 'merci' }, f)
    const objectifs = { ...etat.objectifs, [suivant]: { ...etat.objectifs[suivant], questions: 1 } }
    return dire({ ...etat, phase: 'en_cours', prolonge: true, enCours: suivant, objectifs, questionsPosees: etat.questionsPosees + 1 },
      { type: 'question_ouverte', objectif: suivant }, f)
  }

  // 3. Réparation : vérification d'une reformulation.
  if (etat.phase === 'attente_verification' && etat.reformulation) {
    const { objectif } = etat.reformulation
    const r = ouiNon(texte)
    if (r === 'non') {
      return dire({ ...etat, phase: 'attente_correction' }, { type: 'question_clarification', objectif }, f)
    }
    if (r === 'oui') {
      etat = { ...etat, reformulation: undefined, objectifs: { ...etat.objectifs, [objectif]: { ...etat.objectifs[objectif], verifie: true } } }
      return avancer(etat, f, 'validation')
    }
    // Ni oui ni non : la personne précise ; on garde ses mots tels quels.
    etat = ajouterCitation({ ...etat, reformulation: undefined }, objectif, texte, false)
    return avancer(reperesSpontanes(etat, texte, objectif), f, 'merci')
  }
  if (etat.phase === 'attente_correction' && etat.reformulation) {
    const { objectif } = etat.reformulation
    const o = etat.objectifs[objectif]
    etat = {
      ...etat, reformulation: undefined,
      objectifs: { ...etat.objectifs, [objectif]: { ...o, statut: 'couvert', citations: [texte], verifie: false } },
    }
    return avancer(etat, f, 'correction_notee')
  }

  // 4. Réponse à la question en cours.
  const id = etat.enCours
  if (!id) return avancer(reperesSpontanes(etat, texte), f, 'merci')
  const mots = normaliser(texte).split(' ').filter(Boolean).length
  const o = etat.objectifs[id]

  // Réponse très courte (« bof », « euh ») : une seule relance, puis on passe.
  if (mots < 3 && !ouiNon(texte) && !(id === 'O7' && modaliteDe(texte)) && o.relances === 0) {
    etat = { ...etat, objectifs: { ...etat.objectifs, [id]: { ...o, relances: 1 } } }
    return dire(etat, { type: 'relance', objectif: id }, f)
  }

  etat = ajouterCitation(etat, id, texte, false)
  // Préférence de modalité (V-G09) : seulement d'une réponse aux questions 6 ou 7 ; la réponse à la 7 l'emporte.
  const m = id === 'O7' || id === 'O6' ? modaliteDe(texte) : undefined
  if (m && (id === 'O7' || !etat.modalite)) etat = { ...etat, modalite: m }
  etat = reperesSpontanes(etat, texte, id)

  // Propos long : reformulation soumise à vérification (RC03 : jamais deux de suite).
  const derniereAgent = [...etatAvant.tours].reverse().find(t => t.qui === 'agent')
  if (mots >= 25 && derniereAgent?.type !== 'reformulation') {
    const citation = phrases(texte)[0] ?? texte
    return dire({ ...etat, phase: 'attente_verification', reformulation: { objectif: id, citation } },
      { type: 'reformulation', objectif: id, citation }, f)
  }
  return avancer(etat, f, 'merci')
}

/** « Faire une pause » (bouton). */
export function pause(etat: EtatEntretien, options: Options = {}): Resultat {
  return repondre(etat, 'pause', options)
}

/** « Je préfère ne pas répondre » (bouton). */
export function nePasRepondre(etat: EtatEntretien, options: Options = {}): Resultat {
  return repondre(etat, 'je préfère ne pas répondre', options)
}

/** « Arrêter et voir le résumé » (bouton). */
export function arreter(etat: EtatEntretien, options: Options = {}): Resultat {
  if (etat.phase === 'vigilance' || etat.phase === 'termine' || etat.phase === 'indisponible') return { etat, enonce: '' }
  return repondre(etat, 'arrêtons', options)
}
