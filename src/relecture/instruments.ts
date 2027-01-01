// Instruments soumis à relecture, sous la forme que le module sait lire. Ajouter un questionnaire ou une grille =
// l'inscrire dans src/instruments/index.ts ; il apparaît ici sans autre changement. Les versions antérieures sont
// conservées dans historique/ (texte figé du document v0.1 du 30/12/2026, avant correction).
import { INSTRUMENTS as COMMUNS } from '../instruments'
import { depuisInstrument } from './adaptateur'
import srda01 from './historique/srda-0.1.json'
import type { ElementRelu, InstrumentRelu } from './modele'

const el = (domaine: string, type: ElementRelu['type'], l: [string, string][]): ElementRelu[] => l.map(([id, texte]) => ({ id, type, domaine, texte }))

// Petite grille inventée : elle sert à montrer que le module convient à un autre type d'instrument, et à l'essayer vite.
const essai = (version: string, elements: ElementRelu[]): InstrumentRelu => ({
  id: 'essai', version, titre: 'Grille d’essai : observer une soirée', type: 'grille_observation',
  mesure: 'Exemple inventé pour essayer le module, sans valeur méthodologique.',
  public: 'Adultes', etat: 'Instrument fictif',
  domaines: [
    { id: 'faits', libelle: 'Ce qui s’est passé', definition: 'Des faits que quelqu’un d’autre aurait pu constater.' },
    { id: 'vecu', libelle: 'Ce que j’ai vécu', definition: 'Ce que la personne a ressenti, sans l’expliquer.' },
  ],
  elements, questions: [{ id: 'q.indispensable', texte: 'Quelle modification est indispensable avant un premier essai ?' }],
})
const ESSAI_0_1 = essai('0.1', [
  ...el('faits', 'question', [['essai.lieu', 'Où étiez-vous et avec qui ?'], ['essai.fait', 'Pourquoi la soirée s’est-elle mal passée ?']]),
  ...el('vecu', 'question', [['essai.emotion', 'Quelle émotion était la plus présente ?'], ['essai.corps', 'Qu’avez-vous remarqué dans votre corps ?']]),
])
const ESSAI_0_2 = essai('0.2', [
  ...el('faits', 'question', [['essai.lieu', 'Où étiez-vous et avec qui ?'], ['essai.fait', 'Que s’est-il passé, dans l’ordre ?']]),
  ...el('vecu', 'question', [['essai.emotion', 'Quelle émotion était la plus présente ?'], ['essai.corps', 'Qu’avez-vous remarqué dans votre corps ?'], ['essai.fin', 'Comment vous sentiez-vous une heure après ?']]),
])

export const INSTRUMENTS: InstrumentRelu[] = [srda01 as InstrumentRelu, ...COMMUNS.map((x) => depuisInstrument(x.instrument)), ESSAI_0_1, ESSAI_0_2]
export const versionsDe = (id: string) => INSTRUMENTS.filter((i) => i.id === id)
export function instrument(id: string, version: string): InstrumentRelu {
  const i = INSTRUMENTS.find((x) => x.id === id && x.version === version)
  if (!i) throw new Error(`Version ${version} de ${id} introuvable`)
  return i
}
