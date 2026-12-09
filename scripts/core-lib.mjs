// Lecture et contrôle de MAAT Core (format : MAAT_CORE_INTEGRATION.md § 2).
// Aucun appel réseau. Utilisé par `npm run core` et par les tests.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'
import { parse } from 'yaml'

const STATUTS = ['brouillon', 'propose', 'valide', 'remplace']
const CHAMPS_DOC = ['id', 'titre', 'version', 'statut', 'validations', 'decisions', 'depend_de', 'fictif']
const CHAMPS_AGENT = ['id', 'version', 'nom', 'mission', 'perimetre', 'corpus', 'limites', 'orientation_professionnel', 'sortie']
const SEMVER = /^\d+\.\d+\.\d+(-[\w.]+)?$/

function fichiers(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n)
    return statSync(p).isDirectory() ? fichiers(p) : [p]
  })
}

export function lireDocument(texte) {
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(texte)
  if (!m) return null
  return { entete: parse(m[1]) ?? {}, corps: m[2].trim() }
}

export function construireCore(racine) {
  const erreurs = []
  const version = readFileSync(join(racine, 'VERSION'), 'utf8').trim()
  const documents = []
  const donnees = {}
  for (const f of fichiers(racine).sort()) {
    const rel = relative(racine, f)
    if (!f.endsWith('.md') || rel === 'README.md') continue
    let d
    try { d = lireDocument(readFileSync(f, 'utf8')) } catch (err) {
      erreurs.push(`${rel} : en-tête YAML illisible (${err.message.split('\n')[0]})`); continue
    }
    if (!d) { erreurs.push(`${rel} : en-tête YAML absent`); continue }
    const e = d.entete
    for (const c of CHAMPS_DOC) if (!(c in e)) erreurs.push(`${rel} : champ « ${c} » manquant`)
    if (e.statut && !STATUTS.includes(e.statut)) erreurs.push(`${rel} : statut « ${e.statut} » inconnu`)
    if (e.version && !SEMVER.test(String(e.version))) erreurs.push(`${rel} : version « ${e.version} » non sémantique`)
    if (e.statut === 'valide' && !e.validations?.strategique) erreurs.push(`${rel} : « valide » sans validation stratégique`)
    const fichiersDonnees = []
    for (const nom of e.donnees ?? []) {
      const chemin = join(dirname(f), nom)
      let y
      try { y = parse(readFileSync(chemin, 'utf8')) } catch (err) {
        erreurs.push(`${rel} : données « ${nom} » illisibles (${err.message})`); continue
      }
      if (!y?.type) { erreurs.push(`${nom} : champ « type » manquant`); continue }
      if (y.type === 'cas' && y.fictif !== true) erreurs.push(`${nom} : un cas doit porter « fictif: true » — refusé`)
      if (y.type === 'cas' && e.fictif !== true) erreurs.push(`${rel} : document de cas non marqué « fictif: true »`)
      if (y.type === 'agent') {
        for (const c of CHAMPS_AGENT) if (!(c in y)) erreurs.push(`${nom} : champ d'agent « ${c} » manquant`)
        ;(donnees.agents ??= []).push({ ...y, document: e.id })
      } else {
        if (donnees[y.type]) erreurs.push(`${nom} : type « ${y.type} » déjà fourni par un autre fichier`)
        donnees[y.type] = { ...y, document: e.id }
      }
      fichiersDonnees.push(nom)
    }
    documents.push({ ...e, chemin: rel, corps: d.corps, donnees: fichiersDonnees })
  }
  const ids = new Map(documents.map((d) => [d.id, d]))
  for (const d of documents) {
    if (documents.filter((x) => x.id === d.id).length > 1) erreurs.push(`${d.id} : identifiant en double`)
    for (const dep of d.depend_de ?? []) {
      const [id, v] = String(dep).split('@')
      const cible = ids.get(id)
      if (!cible) erreurs.push(`${d.id} : dépend de ${id}, absent du référentiel`)
      else if (v && String(cible.version) !== v) erreurs.push(`${d.id} : dépend de ${id}@${v}, présent en ${cible.version}`)
    }
  }
  for (const a of donnees.agents ?? []) {
    for (const c of a.corpus ?? []) if (!ids.has(c)) erreurs.push(`${a.id} : corpus ${c} absent du référentiel`)
  }
  return { manifeste: { version, genere_le: new Date().toISOString(), documents, donnees }, erreurs }
}
