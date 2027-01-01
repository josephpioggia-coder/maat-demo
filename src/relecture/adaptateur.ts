// Du format commun des instruments MAAT (src/instruments/types.ts) vers ce que lisent les relecteurs.
// Éléments notés et échelles : un par un. Questions libres et textes : par groupe, pour garder une relecture faisable.
import type { Instrument } from '../instruments/types'
import type { DomaineRelu, ElementRelu, InstrumentRelu, TypeInstrument } from './modele'

const TYPE: Record<Instrument['type'], TypeInstrument> = { questionnaire: 'questionnaire', grille_auto_observation: 'grille_observation', cahier: 'autre', autre: 'autre' }
const VALIDATION = { aucune: 'aucune validation scientifique', en_etude: 'validation à l’étude', etablie: 'validation établie' }
const lignes = (...l: (string | undefined | false)[]) => l.filter(Boolean).join('\n')

export function depuisInstrument(i: Instrument): InstrumentRelu {
  const domaines: DomaineRelu[] = i.domaines.map((d) => ({ id: d.id, libelle: `${d.code}. ${d.libelle}`, definition: d.definition }))
  const elements: ElementRelu[] = []
  for (const s of i.sections) {
    const libres: ElementRelu[] = []
    if (s.genre === 'cotation') {
      for (const e of s.elements) elements.push({ id: e.id, type: 'question', domaine: e.domaine ?? s.id, texte: e.texte })
    } else {
      for (const g of s.groupes) libres.push({ id: g.id, type: 'question', domaine: s.id,
        texte: lignes(g.titre && `${g.titre}`, g.intro, ...(g.questions ?? []).map((q) => lignes(`• ${q.texte}`, q.aide)), ...(g.choix ?? []).map((q) => `☐ ${q.texte}`)) })
    }
    elements.push(...libres)
    if (elements.some((e) => e.domaine === s.id)) domaines.push({ id: s.id, libelle: s.titre, definition: s.intro })
  }
  const E = `${i.id}.echelles`, T = `${i.id}.textes`
  domaines.push({ id: E, libelle: 'Échelles et construction', definition: 'Les niveaux proposés à la personne, et le découpage en domaines.' })
  for (const e of i.echelles) elements.push({ id: e.id, type: 'echelle', domaine: E, texte: lignes(`${e.libelle}. ${e.definition}`.trim(), e.niveaux.map((n, k) => `${k} ${n}`).join(' · ')) })
  if (i.domaines.length) elements.push({ id: `${i.id}.domaines`, type: 'structure', domaine: E,
    texte: lignes('Découpage en domaines :', ...i.domaines.map((d) => `${d.code}. ${d.libelle} : ${d.expose}`)) })
  domaines.push({ id: T, libelle: 'Textes et avertissements', definition: 'Ce que la personne lit avant et après avoir répondu.' })
  const bloc = (b: { titre?: string; texte: string }) => lignes(b.titre, b.texte)
  elements.push({ id: `${i.id}.presentation`, type: 'texte', domaine: T, texte: lignes(...i.presentation.map(bloc)) })
  elements.push({ id: i.aide.id, type: 'texte', domaine: T, texte: bloc(i.aide) })
  if (i.textes.length) elements.push({ id: T, type: 'texte', domaine: T, texte: lignes(...i.textes.map(bloc)) })
  return {
    id: i.id, version: i.version, titre: i.titre, type: TYPE[i.type], mesure: i.mesure, public: i.public,
    etat: VALIDATION[i.statuts.validation.etat], domaines, elements,
    questions: [
      { id: 'usage', texte: 'L’utiliseriez-vous ? À quel moment du suivi ?' },
      { id: 'affichage', texte: 'Les résultats doivent-ils être montrés à la personne seule, ou découverts avec vous ?' },
      { id: 'indispensable', texte: 'Quelle modification est indispensable avant un premier essai ?' },
    ],
    revisions: i.revisions.filter((r) => r.version === i.version).map(({ element, changement, motif }) => ({ element, changement, motif })),
  }
}
