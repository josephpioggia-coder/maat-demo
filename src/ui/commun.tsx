import { createContext, useContext, useState, type ReactNode } from 'react'
import { core, decrire, entreeJournal, lib } from '../core'
import { relationsDe } from '../domain/corpus'

export type Mode = 'operationnel' | 'simule' | 'mixte'

export function Pastille({ mode, note }: { mode: Mode; note?: string }) {
  const lib = { operationnel: 'Opérationnel', simule: 'Simulé', mixte: 'Opérationnel + simulé' }[mode]
  const aide = {
    operationnel: 'Fonctionne réellement dans ce prototype (sur données fictives)',
    simule: 'Scénario préécrit : illustre le fonctionnement prévu, ne fonctionne pas encore',
    mixte: 'Une partie fonctionne réellement, une partie est préécrite',
  }[mode]
  return <span className={`pastille pastille-${mode}`} title={note ?? aide}>{lib}</span>
}

export function Section({ titre, mode, children, note }: { titre: string; mode?: Mode; children: ReactNode; note?: string }) {
  return (
    <section className="carte">
      <header className="carte-titre"><h3>{titre}</h3>{mode && <Pastille mode={mode} note={note} />}</header>
      {children}
    </section>
  )
}

export function Niveau({ n }: { n: string }) {
  return <span className={`niveau niveau-${n}`} title={core.niveaux.niveaux.find((x) => x.id === n)?.libelle}>{n}</span>
}

export function Fictif({ children }: { children: ReactNode }) {
  return <span className="fictif">{children}</span>
}

// ——— Ouverture d'une source (retour au texte original, V0.5 § 10.2) ———
const SourceCtx = createContext<(id: string | null) => void>(() => {})
export function FournisseurSource({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string | null>(null)
  return (
    <SourceCtx.Provider value={setId}>
      {children}
      {id && <PanneauSource id={id} fermer={() => setId(null)} ouvrir={setId} />}
    </SourceCtx.Provider>
  )
}

export function Ref({ id }: { id: string }) {
  const ouvrir = useContext(SourceCtx)
  return <button className="ref" onClick={() => ouvrir(id)} title={decrire(id)}>{id}</button>
}

function PanneauSource({ id, fermer, ouvrir }: { id: string; fermer: () => void; ouvrir: (id: string) => void }) {
  const e = entreeJournal(id)
  const liens = relationsDe(id, [...core.cas.hypotheses, ...core.cas.rapprochements])
  return (
    <div className="voile" onClick={fermer}>
      <aside className="panneau" onClick={(ev) => ev.stopPropagation()} role="dialog" aria-label={`Source ${id}`}>
        <button className="fermer" onClick={fermer} aria-label="Fermer">✕</button>
        {e ? (
          <>
            <p className="petit">Entrée de journal {e.id} · {new Date(e.date).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })} · texte original, jamais modifié par une analyse</p>
            <blockquote>{e.texte}</blockquote>
            <p className="petit">Thèmes : {e.themes.map(lib).join(', ') || '—'} · Personnes : {e.personnes.map(lib).join(', ') || '—'}</p>
            <h4>Ce qui s'appuie sur cette entrée</h4>
            {liens.length ? (
              <ul>{liens.map((l) => <li key={l.id}><Ref id={l.id} /> {l.role} — {l.titre}</li>)}</ul>
            ) : <p className="petit">Aucune hypothèse ni rapprochement ne cite encore cette entrée.</p>}
          </>
        ) : (
          <>
            <p className="petit">{id}</p>
            <blockquote>{decrire(id)}</blockquote>
            {(() => {
              const l = [...core.cas.hypotheses, ...core.cas.rapprochements].find((x) => x.id === id) as
                { sources?: string[]; soutiens?: string[]; contradictions?: string[] } | undefined
              const src = [...(l?.sources ?? []), ...(l?.soutiens ?? []), ...(l?.contradictions ?? [])]
              const s = core.cas.seance.entrees.find((x) => x.id === id)?.source
              const toutes = s ? [s] : src
              return toutes.length ? <p>Sources : {toutes.map((x) => <button key={x} className="ref" onClick={() => ouvrir(x)}>{x}</button>)}</p> : null
            })()}
          </>
        )}
      </aside>
    </div>
  )
}

/** Rendu sobre du texte d'un document MAAT Core (titres #, listes - * 1., tableaux |, paragraphes). Aucun HTML interprété. */
export function TexteDocument({ texte }: { texte: string }) {
  const lignes = texte.split('\n')
  const blocs: ReactNode[] = []
  let i = 0
  const gras = (t: string) => t.split(/\*\*(.+?)\*\*/g).map((x, k) => (k % 2 ? <strong key={k}>{x}</strong> : x))
  while (i < lignes.length) {
    const l = lignes[i].trim()
    if (!l) { i++; continue }
    const h = /^(#{1,4})\s+(.*)$/.exec(l)
    if (h) { const N = (`h${Math.min(h[1].length + 2, 6)}`) as 'h3'; blocs.push(<N key={i}>{gras(h[2])}</N>); i++; continue }
    if (/^([-*]|\d+\.)\s+/.test(l)) {
      const ord = /^\d+\./.test(l); const items: string[] = []
      while (i < lignes.length && /^([-*]|\d+\.)\s+/.test(lignes[i].trim())) { items.push(lignes[i].trim().replace(/^([-*]|\d+\.)\s+/, '')); i++ }
      const L = ord ? 'ol' : 'ul'
      blocs.push(<L key={i}>{items.map((x, k) => <li key={k}>{gras(x)}</li>)}</L>); continue
    }
    if (l.startsWith('|')) {
      const rangs: string[][] = []
      while (i < lignes.length && lignes[i].trim().startsWith('|')) {
        const r = lignes[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())
        if (!r.every((c) => /^-+$/.test(c))) rangs.push(r)
        i++
      }
      blocs.push(<div className="defile" key={i}><table className="tableau"><tbody>{rangs.map((r, k) => <tr key={k}>{r.map((c, j) => (k === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}</tr>)}</tbody></table></div>)
      continue
    }
    // CORE-001 est en texte brut : ses intertitres (Préambule, Article n — …) sont reconnus sans modifier le texte.
    if (/^(Préambule|Article \d+ — |Statut du document$|Historique des versions$|MAAT CORE$|CORE-\d{3} — )/.test(l)) { blocs.push(<h4 key={i}>{l}</h4>); i++; continue }
    blocs.push(<p key={i}>{gras(l)}</p>); i++
  }
  return <div className="texte-document">{blocs}</div>
}
