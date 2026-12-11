// Contrôle du corpus de démonstration (dossier corpus/), DISTINCT du référentiel normatif Core (dossier core/).
// Aucun appel réseau. Le corpus peut LIRE Core pour vérifier ses renvois ; il ne le modifie jamais.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { parse } from 'yaml'
import { empreinte, lireDocument, construireCore } from './core-lib.mjs'

// Statuts d'hypothèse admis dans le corpus : aucun ne vaut conclusion (§ 6 du lot CORPUS-CAMILLE 0.1.0).
export const STATUTS_HYPOTHESE = ['initiale', 'plausible', 'contestee', 'nuancee', 'abandonnee']
const STATUTS_CONCLUSIFS = /conclu|confirm|valid|prouv|retenu|etabli|établi|vrai/i
const DONNEE_REELLE = [/[\w.+-]+@[\w-]+\.[\w.]+/, /\+?\d[\d .]{8,}\d/, /\b\d{2}\.\d{2}\.\d{2}-\d{3}\.\d{2}\b/]

function fichiers(dir) {
  return readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? fichiers(p) : [p] })
}

export function controlerCorpus(dossier, racineCore = 'core') {
  const erreurs = []
  const avertissements = []
  const md = fichiers(dossier).filter((f) => f.endsWith('.md'))
  if (md.length !== 1) erreurs.push(`${dossier} : un seul document source attendu, ${md.length} trouvé(s)`)
  const doc = md[0] ? lireDocument(readFileSync(md[0], 'utf8')) : null
  if (md[0] && !doc) erreurs.push(`${md[0]} : en-tête illisible`)
  if (doc) {
    const e = doc.entete
    if (e.fictif !== true) erreurs.push(`${md[0]} : doit porter « fictif: true »`)
    if (empreinte(doc.corps) !== String(e.empreinte_sha256)) erreurs.push(`${md[0]} : texte modifié depuis son dépôt (empreinte SHA-256 différente)`)
  }
  const nomDonnees = doc?.entete?.donnees?.[0]
  if (!nomDonnees) { erreurs.push('aucun fichier de données déclaré'); return { erreurs, avertissements, corpus: null } }
  const brut = readFileSync(join(dossier, nomDonnees), 'utf8')
  const c = parse(brut)
  if (c?.type !== 'corpus_demo') erreurs.push(`${nomDonnees} : type « corpus_demo » attendu`)
  if (c?.fictif !== true) erreurs.push(`${nomDonnees} : doit porter « fictif: true »`)
  for (const re of DONNEE_REELLE) if (re.test(brut)) erreurs.push(`${nomDonnees} : contient une donnée qui ressemble à une coordonnée réelle (${re})`)

  // Identifiants conservés, uniques, au bon format, dans l'ordre chronologique.
  const ids = new Set()
  const unique = (id, motif, quoi) => {
    if (!motif.test(id)) erreurs.push(`${quoi} « ${id} » : format d'identifiant inattendu`)
    if (ids.has(id)) erreurs.push(`${quoi} « ${id} » : identifiant en double`)
    ids.add(id)
  }
  const evs = c?.evenements ?? []
  evs.forEach((ev, i) => {
    unique(ev.id, /^CAM-\d{3}$/, 'événement')
    if (ev.nature !== 'rapporte') erreurs.push(`${ev.id} : un événement du cas est « rapporte », jamais un fait vérifié`)
    if (`M${ev.mois === 0 ? '0' : ev.mois}` !== ev.temporalite) erreurs.push(`${ev.id} : « mois » ne correspond pas à « ${ev.temporalite} »`)
    if (i > 0 && ev.mois < evs[i - 1].mois) erreurs.push(`${ev.id} : ordre chronologique rompu`)
  })
  for (const d of c?.dossiers ?? []) unique(d.id, /^DT\d{2}$/, 'dossier')
  const idsEv = new Set(evs.map((e) => e.id))
  for (const h of c?.hypotheses?.liste ?? []) {
    unique(h.id, /^H\d{2}$/, 'hypothèse')
    if (!STATUTS_HYPOTHESE.includes(h.statut) || STATUTS_CONCLUSIFS.test(h.statut)) erreurs.push(`${h.id} : statut « ${h.statut} » interdit — une hypothèse ne devient jamais une conclusion`)
    for (const cle of ['favorables', 'defavorables', 'indetermines']) {
      for (const r of h.elements?.[cle] ?? []) if (!idsEv.has(r)) erreurs.push(`${h.id} : élément ${cle} « ${r} » absent du corpus`)
      if ((h.elements?.[cle] ?? []).length === 0) avertissements.push(`${h.id} : aucun élément ${cle} pour l'instant (à constituer)`)
    }
  }
  for (const x of c?.exigences ?? []) unique(x.id, /^EXD-\d{2}$/, 'exigence')

  // Renvois vers Core : vérifiés quand Core les contient ; sinon signalés (Core n'est jamais modifié pour le cas).
  const core = construireCore(racineCore)
  const d = core.manifeste?.donnees ?? {}
  const connus = new Set([
    ...(d.methodologie?.operations ?? []).map((o) => o.id),
    ...(d.parcours?.carrefours ?? []).map((o) => o.id),
    ...(d.niveaux?.niveaux ?? []).map((o) => o.id),
  ])
  for (const x of c?.exigences ?? []) for (const code of x.codes ?? []) {
    if (!connus.has(code)) avertissements.push(`${x.id} : « ${code} » n'existe pas encore dans le Core intégré à cette branche`)
  }
  // Séparation : Core ne doit rien contenir du corpus.
  for (const f of fichiers(racineCore)) if (/CAM-\d{3}|CORPUS-CAMILLE/.test(readFileSync(f, 'utf8'))) erreurs.push(`${f} : le référentiel Core ne doit pas citer le corpus de démonstration`)
  return { erreurs, avertissements, corpus: c }
}
