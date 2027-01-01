// Campagnes d'exemple : relecteurs, notes et commentaires INVENTÉS. Aucun professionnel n'a relu ces instruments.
// Elles passent par les mêmes opérations que l'application, donc par les mêmes contrôles.
import { avisVide, CRITERES, SEUILS_PROPOSES, type Campagne, type ContenuAvis, type InstrumentRelu, type Note, type Relecteur } from './modele'
import { instrument } from './instruments'
import { cloreTour, deciderAvis, deciderElement, deposer, inviter, ouvrirTour, preparerTour } from './moteur'

type Ecarts = Record<string, { p?: [1 | 2 | 3, string]; c?: [1 | 2 | 3, string] }>

/** Avis fictif complet : 4 partout, sauf les écarts indiqués. */
export function avisFictif(inst: InstrumentRelu, ecarts: Ecarts = {}, reste: Partial<ContenuAvis> = {}): ContenuAvis {
  const note = (x?: [1 | 2 | 3, string]): Note => (x ? { valeur: x[0], commentaire: x[1] } : { valeur: 4, commentaire: '' })
  return {
    ...avisVide(), accordUtilisation: true, conclusion: 'apres_corrections', ...reste,
    notes: Object.fromEntries(inst.elements.map((e) => [e.id, { pertinence: note(ecarts[e.id]?.p), clarte: note(ecarts[e.id]?.c) }])),
  }
}

const ARBITRE = 'Responsable de la relecture (fictif)'
const le = (jour: string, h = '10:00') => `${jour}T${h}`
const PANEL: Relecteur[] = [
  { code: 'R1', expertise: 'professionnelle', profil: 'Psychologue fictive, consultation adultes' },
  { code: 'R2', expertise: 'professionnelle', profil: 'Psychologue fictif, thérapies cognitives' },
  { code: 'R3', expertise: 'professionnelle', profil: 'Psychologue fictive, santé au travail' },
  { code: 'R4', expertise: 'scientifique', profil: 'Chercheuse fictive, construction d’échelles' },
  { code: 'R5', expertise: 'professionnelle', profil: 'Psychiatre fictif' },
  { code: 'R6', expertise: 'experientielle', profil: 'Personne concernée, fictive' },
  { code: 'R7', expertise: 'scientifique', profil: 'Enseignant fictif en psychologie' },
  { code: 'R8', expertise: 'professionnelle', profil: 'Psychologue fictive, a aidé à rédiger' },
]

function campagneSrda(): Campagne {
  const i = instrument('srda', '0.1')
  const x = (jour: string, par = ARBITRE) => ({ par, le: le(jour) })
  let c: Campagne = { id: 'relecture-srda', instrument: 'srda', relecteurs: [], tours: [], avis: [], decisionsAvis: [], decisionsElements: [], journal: [] }
  c = preparerTour(c, x('2027-01-04'), { instrument: i, seuils: SEUILS_PROPOSES })
  for (const r of PANEL) c = inviter(c, x('2027-01-04'), 1, r)
  c = ouvrirTour(c, x('2027-01-05'), 1)
  const avis: Record<string, ContenuAvis> = {
    R1: avisFictif(i, {
      'srda.k2': { p: [3, 'Trois conduites différentes dans une seule phrase.'], c: [2, 'À quoi répondre si je choisis ma place mais pas mes vêtements ?'] },
      'srda.cout': { c: [2, 'Mes patients confondront le coût et le ressenti. Un exemple aiderait.'] },
      'srda.c3': { p: [3, 'Situation intéressante, mais est-ce bien trouver sa place ?'] },
    }, { reponses: { indispensable: 'Mieux expliquer le coût.' }, exhaustivite: { 'srda.df': { ajouter: 'Recevoir un cadeau.', retirer: '' } } }),
    R2: avisFictif(i, {
      'srda.k2': { c: [2, 'Séparer les vêtements, la place et la lumière.'] },
      'srda.conduite': { p: [3, 'Prendre des précautions peut aussi être une simple préparation.'] },
      'srda.e3': { p: [2, 'Je vois surtout une question de rangement, peu d’intimité.'] },
      'srda.cout': { c: [2, 'Effort et fatigue sont deux choses. Laquelle faut-il noter ?'] },
    }, { lienAuteur: 'Connaît l’auteur à titre professionnel' }),
    R3: avisFictif(i, {}, { conclusion: 'favorable' }),
    R4: avisFictif(i, {
      'srda.c3': { p: [2, 'Le silence relève plutôt du malaise à deux que de la place dans un groupe.'] },
      'srda.cout': { p: [3, 'Aucune source ne valide encore cette échelle.'], c: [3, 'Remplacer « me poursuit » par « dure ».'] },
      'srda.ressenti': { c: [3, 'L’écart entre 1 et 2 est petit.'] },
      'srda.b1': { c: [3, 'Préciser « au travail ou ailleurs ».'] },
    }, { exhaustivite: { 'srda.da': { ajouter: 'Manger devant les autres.', retirer: '' } } }),
    R5: avisFictif(i, {
      'srda.g8': { p: [3, 'Dire aussi vers qui se tourner.'] },
      'srda.k6': { p: [3, 'Une cause médicale doit être écartée.'] },
      'srda.e2': { c: [3, '« Fier » est moral. Peut-être « difficile à raconter » ?'] },
    }, { alerte: 'Le questionnaire ne demande rien sur les idées suicidaires. Une personne en détresse peut le remplir seule.' }),
    R6: avisFictif(i, {
      'srda.a1': { p: [3, 'Je n’ai jamais de réunion en ligne. Un appel vidéo entre amis me parlerait plus.'] },
      'srda.k2': { c: [3, 'Je comprends, mais c’est long.'] },
      'srda.conduite': { c: [3, '« Je m’efface » n’est pas clair pour moi.'] },
      'srda.f1': { c: [3, '« Minimiser » : dire plutôt « sans répondre que ce n’est rien » ?'] },
    }),
    R7: avisFictif(i, {
      'srda.c3': { c: [3, 'Préciser le moment.'] },
      'srda.d1': { c: [3, 'Un exemple rendrait la phrase plus simple.'] },
      'srda.g20': { p: [3, 'Ajouter que les repères ne se comparent pas d’une personne à l’autre.'] },
    }),
    R8: avisFictif(i, {
      'srda.e3': { p: [2, 'Je préférais ma première formulation.'] },
      'srda.a3': { c: [3, 'Peut-être « un enregistrement ».'] },
    }, { participationRedaction: true, conclusion: 'favorable' }),
  }
  let j = 8
  for (const [code, a] of Object.entries(avis)) c = deposer(c, x(`2027-01-${String(j++).padStart(2, '0')}`, code), 1, code, a, CRITERES)
  c = cloreTour(c, x('2027-01-18'), 1)
  c = deciderAvis(c, x('2027-01-19'), 'T1-R8-1', 'E2', 'Déclare elle-même avoir participé à la rédaction de la version 0.1.')
  c = deciderAvis(c, x('2027-01-19'), 'T1-R3-1', 'R1', `Note 4 aux ${i.elements.length} éléments, sans un seul commentaire.`)
  c = deciderElement(c, x('2027-01-20'), 1, 'srda.k2', 'reformuler', 'R1, R2 et R6 : trois conduites dans une phrase.')
  return c
}

function campagneEssai(): Campagne {
  const i1 = instrument('essai', '0.1'), i2 = instrument('essai', '0.2')
  const x = (jour: string, par = ARBITRE) => ({ par, le: le(jour) })
  let c: Campagne = { id: 'relecture-essai', instrument: 'essai', relecteurs: [], tours: [], avis: [], decisionsAvis: [], decisionsElements: [], journal: [] }
  c = preparerTour(c, x('2027-01-04'), { instrument: i1, seuils: SEUILS_PROPOSES })
  for (const r of PANEL.slice(0, 5)) c = inviter(c, x('2027-01-04'), 1, r)
  c = ouvrirTour(c, x('2027-01-05'), 1)
  const fait = (t: string): Ecarts => ({ 'essai.fait': { p: [2, t] } })
  const t1: [string, ContenuAvis][] = [
    ['R1', avisFictif(i1, fait('« Pourquoi » demande une explication, pas un fait.'))],
    ['R2', avisFictif(i1, { 'essai.fait': { p: [1, 'Suppose que la soirée s’est mal passée.'], c: [3, 'Question orientée.'] } })],
    ['R3', avisFictif(i1, { 'essai.corps': { c: [3, 'Donner un exemple.'] } }, { exhaustivite: { vecu: { ajouter: 'L’état une heure après.', retirer: '' } } })],
    ['R4', avisFictif(i1, fait('Mélange un fait et une interprétation.'))],
    ['R5', avisFictif(i1, { 'essai.emotion': { c: [3, 'Il peut y en avoir plusieurs.'] } })],
  ]
  t1.forEach(([code, a], k) => { c = deposer(c, x(`2027-01-${String(6 + k).padStart(2, '0')}`, code), 1, code, a, CRITERES) })
  c = cloreTour(c, x('2027-01-12'), 1)
  c = deciderElement(c, x('2027-01-12'), 1, 'essai.fait', 'reformuler', 'Trois relecteurs sur cinq : ce n’est pas un fait.')
  c = preparerTour(c, x('2027-01-13'), { instrument: i2, seuils: SEUILS_PROPOSES })
  for (const r of PANEL.slice(0, 4)) c = inviter(c, x('2027-01-13'), 2, r)
  c = ouvrirTour(c, x('2027-01-14'), 2)
  c = deposer(c, x('2027-01-15', 'R1'), 2, 'R1', avisFictif(i2, {}, { conclusion: 'favorable' }), CRITERES)
  c = deposer(c, x('2027-01-16', 'R2'), 2, 'R2', avisFictif(i2, { 'essai.fin': { c: [3, 'Préciser : après la soirée.'] } }, { conclusion: 'favorable' }), CRITERES)
  c = deposer(c, x('2027-01-16', 'R4'), 2, 'R4', avisFictif(i2, { 'essai.emotion': { c: [3, 'Autoriser plusieurs réponses.'] } }), CRITERES)
  return c
}

export const campagnesExemple = (): Campagne[] => [campagneSrda(), campagneEssai()]
