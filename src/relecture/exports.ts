// Exportation : résultats par élément et notes détaillées (CSV pour tableur), dossier complet (JSON).
import type { Campagne, Critere } from './modele'
import { REGLES, JAMAIS } from './regles'
import { resultats } from './accord'
import { avisDuTour, avisRetenus, decisionActive, decisionElement, tourDe } from './moteur'

export const PORTEE = 'Accord de relecteurs sur le contenu. Ne constitue ni une validation psychométrique, ni une validation clinique.'
export const MENTION = 'DONNÉES FICTIVES — démonstration MAAT'

/** Séparateur « ; » (tableurs en français). Une cellule commençant par = + - @ est neutralisée : elle serait exécutée comme formule. */
export function csv(lignes: (string | number | null)[][]): string {
  const cellule = (v: string | number | null) => {
    if (v === null) return ''
    if (typeof v === 'number') return String(v).replace('.', ',')
    const s = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return '\uFEFF' + lignes.map((l) => l.map(cellule).join(';')).join('\r\n')
}
const d2 = (x: number | null) => (x === null ? null : Number(x.toFixed(2)))
const VERDICT = { atteint: 'seuil atteint', a_revoir: 'à revoir', trop_peu: 'trop peu de notes' }

function exigerClos(c: Campagne, n: number) {
  if (tourDe(c, n).etat !== 'clos') throw new Error('Les résultats s’exportent après la clôture du tour.')
}

export function csvResultats(c: Campagne, n: number, criteres: Critere[]): string {
  exigerClos(c, n)
  const t = tourDe(c, n), inst = t.instrument
  const r = resultats(inst, criteres, avisRetenus(c, n), avisDuTour(c, n), t.seuils)
  const dom = (id: string) => inst.domaines.find((d) => d.id === id)?.libelle ?? id
  return csv([
    [MENTION], [PORTEE], [`${inst.titre} — version ${inst.version} — tour ${n}`], [],
    ['Identifiant', 'Domaine', 'Élément', 'Critère', 'Avis retenus', 'Notes 3 ou 4', 'Indice', 'Kappa modifié', 'Lecture', 'Indice, tous les avis', 'Lecture, tous les avis', 'Décision', 'Motif'],
    ...r.flatMap((l) => criteres.map((k) => {
      const e = inst.elements.find((x) => x.id === l.element)!
      const x = l.parCritere[k.id], de = decisionElement(c, n, e.id)
      return [e.id, dom(e.domaine), e.texte, k.libelle, x.retenus.n, x.retenus.accord, d2(x.retenus.ivc), d2(x.retenus.kappa), VERDICT[x.retenus.verdict],
        d2(x.tous.ivc), VERDICT[x.tous.verdict], de?.action ?? '', de?.motif ?? '']
    })),
  ])
}

export function csvNotes(c: Campagne, n: number, criteres: Critere[]): string {
  exigerClos(c, n)
  const inst = tourDe(c, n).instrument
  return csv([
    [MENTION], [PORTEE], [],
    ['Avis', 'Relecteur', 'Expertise', 'Compté', 'Identifiant', 'Critère', 'Note', 'Commentaire'],
    ...avisDuTour(c, n).flatMap((a) => inst.elements.flatMap((e) => criteres.flatMap((k) => {
      const x = a.notes[e.id]?.[k.id]
      return x ? [[a.id, a.relecteur, c.relecteurs.find((r) => r.code === a.relecteur)?.expertise ?? '',
        decisionActive(c, a.id)?.effet === 'ecarte_du_calcul' ? 'non' : 'oui', e.id, k.libelle, x.valeur, x.commentaire]] : []
    }))),
  ])
}

/** Dossier complet : tout ce qu'il faut pour refaire les calculs. Les avis d'un tour encore ouvert n'y figurent pas. */
export function dossierJson(c: Campagne, criteres: Critere[]): string {
  const clos = new Set(c.tours.filter((t) => t.etat === 'clos').map((t) => t.numero))
  return JSON.stringify({
    mention: MENTION, portee: PORTEE, format: 'maat-relecture/1',
    criteres, regles_exclusion: REGLES, jamais_un_motif: JAMAIS,
    campagne: { ...c, avis: c.avis.filter((a) => clos.has(a.tour)) },
  }, null, 2)
}
