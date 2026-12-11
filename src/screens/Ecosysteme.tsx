import { useState } from 'react'
import { AXES_AGENTS, FICHES, FLUX, INTERDITS, fiche, fluxDe, interditsDe, modulesDe, type Fiche, type Statut } from '../domain/ecosysteme'
import { Section } from '../ui/commun'

const LIBELLE_STATUT: Record<Statut, string> = { valide: 'Position validée', propose: 'Proposée, non validée', non_valide: 'Manque dans la proposition' }

function Badge({ s }: { s: Statut }) {
  return <span className={`statut-eco statut-${s}`}>{LIBELLE_STATUT[s]}</span>
}

function Bloc({ id, choix, choisir }: { id: string; choix: string; choisir: (id: string) => void }) {
  const f = fiche(id)!
  return (
    <div className={`bloc-eco bloc-${f.genre} statut-bord-${f.statut} ${choix === id ? 'actif' : ''}`}>
      <button className="nom-eco" onClick={() => choisir(id)} aria-pressed={choix === id}>{f.nom}</button>
      {modulesDe(id).map((m) => (
        <button key={m.id} className={`module-eco statut-bord-${m.statut} ${choix === m.id ? 'actif' : ''}`}
          onClick={() => choisir(m.id)} aria-pressed={choix === m.id}>{m.nom}</button>
      ))}
    </div>
  )
}

function FicheVue({ f, aller }: { f: Fiche; aller: (id: string) => void }) {
  const flux = fluxDe(f.id)
  return (
    <Section titre={f.nom}>
      <p><Badge s={f.statut} /> <span className="petit">{f.noteStatut}</span></p>
      <p><strong>Finalité.</strong> {f.finalite}</p>
      <p><strong>Pour qui.</strong> {f.pourQui}</p>
      <h4>Ce qu’on y fait</h4>
      <ul>{f.onYFait.map((x) => <li key={x}>{x}</li>)}</ul>
      <div className="grille2">
        <div><h4>L’IA y fait</h4><ul>{f.iaFait.map((x) => <li key={x}>{x}</li>)}</ul></div>
        <div><h4>L’IA n’y fait jamais</h4><ul className="liste-non">{f.iaNeFaitJamais.map((x) => <li key={x}>{x}</li>)}</ul></div>
      </div>
      <p><strong>Données.</strong> {f.donnees}</p>
      <h4>Garde-fous</h4>
      <ul>{f.gardeFous.map((x) => <li key={x}>{x}</li>)}</ul>
      <h4>Dépend de</h4>
      <ul>{f.dependances.map((x) => <li key={x}>{x}</li>)}</ul>
      {f.id === 'agents' && <table className="tableau tableau-flux"><tbody>
        {AXES_AGENTS.map((a) => <tr key={a.axe}><td><strong>{a.axe}</strong><br /><span className="petit">{a.question}</span></td><td>{a.exemples}</td></tr>)}
      </tbody></table>}
      {flux.length > 0 && <>
        <h4>Ce qui entre et ce qui sort</h4>
        <ul>{flux.map((x) => <li key={x.id}><strong>{fiche(x.de)!.nom} → {fiche(x.vers)!.nom}</strong> : {x.quoi}. <span className="petit">Filtre : {x.filtre}</span></li>)}</ul>
      </>}
      {interditsDe(f.id).length > 0 && <>
        <h4>Ne circule jamais</h4>
        <ul className="liste-non">{interditsDe(f.id).map((x) => <li key={x.de + x.vers}>{fiche(x.de)!.nom} → {fiche(x.vers)!.nom}</li>)}</ul>
      </>}
      <h4>Avant toute mise en service réelle</h4>
      <ul>{f.criteres.map((x) => <li key={x}>{x}</li>)}</ul>
      {f.ecransDemo.length > 0 && <p className="petit">Dans cette démonstration :{' '}
        {f.ecransDemo.map((e) => <button key={e} className="ref" onClick={() => aller(e)}>{e}</button>)}</p>}
    </Section>
  )
}

export function Ecosysteme({ aller }: { aller: (id: string) => void }) {
  const [choix, setChoix] = useState('core')
  const f = fiche(choix)!
  const nom = (id: string) => fiche(id)!.nom
  return (
    <>
      <p className="chapeau">MAAT est un écosystème, pas une seule application : un référentiel commun (Core), cinq
        composantes autonomes, des modules, et des agents IA transversaux. Touchez un bloc pour sa fiche.</p>
      <Section titre="Organisation" note="Proposition d’Eunovia du 11/12/2026 confrontée à la V0.5 § 2">
        <div className="schema-eco">
          <Bloc id="core" choix={choix} choisir={setChoix} />
          <div className="rangee-eco">
            {['book', 'app', 'academy', 'pro', 'research'].map((id) => <Bloc key={id} id={id} choix={choix} choisir={setChoix} />)}
          </div>
          <button className={`bloc-eco bloc-transversal nom-eco statut-bord-${fiche('agents')!.statut} ${choix === 'agents' ? 'actif' : ''}`} onClick={() => setChoix('agents')} aria-pressed={choix === 'agents'}>
            <strong>MAAT Agents</strong> <span className="petit">— registre commun, au service de l’App, d’Academy et de Pro ; chaque agent ne lit que les données de la composante où il agit</span>
          </button>
        </div>
        <p className="petit legende-eco">
          <span className="statut-bord-valide">Position validée (V0.5)</span>{' '}
          <span className="statut-bord-propose">Proposée le 11/12, non validée</span>{' '}
          <span className="statut-bord-non_valide">Prévue en V0.4, absente de la proposition</span>
        </p>
      </Section>
      <FicheVue f={f} aller={aller} />
      <Section titre="Ce qui circule entre les composantes, et sous quel filtre">
        <table className="tableau tableau-flux">
          <thead><tr><th>De → vers</th><th>Quoi</th><th>Filtre</th></tr></thead>
          <tbody>
            {FLUX.map((x) => (
              <tr key={x.id} className={x.de === choix || x.vers === choix ? 'humain' : ''}>
                <td><strong>{nom(x.de)} → {nom(x.vers)}</strong>{x.donneesPersonnelles && <><br /><span className="petit">données personnelles</span></>}</td>
                <td>{x.quoi}</td>
                <td>{x.filtre} <span className="petit">({x.reference})</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Section>
      <Section titre="Ce qui ne circule jamais">
        <ul className="liste-non">{INTERDITS.map((x) => <li key={x.de + x.vers}><strong>{nom(x.de)} → {nom(x.vers)}</strong> : {x.raison}</li>)}</ul>
        <p className="petit">{FICHES.length} fiches, {FLUX.length} circulations. Tout ici décrit l’organisation cible ; aucune donnée réelle.</p>
      </Section>
    </>
  )
}
