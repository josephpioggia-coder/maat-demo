// CORE-003 : le moteur méthodologique (M01–M08), ses trois boucles, et l'expérimentation personnelle (M07–M08).
import { useState } from 'react'
import { core, libelleType } from '../core'
import { AUJOURDHUI, useEtat } from '../etat'
import { decider } from '../domain/acces'
import { experimentationAutorisee, integrerAuManuel, type ElementManuel } from '../domain/methode'
import { Fictif, Pastille, Section, type Mode } from '../ui/commun'

const date = (d: string) => new Date(d).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })

/** Où chaque opération se voit dans la démonstration (correspondance proposée par Claude). */
const OU: Record<string, { ecrans: [string, string][]; mode: Mode }> = {
  M01: { ecrans: [['seance', 'Séance'], ['entretien', 'Entretien vocal']], mode: 'simule' },
  M02: { ecrans: [['seance', 'Séance']], mode: 'mixte' },
  M03: { ecrans: [['memoire', 'Mémoire longitudinale']], mode: 'operationnel' },
  M04: { ecrans: [['synthese', 'Synthèse et hypothèses']], mode: 'mixte' },
  M05: { ecrans: [['regards', 'Regards croisés'], ['academy', 'Academy']], mode: 'mixte' },
  M06: { ecrans: [['synthese', 'Synthèse'], ['c1', 'Carrefour C1'], ['pro', 'Espace de la psychologue']], mode: 'mixte' },
  M07: { ecrans: [['experimentation', 'Expérimentation']], mode: 'operationnel' },
  M08: { ecrans: [['experimentation', 'Expérimentation'], ['manuel', 'Manuel'], ['reevaluation', 'Réévaluation']], mode: 'mixte' },
}

/** CORE-003, annexe B : les 12 maillons de la chaîne à montrer le 11 décembre. */
const ANNEXE_B: { texte: string; ecran: string; mode: Mode }[] = [
  { texte: 'L’expression d’une expérience fictive', ecran: 'seance', mode: 'simule' },
  { texte: 'Sa qualification épistémologique', ecran: 'seance', mode: 'operationnel' },
  { texte: 'La recherche d’éléments antérieurs fictifs', ecran: 'memoire', mode: 'operationnel' },
  { texte: 'La construction de plusieurs hypothèses', ecran: 'synthese', mode: 'mixte' },
  { texte: 'L’intervention d’un agent spécialisé', ecran: 'regards', mode: 'simule' },
  { texte: 'La proposition d’un module de formation', ecran: 'seance', mode: 'operationnel' },
  { texte: 'La production d’une synthèse argumentée', ecran: 'synthese', mode: 'simule' },
  { texte: 'L’appropriation de certaines productions par le participant', ecran: 'synthese', mode: 'operationnel' },
  { texte: 'La préparation d’un carrefour clinique', ecran: 'c1', mode: 'operationnel' },
  { texte: 'Une validation thérapeutique explicitement simulée', ecran: 'pvt', mode: 'simule' },
  { texte: 'Une expérimentation personnelle fictive', ecran: 'experimentation', mode: 'operationnel' },
  { texte: 'L’actualisation du manuel personnel', ecran: 'manuel', mode: 'operationnel' },
]

const TITRE_ECRAN: Record<string, string> = {
  seance: 'Séance', memoire: 'Mémoire', synthese: 'Synthèse', regards: 'Regards croisés', c1: 'Carrefour C1',
  pvt: 'Validation (PVT)', experimentation: 'Expérimentation', manuel: 'Manuel', academy: 'Academy',
}

const NATURES: Record<string, string> = { exploratoire: 'exploratoire', formatif: 'formatif', experientiel: 'expérientiel', therapeutique: 'thérapeutique' }

export function Moteur({ aller }: { aller: (id: string) => void }) {
  const m = core.methodo
  const b = (id: string) => m.boucles.find((x) => x.id === id)!
  return (
    <>
      <p className="chapeau">Le moteur de MAAT, tel que le décrit CORE-003 V0.1.0 (proposé, non validé scientifiquement,
        cliniquement ni juridiquement) : huit opérations qui se répètent sans ordre imposé, et trois boucles qui avancent
        chacune selon sa propre logique.</p>

      <Section titre="Trois boucles distinctes" note="Présentation du référentiel ; les écrans liés montrent où chaque boucle se joue dans la démonstration">
        <div className="grille3 boucles">
          <div className="tuile boucle-formative">
            <h4>{b('formative').libelle}</h4>
            <p className="petit">{b('formative').finalite} · acteurs : sujet, agent Formateur</p>
            <ol className="chaine">{b('formative').chaine.map((x) => <li key={x}>{x}</li>)}</ol>
            <p className="petit">Ici : une difficulté de méthode repérée en séance renvoie au module 1 de l'Academy.</p>
            <button className="lien" onClick={() => aller('academy')}>Voir l'Academy →</button>
          </div>
          <div className="tuile boucle-epistemologique">
            <h4>{b('epistemologique').libelle}</h4>
            <p className="petit">{b('epistemologique').finalite} · acteurs : sujet, agents IA</p>
            <ol className="chaine">{m.operations.map((o) => <li key={o.id}><strong>{o.id}</strong> {o.libelle}</li>)}</ol>
            <p className="petit">Les agents proposent ; le sujet décide de ce qu'il retient (R03).</p>
          </div>
          <div className="tuile boucle-clinique">
            <h4>{b('clinique').libelle}</h4>
            <p className="petit">{b('clinique').finalite} · acteurs : sujet, psychologue, superviseur</p>
            <ol className="chaine">{m.carrefours.map((c: { id: string; libelle: string }) => <li key={c.id}><strong>{c.id}</strong> {c.libelle}</li>)}</ol>
            <p className="petit">{b('clinique').note}</p>
            <button className="lien" onClick={() => aller('pro')}>Voir ce que fait la psychologue →</button>
          </div>
        </div>
        <div className="encadre">
          <strong>La psychologue ne contrôle pas l'IA : elle conduit sa propre boucle.</strong> Elle peut demander des
          précisions, introduire des éléments que l'IA n'a pas vus, contester une analyse, réorienter le travail,
          identifier des risques, demander une réévaluation — et ce qu'elle apporte relance la boucle épistémologique du sujet.
          <span className="petit"> (CORE-003 § 11.2 ; représentation du moteur transmise par Joseph le 10/12.)</span>
        </div>
        <p className="petit">Ce qui relie les boucles : une difficulté de méthode passe de la boucle épistémologique à la boucle
          formative ; un dossier de carrefour, choisi par le sujet, passe à la boucle clinique ; ce que la psychologue
          introduit revient au sujet comme matière à examiner, jamais comme conclusion imposée.</p>
      </Section>

      <Section titre="Les huit opérations (M01–M08)" note="Le cycle est récursif : on peut revenir à n'importe quelle opération (R05)">
        <div className="table-defile">
          <table className="tableau">
            <thead><tr><th>Opération</th><th>Ce qu'elle produit</th><th>Niveau</th><th>Dans la démonstration</th></tr></thead>
            <tbody>
              {m.operations.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.id}</strong> {o.libelle}</td>
                  <td className="petit">{o.objectif}</td>
                  <td>{o.niveau ?? '—'}</td>
                  <td>{OU[o.id].ecrans.map(([id, t], k) => <span key={id}>{k > 0 && ' · '}<button className="lien" onClick={() => aller(id)}>{t}</button></span>)} <Pastille mode={OU[o.id].mode} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section titre="La chaîne du 11 décembre (CORE-003, annexe B)" note="Chaque maillon renvoie à l'écran qui le montre, avec son mode réel">
        <ol className="annexe-b">
          {ANNEXE_B.map((x) => (
            <li key={x.texte}>{x.texte} — <button className="lien" onClick={() => aller(x.ecran)}>{TITRE_ECRAN[x.ecran]}</button> <Pastille mode={x.mode} /></li>
          ))}
        </ol>
      </Section>

      <Section titre="Objectifs de Camille (CORE-003 § 21)" mode="simule">
        <ul>{core.cas.objectifs.map((o) => <li key={o.id}><strong>{o.id}</strong> ({NATURES[o.nature] ?? o.nature}) {o.texte} <span className="petit">— origine : {o.origine} · {o.statut}</span></li>)}</ul>
        <p className="petit">Un objectif thérapeutique se définit avec la psychologue, jamais par l'IA.</p>
      </Section>
    </>
  )
}

export function Experimentation() {
  const x = core.cas.experimentation
  const { etat, maj, tracer } = useEtat()
  const [texte, setTexte] = useState('')
  const [indicateur, setIndicateur] = useState<string>(x.indicateurs[0])
  const [refus, setRefus] = useState<string | null>(null)
  const ajoutees = etat.x1Observations.length - x.observations.length
  const choisir = (par?: 'sujet') => {
    const d = experimentationAutorisee({ risque: 'faible', proposeePar: 'ia', choisiePar: par })
    if (!d.ok) { setRefus(`Refusé — ${d.raison}.`); return }
    setRefus(null)
    maj({ x1Choisie: true })
    tracer({ qui: 'Camille (participante fictive)', action: 'a choisi', objet: `expérimentation ${x.id}`, finalite: 'fonctionnement' })
  }
  return (
    <>
      <Section titre={`Fiche d'expérimentation ${x.id} (M07)`} mode="operationnel"
        note="Contenu fictif d'après CORE-003, annexe A ; le choix, les observations et l'arrêt fonctionnent réellement">
        <p><Fictif>Cas fictif</Fictif></p>
        <dl className="fiche">
          <dt>Hypothèse examinée</dt><dd>{x.hypothese}</dd>
          <dt>Objectif</dt><dd>{x.objectif}</dd>
          <dt>Action</dt><dd>{x.action}</dd>
          <dt>Conditions</dt><dd>{x.conditions}</dd>
          <dt>Indicateurs</dt><dd>{x.indicateurs.join(' · ')}</dd>
          <dt>Limites</dt><dd>{x.limites}</dd>
          <dt>Critères d'interruption</dt><dd>{x.criteres_interruption}</dd>
          <dt>Réexamen</dt><dd>{date(x.date_reexamen)}</dd>
          <dt>Origine</dt><dd>{x.prescrite_par}</dd>
        </dl>
        {!etat.x1Choisie ? (
          <div className="boutons">
            <button className="bouton" onClick={() => choisir('sujet')}>Camille choisit cette expérimentation</button>
            <button className="bouton secondaire" onClick={() => choisir()}>L'agent la lance lui-même</button>
          </div>
        ) : <p className="ok">Choisie par Camille. L'IA l'avait seulement proposée (CORE-003 § 12).</p>}
        {refus && <p className="attention">{refus}</p>}
      </Section>

      {etat.x1Choisie && (
        <Section titre="Observations" mode="operationnel">
          <ul>{etat.x1Observations.map((o, i) => <li key={i}>{date(o.date)} · <em>{o.indicateur}</em> — {o.texte}</li>)}</ul>
          {etat.x1Arret ? <p className="attention">Expérimentation arrêtée par Camille. Rien n'est perdu ; rien n'est conclu à sa place (R13).
            <button className="lien" onClick={() => maj({ x1Arret: false })}>Reprendre</button></p> : (
            <div className="formulaire">
              <label>Indicateur <select value={indicateur} onChange={(e) => setIndicateur(e.target.value)}>{x.indicateurs.map((i: string) => <option key={i}>{i}</option>)}</select></label>
              <label>Observation (fictive) <textarea rows={2} value={texte} onChange={(e) => setTexte(e.target.value)} /></label>
              <div className="boutons">
                <button className="bouton" disabled={!texte.trim()} onClick={() => {
                  maj({ x1Observations: [...etat.x1Observations, { date: AUJOURDHUI, indicateur, texte: texte.trim() }] }); setTexte('')
                }}>Noter</button>
                <button className="bouton secondaire" onClick={() => maj({ x1Arret: true })}>Arrêter l'expérimentation</button>
              </div>
              {ajoutees > 0 && <p className="petit">{ajoutees} observation(s) notée(s) pendant cette démonstration.</p>}
            </div>
          )}
        </Section>
      )}

      {etat.x1Choisie && (
        <Section titre="Évaluation (M08) — ce que Camille retient" mode="operationnel"
          note="Les propositions sont préécrites ; la décision de Camille est réelle et alimente le manuel">
          <p className="petit">L'IA propose une lecture des observations. Rien n'entre au manuel sans la décision de Camille (R03, CA10).</p>
          <ul className="entrees">
            {x.evaluation.map((e: { id: string; type: string; texte: string }) => {
              const v = etat.x1Eval[e.id]
              const choisir = (c: 'retenu' | 'nuance' | 'non') => maj({ x1Eval: { ...etat.x1Eval, [e.id]: c } })
              return (
                <li key={e.id} className={v === 'non' ? 'refusee' : v ? 'acceptee' : ''}>
                  <span className={`type type-${e.type}`}>{libelleType(e.type)}</span> {e.texte}
                  <span className="actions">
                    <button onClick={() => choisir('retenu')} aria-pressed={v === 'retenu'}>Retenir</button>
                    <button onClick={() => choisir('nuance')} aria-pressed={v === 'nuance'}>Retenir en nuançant</button>
                    <button onClick={() => choisir('non')} aria-pressed={v === 'non'}>Ne pas retenir</button>
                  </span>
                </li>
              )
            })}
          </ul>
          <p className="petit">Effet proposé sur les hypothèses : {x.effet_sur_hypotheses} Cette distinction enrichit l'analyse sans résoudre
            toutes les difficultés (annexe A, M08).</p>
        </Section>
      )}
    </>
  )
}

/** Éléments du manuel issus de X1 : passent par integrerAuManuel (refus d'une intégration silencieuse). */
export function elementsX1(evalX1: Record<string, string>): ElementManuel[] {
  let manuel: ElementManuel[] = []
  for (const e of core.cas.experimentation.evaluation as { id: string; texte: string }[]) {
    const v = evalX1[e.id]
    if (v === 'retenu' || v === 'nuance')
      manuel = integrerAuManuel(manuel, { id: e.id, texte: e.texte, origine: 'ia', decisionSujet: { le: AUJOURDHUI, choix: v === 'retenu' ? 'retenu' : 'nuancé' } })
  }
  return manuel
}

/** CORE-003 § 11.2 : la boucle clinique propre de la psychologue, au-delà de valider. */
export function BoucleClinique() {
  const { etat, maj, tracer } = useEtat()
  const psy = core.cas.psychologue.nom
  const ok = decider('psychologue', 'analyses', { ...etat, aujourdhui: AUJOURDHUI }).acces === 'oui' && etat.c1 === 'partage'
  return (
    <Section titre="Boucle clinique — vos propres actions" mode="mixte"
      note="Textes préécrits et fictifs ; l'enregistrement et la trace fonctionnent réellement">
      <p className="petit">Vous n'êtes pas là pour contrôler ce que l'IA a produit : vous menez votre propre examen. Chaque action
        reste attribuée à vous, distincte des productions de l'IA, et revient à Camille comme matière à examiner.</p>
      {!ok ? <p className="petit">Disponible quand Camille a partagé le dossier du carrefour et que le partage est actif.</p> : (
        <ul className="entrees">
          {core.cas.actions_cliniques.map((a, i) => (
            <li key={a.action} className={etat.actionsCliniques[i] ? 'acceptee' : ''}>
              <strong>{a.action}</strong> <Fictif>fictif</Fictif> {a.texte}
              <span className="actions">
                <button disabled={!!etat.actionsCliniques[i]} onClick={() => {
                  maj({ actionsCliniques: { ...etat.actionsCliniques, [i]: AUJOURDHUI } })
                  tracer({ qui: psy, action: 'a enregistré', objet: `revue clinique — ${a.action.replace(/\.$/, '').toLowerCase()}`, finalite: 'accompagnement' })
                }}>{etat.actionsCliniques[i] ? 'Enregistré' : 'Enregistrer'}</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="petit">Formuler un avis thérapeutique (N4) se fait dans l'écran « Validation (PVT) ».</p>
    </Section>
  )
}
