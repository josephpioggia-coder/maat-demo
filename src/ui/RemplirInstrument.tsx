import { useEffect, useRef, useState } from 'react'
import '../instruments.css'
import { basculerNonConcerne, ecrireRepere, nbComplets, noter, repere, reponsesVides } from '../instruments/calcul'
import type { Exemple, Instrument, Question, Reponses, SectionCotee, SectionOuverte, Statuts } from '../instruments/types'

const ETATS = {
  technique: { prototype: 'Prototype', en_service: 'En service' },
  relecture: { non_commencee: 'Pas commencée', en_cours: 'En cours', terminee: 'Terminée' },
  validation: { aucune: 'Aucune', en_etude: 'Étude en cours', etablie: 'Établie' },
}

/** Les trois statuts d'un instrument, toujours montrés séparément. */
export function StatutsInstrument({ s }: { s: Statuts }) {
  const lignes = [
    ['Implémentation technique', ETATS.technique[s.technique.etat], s.technique.note],
    ['Relecture professionnelle', ETATS.relecture[s.relecture.etat], s.relecture.note],
    ['Validation scientifique', ETATS.validation[s.validation.etat], s.validation.note],
  ]
  return (
    <dl className="statuts-instrument">
      {lignes.map(([t, e, n]) => <div key={t}><dt>{t}</dt><dd><strong>{e}</strong> {n}</dd></div>)}
    </dl>
  )
}

/** Tableau des repères par domaine et par échelle. Aucune couleur d'alerte : un nombre élevé n'est pas une faute. */
export function Reperes({ i, s, r }: { i: Instrument; s: SectionCotee; r: Reponses }) {
  const echelles = s.echelles.map((e) => i.echelles.find((x) => x.id === e)!)
  const domaines = i.domaines.filter((d) => s.elements.some((e) => e.domaine === d.id))
  const ligne = (cle: string, titre: string, domaine?: string) => (
    <tr key={cle} className={domaine ? '' : 'ensemble'}>
      <th scope="row">{titre}</th>
      {echelles.map((e) => {
        const x = repere(s, e.id, r, domaine)
        const max = e.niveaux.length - 1
        return (
          <td key={e.id}>
            <span className="valeur">{ecrireRepere(x.valeur)}</span>
            <span className="jauge" aria-hidden="true">{x.valeur !== null && <i style={{ width: `${(x.valeur / max) * 100}%` }} />}</span>
            {x.repondus < x.total && <span className="petit">{x.repondus} sur {x.total}</span>}
          </td>
        )
      })}
    </tr>
  )
  return (
    <table className="reperes">
      <thead><tr><td />{echelles.map((e) => <th key={e.id} scope="col">{e.colonne}</th>)}</tr></thead>
      <tbody>
        {domaines.map((d) => ligne(d.id, `${d.code}. ${d.libelle}`, d.id))}
        {s.ensemble && ligne('ensemble', domaines.length ? 'Ensemble' : s.titre)}
      </tbody>
    </table>
  )
}

/** Remplissage d'un instrument quelconque : tout vient du fichier de données. Rien n'est enregistré ni envoyé. */
export function RemplirInstrument({ i, exemple, reponses: r, changer, reperesVisibles }: {
  i: Instrument; exemple: Exemple; reponses: Reponses; changer: (r: Reponses) => void; reperesVisibles: boolean
}) {
  const [etape, setEtape] = useState(0) // 0 = présentation ; n = section n ; dernière = pour mieux comprendre
  const haut = useRef<HTMLDivElement>(null)
  const premier = useRef(true)
  useEffect(() => {
    if (premier.current) { premier.current = false; return }
    haut.current?.querySelector('[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
    haut.current?.scrollIntoView({ block: 'start' }); haut.current?.focus({ preventScroll: true })
  }, [etape])
  const titres = ['Avant de commencer', ...i.sections.map((s) => s.titre), 'Pour mieux comprendre']
  const s = i.sections[etape - 1]
  const ecrire = (id: string, t: string) => changer({ ...r, textes: { ...r.textes, [id]: t } })
  const champ = (q: Question) => (
    <label key={q.id} className="question-ouverte">
      <span>{q.texte}</span>{q.aide && <span className="petit">{q.aide}</span>}
      <textarea rows={2} value={r.textes[q.id] ?? ''} onChange={(e) => ecrire(q.id, e.target.value)} />
    </label>
  )
  return (
    <div className="instrument" ref={haut} tabIndex={-1}>
      <nav className="etapes-instrument" aria-label="Parties du questionnaire">
        {titres.map((t, k) => <button key={t} aria-current={k === etape ? 'step' : undefined} onClick={() => setEtape(k)}>{t}</button>)}
      </nav>

      <section className="carte">
        <header className="carte-titre"><h3>{titres[etape]}</h3>{s?.facultative && <span className="tag">Facultatif</span>}</header>

        {etape === 0 && <>
          {i.presentation.map((b) => <p key={b.id}>{b.titre && <strong>{b.titre}. </strong>}{b.texte}</p>)}
          <div className="encadre bloque"><strong>{i.aide.titre}.</strong> {i.aide.texte}</div>
          <div className="boutons">
            <button className="bouton" onClick={() => { changer(reponsesVides()); setEtape(1) }}>Commencer avec des réponses vides</button>
            <button className="bouton secondaire" onClick={() => { changer(structuredClone(exemple.reponses)); setEtape(1) }}>Charger l'exemple fictif de {exemple.nom}</button>
          </div>
          <p className="petit">{exemple.resume}</p>
        </>}

        {s && <p>{s.intro}</p>}
        {s?.genre === 'cotation' && <Cotation i={i} s={s} r={r} changer={changer} champ={champ} reperesVisibles={reperesVisibles} />}
        {s?.genre === 'ouverte' && <Ouverte i={i} s={s} r={r} changer={changer} champ={champ} reperesVisibles={reperesVisibles} />}

        {etape === titres.length - 1 && <>
          {i.textes.map((b) => <div key={b.id}>{b.titre && <h4>{b.titre}</h4>}<p>{b.texte}</p></div>)}
          <h4>Origine</h4><p>{i.origine}</p>
        </>}
      </section>

      <div className="suite-instrument">
        {etape > 0 ? <button className="bouton secondaire" onClick={() => setEtape(etape - 1)}>← {titres[etape - 1]}</button> : <span />}
        {etape > 0 && etape < titres.length - 1 && <button className="bouton" onClick={() => setEtape(etape + 1)}>{titres[etape + 1]} →</button>}
      </div>
      {etape > 0 && <details className="aide-instrument"><summary>{i.aide.titre}</summary><p>{i.aide.texte}</p></details>}
    </div>
  )
}

interface PropsSection<S> { i: Instrument; s: S; r: Reponses; changer: (r: Reponses) => void; champ: (q: Question) => React.ReactNode; reperesVisibles: boolean }

function Cotation({ i, s, r, changer, champ, reperesVisibles }: PropsSection<SectionCotee>) {
  const echelles = s.echelles.map((e) => i.echelles.find((x) => x.id === e)!)
  const numero = new Map(s.elements.map((e, k) => [e.id, k + 1]))
  const domaines = i.domaines.filter((d) => s.elements.some((e) => e.domaine === d.id))
  const faits = nbComplets(s, r)
  const element = (e: SectionCotee['elements'][number]) => {
    const nc = s.echelles.every((x) => r.notes[e.id]?.[x] === null)
    return (
      <fieldset key={e.id} className={`element ${nc ? 'nc' : ''}`}>
        <legend><span className="num-element">{numero.get(e.id)}</span>{e.texte}</legend>
        {!nc && echelles.map((x) => {
          const note = r.notes[e.id]?.[x.id]
          return (
            <div key={x.id} className="ligne-note" role="radiogroup" aria-label={`${e.texte} : ${x.libelle}`}>
              <span className="nom-echelle">{x.libelle}</span>
              <span className="notes">
                {x.niveaux.map((n, k) => (
                  <label key={k} title={n}><input type="radio" name={`${e.id}-${x.id}`} checked={note === k} aria-label={`${k}, ${n}`}
                    onChange={() => changer(noter(r, e.id, x.id, k))} /><span aria-hidden="true">{k}</span></label>
                ))}
              </span>
              <span className="sens">{typeof note === 'number' ? x.niveaux[note] : ''}</span>
            </div>
          )
        })}
        {s.nonConcerne && <label className="non-concerne"><input type="checkbox" checked={nc} onChange={() => changer(basculerNonConcerne(s, r, e.id))} /> Non concerné</label>}
      </fieldset>
    )
  }
  return (
    <>
      <details className="echelles" open><summary>{echelles.length > 1 ? 'Ce que veulent dire les notes' : 'Ce que veut dire la note'}</summary>
        <div className="grille-echelles">
          {echelles.map((e) => <div key={e.id}><h4>{e.libelle}</h4><p className="petit">{e.definition}</p>
            <ol start={0}>{e.niveaux.map((n) => <li key={n}>{n}</li>)}</ol></div>)}
        </div>
      </details>
      {s.preciser && champ(s.preciser)}
      <p className="petit" aria-live="polite">{faits} sur {s.elements.length} {faits > 1 ? 'remplies' : 'remplie'}</p>
      {domaines.map((d) => (
        <div key={d.id} className="domaine">
          <h4>{d.code}. {d.libelle} <span>{d.expose}</span></h4>
          {s.elements.filter((e) => e.domaine === d.id).map(element)}
        </div>
      ))}
      {s.elements.filter((e) => !e.domaine).map(element)}
      {s.situationPersonnelle && champ(s.situationPersonnelle)}
      {!domaines.length && reperesVisibles && <Reperes i={i} s={s} r={r} />}
      {s.questions?.map(champ)}
      {s.note && <p className="encadre">{s.note}</p>}
    </>
  )
}

function Ouverte({ i, s, r, changer, champ, reperesVisibles }: PropsSection<SectionOuverte>) {
  const cotee = i.sections.find((x): x is SectionCotee => x.genre === 'cotation')
  const cocher = (id: string) => changer({ ...r, choix: r.choix.includes(id) ? r.choix.filter((x) => x !== id) : [...r.choix, id] })
  return (
    <>
      {s.reperes && cotee && (reperesVisibles ? <Reperes i={i} s={cotee} r={r} />
        : <p className="encadre">Vos repères sont prêts. Vous les découvrirez avec le professionnel que vous aurez choisi.</p>)}
      {s.groupes.map((g) => (
        <div key={g.id}>
          {g.titre && <h4>{g.titre}</h4>}{g.intro && <p>{g.intro}</p>}
          {g.questions?.map(champ)}
          {g.choix?.map((c) => <label key={c.id} className="case"><input type="checkbox" checked={r.choix.includes(c.id)} onChange={() => cocher(c.id)} /> {c.texte}</label>)}
        </div>
      ))}
    </>
  )
}
