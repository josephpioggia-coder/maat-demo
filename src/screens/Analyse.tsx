import { useMemo, useState } from 'react'
import { core, definitionType, lib, libelleType, systemeValidation, versionReferentiel } from '../core'
import { AUJOURDHUI, useEtat } from '../etat'
import { decider } from '../domain/acces'
import { preparerTransmission, rechercher } from '../domain/corpus'
import { Fictif, Niveau, Pastille, Ref, Section } from '../ui/commun'
import { elementsX1 } from './Methode'

const date = (d: string) => new Date(d).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short', year: 'numeric' })

export function Seance() {
  const s = core.cas.seance
  const { etat, maj, tracer } = useEtat()
  const n = Math.min(etat.seanceEtape, s.messages.length)
  const fini = n >= s.messages.length
  return (
    <>
      <Section titre="Séance d'auto-analyse — analyse d'une situation" mode="simule"
        note="Dialogue préécrit (mode scénario). L'IA en direct n'est pas branchée : elle demanderait une clé d'API, donc une dépense non autorisée.">
        <p className="petit">Traçabilité (CORE-002 § 14) — agent : Accompagnateur ({s.agent}) · protocole {s.protocole} · modèle : aucun
          (scénario préécrit) · référentiel {versionReferentiel()} · source : <Ref id={s.source} /></p>
        <div className="fil">
          {s.messages.slice(0, n).map((m, i) => (
            <div key={i} className={`bulle ${m.de}`}>
              <span className="auteur">{m.de === 'agent' ? 'Accompagnateur (IA)' : 'Camille (fictive)'}</span>
              <p>{m.texte}</p>
            </div>
          ))}
        </div>
        {etat.seanceSuspendue ? (
          <p className="attention">Séance suspendue par Camille à l'étape {n}. Rien n'est perdu ; rien ne sera conclu à sa place (CORE-003 R13).{' '}
            <button className="lien" onClick={() => { maj({ seanceSuspendue: false }); tracer({ qui: 'Camille (participante fictive)', action: 'a repris', objet: `séance, étape ${n}`, finalite: 'fonctionnement' }) }}>Reprendre</button></p>
        ) : <>
        {!fini && <button className="bouton" onClick={() => {
          if (n === 2) tracer({ qui: 'Orchestrateur MAAT', action: 'a recherché', objet: 'journal, thème « amitié », 5 entrées lues, 3 extraits transmis au modèle', finalite: 'analyse_ia' })
          maj({ seanceEtape: n + 1 })
        }}>Suite du dialogue ({n}/{s.messages.length})</button>}
        {fini && <button className="bouton secondaire" onClick={() => maj({ seanceEtape: 2 })}>Rejouer la séance</button>}
        {' '}<button className="bouton secondaire" onClick={() => { maj({ seanceSuspendue: true }); tracer({ qui: 'Camille (participante fictive)', action: 'a suspendu', objet: `séance, étape ${n}`, finalite: 'fonctionnement' }) }}>Suspendre la séance</button>
        </>}
      </Section>
      {n >= 4 && (
        <Section titre="Ce que l'agent propose de classer" mode="operationnel"
          note="Le classement est préécrit ; accepter ou refuser fonctionne réellement et alimente le manuel personnel">
          <p className="petit">L'IA propose ; Camille accepte ou refuse chaque élément. Rien n'entre dans son manuel sans elle.</p>
          <ul className="entrees">
            {s.entrees.map((e) => {
              const d = etat.entrees[e.id]
              return (
                <li key={e.id} className={d ?? ''}>
                  <span className={`type type-${e.type}`} title={definitionType(e.type)}>{libelleType(e.type)}</span> {e.texte} <Niveau n={e.niveau} /> <Ref id={e.source} />
                  <span className="actions">
                    <button onClick={() => maj({ entrees: { ...etat.entrees, [e.id]: 'acceptee' } })} aria-pressed={d === 'acceptee'}>Accepter</button>
                    <button onClick={() => maj({ entrees: { ...etat.entrees, [e.id]: 'refusee' } })} aria-pressed={d === 'refusee'}>Refuser</button>
                  </span>
                </li>
              )
            })}
          </ul>
          {s.entrees.some((e) => e.type === 'E07') && (
            <p className="encadre">« Elle se fiche de moi » est classé <strong>E07 — Interprétation</strong> : une intention prêtée à
              un tiers n'est jamais présentée comme établie (CORE-002 § 11 ; CORE-001 art. 5).</p>
          )}
        </Section>
      )}
      {n >= 4 && s.difficulte_methodologique && (
        <Section titre="Difficulté de méthode repérée — boucle formative" mode="operationnel"
          note="Le repérage est préécrit ; le choix de Camille est réel">
          <p><strong>{s.difficulte_methodologique.constat}</strong></p>
          <p>{s.difficulte_methodologique.proposition}</p>
          {etat.difficulte === 'non_vue' ? (
            <div className="boutons">
              <button className="bouton" onClick={() => { maj({ difficulte: 'maintenant' }); location.hash = 'academy' }}>Suivre le module maintenant</button>
              <button className="bouton secondaire" onClick={() => maj({ difficulte: 'plus_tard' })}>Plus tard</button>
              <button className="bouton secondaire" onClick={() => maj({ difficulte: 'non' })}>Non merci</button>
            </div>
          ) : <p className="petit">Choix de Camille : {etat.difficulte === 'maintenant' ? 'suivre le module' : etat.difficulte === 'plus_tard' ? 'plus tard' : 'ne pas le suivre'} · <button className="lien" onClick={() => maj({ difficulte: 'non_vue' })}>changer</button></p>}
        </Section>
      )}
      <CeQueLIALu />
    </>
  )
}

function CeQueLIALu() {
  const { tracer } = useEtat()
  const lues = rechercher(core.cas.journal, { themes: ['amitie'] })
  const t = preparerTransmission(lues, 3, 120)
  const total = core.cas.journal.length
  const autres = core.cas.journal.filter((e) => !t.transmises.some((x) => x.id === e.id))
  const [signalees, setSignalees] = useState<string[]>([])
  const [choix, setChoix] = useState('')
  const [contestee, setContestee] = useState(false)
  return (
    <Section titre="Ce que l'IA a lu pour cette séance" mode="operationnel"
      note="Calcul réel : sélection des entrées pertinentes et des extraits qui partiraient vers le modèle (CORE-002 § 13)">
      <p>L'orchestrateur a accès à tout le corpus que Camille a autorisé ; il <strong>lit</strong> {t.lues} entrées
        pertinentes (thème « amitié ») et n'en <strong>transmet</strong> au fournisseur du modèle que {t.transmises.length}{' '}
        extraits ({t.caracteres} caractères), sous pseudonyme <code>{core.cas.participant.pseudonyme}</code>.</p>
      <p className="encadre petit">Sources effectivement mobilisées : <strong>{t.transmises.length} sur {total}</strong> entrées du
        journal. L'IA n'a pas examiné l'intégralité du corpus et ne doit jamais le prétendre (CORE-002 § 13.2).</p>
      <ul>{t.transmises.map((x) => <li key={x.id}><Ref id={x.id} /> {date(x.date)} — « {x.extrait} »</li>)}</ul>
      <div className="controle-sources">
        <p className="petit"><strong>Votre contrôle sur la sélection</strong> (CORE-002 § 13.2 ; CORE-001 art. 18)</p>
        <label className="petit">Signaler une source omise :{' '}
          <select value={choix} onChange={(e) => setChoix(e.target.value)} aria-label="Source omise">
            <option value="">— choisir une entrée du journal —</option>
            {autres.filter((e) => !signalees.includes(e.id)).map((e) => <option key={e.id} value={e.id}>{e.id} — {e.texte.slice(0, 50)}…</option>)}
          </select>
        </label>{' '}
        <button className="bouton secondaire" disabled={!choix} onClick={() => {
          setSignalees([...signalees, choix])
          tracer({ qui: 'Camille D. (fictive)', action: 'a signalé une source omise', objet: choix, finalite: 'analyse_ia' })
          setChoix('')
        }}>Signaler</button>{' '}
        <button className="bouton secondaire" onClick={() => {
          setContestee(true)
          tracer({ qui: 'Camille D. (fictive)', action: 'a contesté la sélection des sources', objet: 'séance du jour', finalite: 'analyse_ia' })
        }} disabled={contestee}>Contester la sélection</button>
        {signalees.length > 0 && <p className="petit">Sources signalées, à intégrer à la prochaine analyse : {signalees.map((x) => <Ref key={x} id={x} />)}
          {' '}<span className="pastille simule">Simulé : la nouvelle analyse n'est pas relancée</span></p>}
        {contestee && <p className="petit">Contestation enregistrée dans le journal des accès. Dans l'application cible, elle déclenche une
          recherche complémentaire et reste attachée à l'analyse.</p>}
      </div>
      <p className="petit">Conservation chez le fournisseur : nulle exigée dans l'application cible (à vérifier contrat par contrat,
        voir le dossier RGPD). Ici rien n'est envoyé : la démonstration fonctionne sans IA.</p>
    </Section>
  )
}

export function Memoire() {
  const j = core.cas.journal
  const themes = useMemo(() => [...new Set(j.flatMap((e) => e.themes))].sort(), [j])
  const personnes = useMemo(() => [...new Set(j.flatMap((e) => e.personnes))].sort(), [j])
  const [texte, setTexte] = useState('')
  const [theme, setTheme] = useState('')
  const [personne, setPersonne] = useState('')
  const [du, setDu] = useState('')
  const [au, setAu] = useState('')
  const [rap, setRap] = useState<string | null>(null)
  const { etat } = useEtat()
  const r = rechercher(j, { texte, themes: theme ? [theme] : [], personnes: personne ? [personne] : [], du, au })
  const surlignees = new Set(core.cas.rapprochements.find((x) => x.id === rap)?.sources ?? [])
  const iaAutorisee = decider('orchestrateur', 'journal', { ...etat, aujourdhui: AUJOURDHUI }).acces === 'oui'
  return (
    <>
      <p className="chapeau">Trois mois de journal fictif. La mémoire de MAAT n'est pas une suite de résumés : chaque
        rapprochement renvoie aux textes d'origine, que Camille peut relire, corriger ou supprimer.</p>
      <Section titre="Rapprochements proposés par l'orchestrateur" mode="simule"
        note="Contenu préécrit : il montre ce qu'une recherche sémantique et relationnelle produirait">
        {!iaAutorisee && <p className="attention">Camille a retiré son consentement à l'analyse par l'IA (écran « Mes données ») :
          aucun agent ne lit plus son corpus. Les rapprochements ne sont plus produits.</p>}
        {iaAutorisee && core.cas.rapprochements.map((x) => (
          <div key={x.id} className={`rapprochement ${rap === x.id ? 'actif' : ''}`}>
            <button className="lien" onClick={() => setRap(rap === x.id ? null : x.id)}><strong>{x.titre}</strong></button>
            <span className="petit"> · axes : {x.axes.map(lib).join(', ')}</span>
            <p>{x.texte}</p>
            <p className="petit">Sources : {x.sources.map((s) => <Ref key={s} id={s} />)}</p>
          </div>
        ))}
      </Section>
      <Section titre="Chercher dans le corpus" mode="operationnel">
        <div className="filtres">
          <input placeholder="Mots (accents ignorés)" value={texte} onChange={(e) => setTexte(e.target.value)} aria-label="Mots" />
          <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Thème">
            <option value="">Tous les thèmes</option>{themes.map((t) => <option key={t} value={t}>{lib(t)}</option>)}
          </select>
          <select value={personne} onChange={(e) => setPersonne(e.target.value)} aria-label="Personne">
            <option value="">Toutes les personnes</option>{personnes.map((t) => <option key={t} value={t}>{lib(t)}</option>)}
          </select>
          <label>du <input type="date" value={du} onChange={(e) => setDu(e.target.value)} /></label>
          <label>au <input type="date" value={au} onChange={(e) => setAu(e.target.value)} /></label>
        </div>
        <p className="petit">{r.length} entrée{r.length > 1 ? 's' : ''} sur {j.length} — ordre chronologique{rap ? ' · en surbrillance : sources du rapprochement choisi' : ''}</p>
        <ol className="chrono">
          {r.map((e) => (
            <li key={e.id} className={surlignees.has(e.id) ? 'surligne' : ''}>
              <span className="date">{date(e.date)}</span> <Ref id={e.id} />
              <p>{e.texte}</p>
              <p className="petit">{e.themes.map((t) => <span key={t} className="tag">{lib(t)}</span>)}</p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  )
}

export function Regards() {
  const lectures = [
    ['Systémique', 'La réciprocité se règle dans les échanges : une attente non dite ne peut pas être entendue par l’autre. Le 28/11 (J11) montre une règle qui change quand elle est dite.', 'Éclaire les interactions ; dit peu de l’histoire personnelle.'],
    ['Cognitive et comportementale', 'Une croyance (« on ne compte pas quand on aime », J06) peut guider des conduites (proposer avant qu’on demande) puis des émotions (déception). Le silence du 22/11 (J10) est une petite expérimentation.', 'Opérationnelle ; risque de réduire l’expérience à des schémas.'],
    ['Existentielle', 'Donner reste une valeur (J12) : la question n’est pas de cesser de donner, mais de choisir librement ce qu’on donne.', 'Éclaire le sens ; ne propose pas d’outil.'],
  ]
  return (
    <>
      <p className="chapeau">Trois lectures possibles de l'hypothèse <Ref id="H1" />. Ce sont des <strong>lectures</strong>,
        présentées avec leurs limites, jamais des avis cliniques.</p>
      <div className="grille3">
        {lectures.map(([t, l, lim]) => (
          <Section key={t} titre={`Lecture ${t.toLowerCase()}`} mode="simule"><p>{l}</p><p className="petit">Limites : {lim}</p></Section>
        ))}
      </div>
    </>
  )
}

export function Synthese() {
  const s = core.cas.synthese
  const { etat, maj } = useEtat()
  const blocs: [keyof typeof s, string][] = [['observe', 'Ce qui est observé'], ['ressenti', 'Ce qui est ressenti'], ['suppose', 'Ce qui est supposé'], ['a_explorer', 'À explorer']]
  return (
    <>
      <Section titre="Synthèse structurée — niveau N2–N3" mode="simule">
        <div className="grille2">
          {blocs.map(([k, t]) => <div key={k} className="tuile"><h4>{t}</h4><ul>{s[k].map((x) => <li key={x}>{x}</li>)}</ul></div>)}
        </div>
      </Section>
      <Section titre="Registre des hypothèses" mode="operationnel" note="Changer le statut fonctionne réellement (sur données fictives)">
        {core.cas.hypotheses.map((h) => (
          <div key={h.id} className="hypothese">
            <p><Ref id={h.id} /> <strong>{h.texte}</strong> <Niveau n={h.niveau} /></p>
            {h.dimensions?.length ? <p className="petit">Dimensions (CORE-003 § 14, indicatives) : {h.dimensions.map((c) => core.methodo.dimensions.liste.find((x) => x.code === c)?.libelle ?? c).join(' · ')}</p> : null}
            <p className="petit">Formulée le {date(h.formulee)} · origine : {h.origine}</p>
            <p>Soutiens : {h.soutiens.map((x) => <Ref key={x} id={x} />)}{' '}
              · Éléments contradictoires : {h.contradictions.length ? h.contradictions.map((x) => <Ref key={x} id={x} />) : 'aucun relevé'}</p>
            {h.audit && <p className="encadre petit"><strong>{systemeValidation('epistemologique').libelle}</strong> (Auditeur) : {h.audit}</p>}
            {h.commentaire_camille && <p className="petit">Commentaire de Camille : « {h.commentaire_camille} »</p>}
            <label className="petit">Statut :{' '}
              <select value={etat.hypStatuts[h.id] ?? h.statut} onChange={(e) => maj({ hypStatuts: { ...etat.hypStatuts, [h.id]: e.target.value } })}>
                {core.categories.statuts_epistemologiques.liste.map((x) => <option key={x.id}>{x.libelle}</option>)}
              </select>
            </label>
          </div>
        ))}
        <p className="petit">Statuts de CORE-002 § 6 : ils ne forment pas une échelle et ne sont jamais des validations cliniques. Une
          hypothèse « retenue provisoirement » reste une hypothèse (E08).</p>
      </Section>
    </>
  )
}

export function Manuel() {
  const { etat } = useEtat()
  const acceptees = core.cas.seance.entrees.filter((e) => etat.entrees[e.id] === 'acceptee')
  const retenues = core.cas.hypotheses.filter((h) => (etat.hypStatuts[h.id] ?? h.statut) === 'Retenu provisoirement')
  const a = core.cas.avis
  const avisVisible = etat.avisIntegre && etat.avisStatut !== a.statut_initial
  const x1 = elementsX1(etat.x1Eval)
  return (
    <>
      <p className="chapeau">Le manuel personnel de fonctionnement : ce que Camille a choisi de retenir, avec l'origine et
        le niveau de chaque élément. Il se construit à partir de ses décisions dans les autres écrans.</p>
      <Section titre="Éléments décrits (acceptés par Camille)" mode="operationnel">
        {acceptees.length ? <ul>{acceptees.map((e) => <li key={e.id}><span className={`type type-${e.type}`} title={definitionType(e.type)}>{libelleType(e.type)}</span> {e.texte} <Niveau n={e.niveau} /> <Ref id={e.source} /></li>)}</ul>
          : <p className="petit">Aucun élément accepté pour l'instant (écran « Séance »).</p>}
      </Section>
      <Section titre="Acquis provisoires" mode="operationnel">
        {retenues.length ? <ul>{retenues.map((h) => <li key={h.id}><Ref id={h.id} /> {h.texte} <Niveau n={h.niveau} /> <span className="petit">— révisable</span></li>)}</ul>
          : <p className="petit">Aucune hypothèse retenue provisoirement.</p>}
      </Section>
      <Section titre="Issu de l'expérimentation X1 (M08)" mode="operationnel">
        {x1.length ? <ul>{x1.map((e) => <li key={e.id}>{e.texte} <span className="petit">— {e.decisionSujet?.choix} par Camille, proposition de l'IA</span></li>)}</ul>
          : <p className="petit">Rien retenu pour l'instant (écran « Expérimentation »).</p>}
      </Section>
      <Section titre="Contribution clinique" mode="simule">
        {avisVisible ? (
          <div className="avis">
            <p><Niveau n="N4" /> <strong>{a.id} v{a.version}</strong> — {etat.avisStatut} · {a.professionnel} · {date(a.date)}</p>
            <p><Fictif>Avis fictif d'illustration</Fictif> {a.appreciation}</p>
            <p className="petit">Périmètre : {a.perimetre}</p>
            <p className="petit">Réserves : {a.reserves} · Réexamen : {date(a.date_reexamen)}</p>
            <p className="petit">🔒 Ni Camille ni l'IA ne peuvent modifier cet avis ; Camille peut choisir qu'il ne soit plus mobilisé par l'IA.</p>
            {etat.reeval && <p className="encadre">Réévaluation du {date(core.cas.reevaluation.date)} : avis <strong>{etat.reeval}</strong> (<Niveau n="N5" />).</p>}
            {etat.reeval === 'retiré' && <p className="attention">Avis historique — n'est plus en vigueur. Il aide à comprendre le parcours mais
              ne peut pas être présenté comme une recommandation actuelle (CORE-002 § 15.1).</p>}
            {etat.reeval === 'modifié' && <p className="attention">Version 1 historique — remplacée par la version 2 en vigueur (non rédigée dans la démonstration).</p>}
          </div>
        ) : <p className="petit">Aucun avis intégré. Il apparaîtra ici après la décision de la psychologue fictive (écran « Validation PVT »).</p>}
      </Section>
      <p className="petit"><Pastille mode="simule" /> Export du manuel (Word, PDF) prévu ; non construit dans la démonstration.</p>
    </>
  )
}
