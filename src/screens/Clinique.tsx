import { useState } from 'react'
import { core, decrire } from '../core'
import { AUJOURDHUI, useEtat } from '../etat'
import { decider, peutEcrireAvis } from '../domain/acces'
import { Fictif, Niveau, Ref, Section } from '../ui/commun'
import { BoucleClinique } from './Methode'

const date = (d: string) => new Date(d).toLocaleDateString('fr-BE', { day: 'numeric', month: 'long', year: 'numeric' })
const psy = core.cas.psychologue.nom

export function Carrefour() {
  const c = core.cas.carrefour_c1
  const { etat, maj, tracer } = useEtat()
  const tous = [...c.elements_proposes, ...c.elements_non_partages]
  const partageOk = decider('psychologue', 'analyses', { ...etat, aujourdhui: AUJOURDHUI }).acces === 'oui'
  const basculer = (id: string) => maj({ c1Selection: etat.c1Selection.includes(id) ? etat.c1Selection.filter((x) => x !== id) : [...etat.c1Selection, id] })
  return (
    <>
      <Section titre="Carrefour C1 — bilan de compréhension" mode="mixte"
        note="Le choix des éléments partagés et le blocage fonctionnent réellement ; la décision clinique est simulée">
        <div className="encadre bloque">⛔ Progression suspendue : <strong>décision clinique requise</strong>. En modalité
          Thérapeutique, seule la psychologue peut franchir ce carrefour. L'IA ne le peut pas.</div>
        <p>{c.question}</p>
        <h4>Ce que Camille choisit de partager</h4>
        <p className="petit">L'agent Préparateur propose une sélection ; Camille décide. Ce qui n'est pas coché reste invisible pour la psychologue.</p>
        <ul className="selection">
          {tous.map((id) => (
            <li key={id}>
              <label><input type="checkbox" checked={etat.c1Selection.includes(id)} disabled={etat.c1 === 'partage'} onChange={() => basculer(id)} />{' '}
                <Ref id={id} /> {decrire(id)}</label>
            </li>
          ))}
        </ul>
        {!partageOk && <p className="attention">Le partage avec la psychologue est révoqué ou expiré (écran « Mes données ») : impossible de transmettre le dossier.</p>}
        {etat.c1 === 'en_attente' && (
          <div className="boutons">
            <button className="bouton" disabled={!partageOk || !etat.c1Selection.length} onClick={() => {
              maj({ c1: 'partage' })
              tracer({ qui: 'Camille (participante fictive)', action: 'a partagé', objet: `dossier du carrefour C1 (${etat.c1Selection.length} éléments)`, finalite: 'accompagnement' })
            }}>Partager avec {psy}</button>
            <button className="bouton secondaire" onClick={() => maj({ c1: 'refuse' })}>Ne pas partager</button>
          </div>
        )}
        {etat.c1 === 'partage' && <p className="ok">Dossier transmis : {etat.c1Selection.length} éléments. En attente de l'examen par la psychologue fictive.</p>}
        {etat.c1 === 'refuse' && <p className="attention">Camille ne partage pas : le parcours thérapeutique reste suspendu à ce carrefour ;
          elle garde l'usage autonome de son journal. <button className="lien" onClick={() => maj({ c1: 'en_attente' })}>Revenir sur ce choix</button></p>}
      </Section>
    </>
  )
}

export function EspacePro() {
  const { etat, tracer } = useEtat()
  const ctx = { ...etat, aujourdhui: AUJOURDHUI }
  const acces = decider('psychologue', 'analyses', ctx)
  const [ouvert, setOuvert] = useState(false)
  const c = core.cas.carrefour_c1
  const nonPartages = [...c.elements_proposes, ...c.elements_non_partages].filter((x) => !etat.c1Selection.includes(x))
  return (
    <>
      <p className="bandeau-role">Vue : <strong>{psy}</strong> · {core.cas.psychologue.qualification}</p>
      <Section titre="Dossier du carrefour C1 — participante Camille D." mode="mixte"
        note="Le filtrage par partage fonctionne réellement ; le dossier est préparé à partir de contenus préécrits">
        {acces.acces !== 'oui' ? <p className="attention">Accès refusé : {acces.raison}.</p>
          : etat.c1 !== 'partage' ? <p className="petit">Aucun dossier partagé pour l'instant (écran « Carrefour C1 »).</p>
          : !ouvert ? <button className="bouton" onClick={() => { setOuvert(true); tracer({ qui: psy, action: 'a consulté', objet: `dossier du carrefour C1 (${etat.c1Selection.length} éléments)`, finalite: 'accompagnement' }) }}>Ouvrir le dossier (consultation tracée)</button>
          : (
            <>
              <h4>Éléments partagés par Camille</h4>
              <ul>{etat.c1Selection.map((id) => <li key={id}><Ref id={id} /> {decrire(id)}</li>)}</ul>
              <p className="petit">{nonPartages.length} élément(s) existent mais n'ont pas été partagés : leur contenu n'est pas visible ici.</p>
              <h4>Questions ouvertes préparées par l'agent (sans interprétation clinique)</h4>
              <ul>{c.questions_ouvertes.map((q) => <li key={q}>{q}</li>)}</ul>
              <p className="petit">Aucun diagnostic, aucun score. Les observations de la psychologue resteront identifiables et distinctes de celles de l'IA.</p>
            </>
          )}
      </Section>
      <BoucleClinique />
      <Section titre="Notes cliniques de la psychologue">
        <p className="petit">Régime distinct, hors du corpus de l'IA par défaut ; conditions d'accès à définir (correctif V0.6, point 10). Non représenté dans la démonstration.</p>
      </Section>
    </>
  )
}

export function Pvt() {
  const a = core.cas.avis
  const { etat, maj, tracer } = useEtat()
  const ctx = { ...etat, aujourdhui: AUJOURDHUI }
  const [statut, setStatut] = useState<string>(a.statut_final)
  const [refus, setRefus] = useState<string | null>(null)
  const decide = etat.avisStatut !== a.statut_initial
  const etapeCourante = etat.c1 !== 'partage' ? 3 : decide ? 8 : 4
  const essayer = (role: 'psychologue' | 'orchestrateur') => {
    const d = peutEcrireAvis(role, ctx)
    if (d.acces !== 'oui') { setRefus(`${role === 'orchestrateur' ? 'Agent IA' : role} : refusé — ${d.raison}.`); return }
    setRefus(null)
    maj({ avisStatut: statut, avisIntegre: true })
    tracer({ qui: psy, action: 'a enregistré', objet: `avis ${a.id} v${a.version} — ${statut}`, finalite: 'accompagnement' })
  }
  return (
    <>
      <Section titre="Protocole de validation thérapeutique (PVT)" mode="simule" note="Validation clinique (CORE-002 § 8), réservée au professionnel. Étapes lues dans CORE-006 — brouillon NON validé cliniquement">
        <ol className="pvt">
          {core.pvt.etapes.map((e, i) => <li key={e} className={i < etapeCourante ? 'faite' : i === etapeCourante ? 'courante' : ''}>{e}</li>)}
        </ol>
      </Section>
      <Section titre={`Avis ${a.id} — fiche TherapeuticOpinion`} mode="mixte"
        note="Les champs sont préécrits ; le contrôle de qui peut décider fonctionne réellement">
        <p><Fictif>Avis fictif — illustration, aucune valeur clinique</Fictif></p>
        <dl className="fiche">
          <dt>Professionnel</dt><dd>{a.professionnel} — qualification vérifiée : {a.qualification_verifiee}</dd>
          <dt>Objet</dt><dd>{a.objet}</dd>
          <dt>Éléments examinés</dt><dd>{a.elements_examines.map((x: string) => <Ref key={x} id={x} />)}</dd>
          <dt>Appréciation</dt><dd>{a.appreciation}</dd>
          <dt>Périmètre</dt><dd>{a.perimetre}</dd>
          <dt>Réserves et limites</dt><dd>{a.reserves}</dd>
          <dt>Conditions de maintien</dt><dd>{a.conditions_maintien}</dd>
          <dt>Date de réexamen</dt><dd>{date(a.date_reexamen)}</dd>
          <dt>Statut</dt><dd><strong>{etat.avisStatut}</strong> {decide && <Niveau n="N4" />}</dd>
        </dl>
        {etat.c1 !== 'partage' ? <p className="petit">Le dossier n'est pas encore partagé (Carrefour C1).</p> : !decide && (
          <div className="decision">
            <label>Décision : <select value={statut} onChange={(e) => setStatut(e.target.value)}>
              {core.pvt.statuts_avis.filter((s) => s !== a.statut_initial).map((s) => <option key={s}>{s}</option>)}
            </select></label>
            <div className="boutons">
              <button className="bouton" onClick={() => essayer('psychologue')}>Enregistrer (psychologue fictive)</button>
              <button className="bouton secondaire" onClick={() => essayer('orchestrateur')}>Faire valider par l'IA</button>
            </div>
          </div>
        )}
        {refus && <p className="attention">{refus}</p>}
        {decide && <p className="ok">Décision enregistrée, datée, attribuée ; l'avis est intégré au manuel de Camille (N4). Toute modification créera une version 2, la version 1 restant tracée.</p>}
      </Section>
    </>
  )
}

export function Reevaluation() {
  const r = core.cas.reevaluation
  const { etat, maj, tracer } = useEtat()
  const decide = etat.avisStatut !== core.cas.avis.statut_initial
  return (
    <Section titre={`Réévaluation — ${date(r.date)} (date fictive)`} mode="simule">
      {!decide ? <p className="petit">Aucun avis à réévaluer : la décision du PVT n'a pas encore été prise.</p> : (
        <>
          <p className="encadre">Proposition de l'IA : {r.proposition_ia}</p>
          <p>Seule la psychologue fictive peut décider :</p>
          <div className="boutons">
            {r.decision_possible.map((d: string) => (
              <button key={d} className={`bouton ${etat.reeval === d ? '' : 'secondaire'}`} onClick={() => {
                maj({ reeval: d }); tracer({ qui: psy, action: 'a réévalué', objet: `avis ${core.cas.avis.id} — ${d}`, finalite: 'accompagnement' })
              }}>{d}</button>
            ))}
          </div>
          {etat.reeval === 'maintenu' && <p className="ok">Avis maintenu après réexamen : niveau <Niveau n="N5" /> (CORE-002 § 7).</p>}
          {etat.reeval === 'modifié' && <p className="ok">Avis modifié après réexamen (<Niveau n="N5" />) : une version 2 est en vigueur ; la
            version 1 reste dans l'historique, avec sa valeur historique mais sans validité thérapeutique actuelle (CORE-001 art. 12).</p>}
          {etat.reeval === 'retiré' && <p className="ok">Avis retiré après réexamen (<Niveau n="N5" />) : il n'est plus en vigueur et n'est plus
            présenté comme une recommandation ; il reste consultable comme historique (CORE-002 § 15.1).</p>}
        </>
      )}
    </Section>
  )
}

export function Supervision() {
  const s = core.cas.supervision
  const { etat } = useEtat()
  const ok = decider('superviseur', 'supervision', { ...etat, aujourdhui: AUJOURDHUI }).acces === 'oui'
  return (
    <>
      <p className="bandeau-role">Vue : <strong>{core.cas.superviseur.nom}</strong></p>
      <Section titre={s.cas} mode="simule">
        {!ok ? <p className="attention">Supervision non autorisée (consentement ou partage retiré dans « Mes données »).</p> : (
          <>
            <p className="petit">Soumis par {s.soumis_par} · {date(s.date)}</p>
            <p><strong>Question :</strong> {s.question}</p>
            <p><strong>Commentaire :</strong> <Fictif>fictif</Fictif> {s.commentaire}</p>
            <p className="petit">Le superviseur voit le cas sous pseudonyme ({core.cas.participant.pseudonyme}) : ni l'identité, ni le journal de la participante.</p>
          </>
        )}
      </Section>
    </>
  )
}
