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
