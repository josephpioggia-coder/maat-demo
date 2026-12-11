import { useState } from 'react'
import { core } from '../core'
import { useEtat } from '../etat'
import { Fictif, Niveau, Pastille, Section, TexteDocument } from '../ui/commun'
import { QUI_FRANCHIT, TEXTES_CARREFOURS } from '../domain/carrefours'

export function Accueil({ aller }: { aller: (id: string) => void }) {
  return (
    <>
      <p className="chapeau">
        MAAT est un environnement méthodologique de connaissance de soi : une représentation structurée, argumentée et
        révisable de son propre fonctionnement. La personne reste souveraine dans l'interprétation de son expérience.
      </p>
      <Section titre="Trois modalités d'accès" mode="simule" note="Décision D23, proposée — non encore arrêtée">
        <div className="grille3">
          {core.parcours.modalites.map((m) => (
            <div key={m.id} className="tuile">
              <h4>{m.libelle}</h4>
              <p>{m.resume}</p>
              <p className="petit">Niveau maximal : <Niveau n={m.niveau_max} /> · Professionnel : {m.professionnel}</p>
            </div>
          ))}
        </div>
      </Section>
      <Section titre="Ce que MAAT n'est pas">
        <ul className="liste-non">
          <li>un psychologue virtuel ni un substitut à une psychothérapie ;</li>
          <li>une application de diagnostic ni un test de personnalité ;</li>
          <li>un chatbot qui conclut à votre place : l'IA propose, vous acceptez, modifiez ou refusez ;</li>
          <li>un dispositif cliniquement validé ou certifié conforme : ce prototype ne l'est pas.</li>
        </ul>
      </Section>
      <Section titre="Le fil de la démonstration">
        <p>Une participante fictive, <Fictif>Camille D.</Fictif>, suit le parcours : formation, auto-analyse
          accompagnée, mémoire longitudinale, carrefour clinique, espace de la psychologue fictive, validation, manuel
          personnel, supervision. Chaque fonction porte une pastille <Pastille mode="operationnel" /> ou{' '}
          <Pastille mode="simule" />.</p>
        <button className="bouton" onClick={() => aller('parcours')}>Commencer →</button>
      </Section>
    </>
  )
}

export function Parcours() {
  const { phases, carrefours } = core.parcours
  const [choix, setChoix] = useState<string | null>(null)
  const c = carrefours.find((x) => x.id === choix)
  return (
    <>
      <Section titre="Les six phases du parcours, non linéaires" note="Modèle de parcours lu dans MAAT Core (CORE-004)">
        <ol className="frise">
          {phases.map((p) => (
            <li key={p.n}><div className="phase"><strong>Phase {p.n}</strong><span>{p.libelle}</span></div></li>
          ))}
        </ol>
        <p className="petit">Les phases ne sont pas une progression obligatoire : plusieurs objectifs peuvent avancer en même temps
          (CORE-004, RP02 et RP03).</p>
      </Section>
      <Section titre="Carrefours cliniques C0 à C5 — à titre d'information" mode="simule"
        note="Non interactifs dans le prototype : ils ne déclenchent rien et ne recueillent aucune information">
        <p className="encadre petit"><Pastille mode="simule" /> Sur cette carte, les carrefours sont présentés pour information
          seulement : ils ne déclenchent rien et ne recueillent aucune information, ni du participant ni du professionnel. Ils
          ne concernent que la modalité Thérapeutique (accompagnée par un professionnel). Seul l'écran « Le carrefour C1 » en illustre la
          préparation, sur un scénario préécrit.</p>
        <div className="carrefours-info">
          {carrefours.map((car) => (
            <div key={car.id} className="carrefour-info">
              <button className={`carrefour ${choix === car.id ? 'actif' : ''}`} onClick={() => setChoix(car.id)}
                aria-label={`${car.id} — ${car.libelle} (information)`}>{car.id}</button>
              <span className="petit">{car.id === 'C0' ? 'avant le parcours' : `après la phase ${car.apres_phase}`}</span>
            </div>
          ))}
        </div>
        <p className="petit"><strong>Point ouvert (Q-MET-15) :</strong> C0 se situe avant le parcours, en préalable aux
          fonctionnalités cliniques, et ne concerne que la modalité Thérapeutique. CORE-004 le place dans la phase 1 (§ 11 :
          « avant l'activation des fonctionnalités cliniques ») et l'annexe A avant l'Appropriation : sa place exacte reste à
          préciser (CORE-006).</p>
        {c ? (
          <div className="encadre">
            <strong>{c.id} — {c.libelle}</strong>
            {TEXTES_CARREFOURS[c.id] ? (
              <>
                <p><strong>Finalité :</strong> {TEXTES_CARREFOURS[c.id].finalite}</p>
                <p><strong>Qui peut le franchir :</strong> {QUI_FRANCHIT}</p>
                <p><strong>Issues possibles :</strong></p>
                <ul>{TEXTES_CARREFOURS[c.id].issues.map((i) => <li key={i}>{i}</li>)}</ul>
                {TEXTES_CARREFOURS[c.id].remarque && <p>{TEXTES_CARREFOURS[c.id].remarque}</p>}
                <p className="petit">Source : CORE-004 V0.2.0, {TEXTES_CARREFOURS[c.id].paragraphe} (proposé, non validé). Dans l'application
                  cible, l'interdiction faite à l'IA est imposée par les droits en base, pas par une consigne donnée à l'IA.</p>
              </>
            ) : <p>{QUI_FRANCHIT}</p>}
          </div>
        ) : <p className="petit">Touchez un carrefour (C0 à C5) pour lire sa description.</p>}
      </Section>
      <Section titre="Niveaux de validation">
        <table className="tableau">
          <tbody>
            {core.niveaux.niveaux.map((n) => (
              <tr key={n.id} className={n.id > core.niveaux.plafond_ia ? 'humain' : ''}>
                <td><Niveau n={n.id} /></td><td><strong>{n.libelle}</strong><br /><span className="petit">{n.definition}</span></td><td className="petit">{n.auteur}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="petit">CORE-002 § 7 : ces niveaux ne sont pas une progression obligatoire. L'IA ne produit jamais rien au-delà
          de {core.niveaux.plafond_ia} ; N4 et N5 n'existent que par un professionnel.</p>
        <h4>Trois systèmes de validation, distincts (CORE-002 § 8)</h4>
        <ul>{core.validation.systemes.map((v) => <li key={v.id}><strong>{v.libelle}</strong> — {v.definition} <span className="petit">{v.ne_vaut_pas}</span></li>)}</ul>
      </Section>
    </>
  )
}

export function Progression() {
  const p = core.cas.participant
  const { etat } = useEtat()
  const statut = (id: string) => (id === 'C1' && etat.avisStatut !== core.cas.avis.statut_initial ? 'franchi' : p.carrefours[id] ?? 'à venir')
  return (
    <>
      <Section titre={`${p.prenom_affiche} — participante fictive`} mode="simule">
        <p><Fictif>{p.prenom_affiche}</Fictif>, {p.age} ans, {p.situation}. Modalité : <strong>Thérapeutique</strong>.
          Pseudonyme interne : <code>{p.pseudonyme}</code> (le seul identifiant que voient les agents IA).</p>
        <div className="progression">
          {core.parcours.phases.map((ph) => (
            <div key={ph.n} className={`etape ${ph.n < p.phase ? 'faite' : ph.n === p.phase ? 'courante' : ''}`}>
              <span>Phase {ph.n}</span>
            </div>
          ))}
        </div>
        <ul>
          <li>Module 1 de MAAT Academy : {Object.keys(etat.exercice).length ? 'en cours ou fait (voir Academy)' : 'fait'}</li>
          {core.parcours.carrefours.slice(0, 3).map((c) => <li key={c.id}>{c.id} {c.libelle} : <strong>{statut(c.id)}</strong></li>)}
          <li>Entrées de journal : {core.cas.journal.length} (septembre à décembre 2026, fictives)</li>
        </ul>
      </Section>
    </>
  )
}

export function Academy() {
  const m = core.module
  const { etat, maj } = useEtat()
  const [corrige, setCorrige] = useState(false)
  const bonnes = m.exercice.items.filter((it: { reponse: string }, i: number) => etat.exercice[i] === it.reponse).length
  const lib: Record<string, string> = { fait: 'Fait', emotion: 'Émotion', interpretation: 'Interprétation', hypothese: 'Hypothèse' }
  return (
    <>
      <Section titre={`Module ${m.id} — ${m.titre}`} note="Contenu lu dans MAAT Core (CORE-008, brouillon)">
        <ul>{m.objectifs.map((o: string) => <li key={o}>{o}</li>)}</ul>
        {m.notions.map((n: { titre: string; texte: string }) => (
          <div key={n.titre} className="notion"><h4>{n.titre}</h4><p>{n.texte}</p></div>
        ))}
      </Section>
      <Section titre="Exercice — carrefour formatif" mode="operationnel" note="Validation formative (CORE-002 § 8) : un exercice réussi ne constitue pas une validation clinique">
        <p>{m.exercice.consigne}</p>
        {m.exercice.items.map((it: { texte: string; reponse: string }, i: number) => (
          <div key={i} className={`item ${corrige ? (etat.exercice[i] === it.reponse ? 'juste' : 'faux') : ''}`}>
            <p>« {it.texte} »</p>
            <div className="choix">
              {m.exercice.choix.map((c: string) => (
                <button key={c} className={etat.exercice[i] === c ? 'choisi' : ''}
                  onClick={() => { setCorrige(false); maj({ exercice: { ...etat.exercice, [i]: c } }) }}>{lib[c]}</button>
              ))}
            </div>
            {corrige && etat.exercice[i] !== it.reponse && <p className="petit">Réponse attendue : {lib[it.reponse]}</p>}
          </div>
        ))}
        <button className="bouton" onClick={() => setCorrige(true)}>Vérifier</button>
        {corrige && (
          <p className={bonnes >= m.exercice.seuil ? 'ok' : 'attention'}>
            {bonnes} / {m.exercice.items.length}.{' '}
            {bonnes >= m.exercice.seuil ? 'Carrefour formatif franchi (par la participante et l’agent Formateur : aucun professionnel requis).' : `Seuil : ${m.exercice.seuil}. Revoir les notions puis réessayer.`}
          </p>
        )}
      </Section>
    </>
  )
}

export function Agents() {
  return (
    <>
      <p className="chapeau">Registre lu dans MAAT Core (CORE-005). Chaque agent a une spécialisation ; tous lisent le
        même corpus autorisé par la personne : l'accès dépend des autorisations, pas de l'agent (correctif V0.6).</p>
      <div className="grille2">
        {core.agents.map((a) => (
          <Section key={a.id} titre={a.nom}>
            <p className="petit"><code>{a.id}@{a.version}</code> · modalités : {a.perimetre.modalites.join(', ')} · phases {a.perimetre.phases.join(', ')}</p>
            <p>{a.mission}</p>
            <h4>Limites</h4>
            <ul>{a.limites.map((l) => <li key={l}>{l}</li>)}</ul>
            {a.orientation_professionnel.length > 0 && <>
              <h4>Oriente vers un professionnel si</h4>
              <ul>{a.orientation_professionnel.map((l) => <li key={l}>{l}</li>)}</ul>
            </>}
            <p className="petit">Sortie structurée : <code>{a.sortie.schema}</code> · corpus : {a.corpus.join(', ')}</p>
          </Section>
        ))}
      </div>
    </>
  )
}

export function Contributions() {
  const items = [
    ['Protocoles des carrefours cliniques', 'Ce qui doit être examiné à C0–C5, par qui, avec quels critères de passage.'],
    ['Protocole de validation thérapeutique (PVT)', 'Les neuf étapes, les statuts d’avis, la réévaluation : à éprouver cliniquement.'],
    ['Situations sensibles', 'Protocole de détection prudente et d’orientation (détresse, idées suicidaires, violence) avant toute personne réelle.'],
    ['Relecture des agents', 'Limites et critères d’orientation de chaque agent (CORE-005).'],
    ['Cas fictifs', 'Construire des cas d’essai réalistes pour tester l’IA avant tout usage réel.'],
    ['Supervision et Academy Pro', 'Modalités de supervision, formation des psychologues qui rejoindraient le dispositif.'],
    ['Régime des notes cliniques', 'Ce qui reste privé au professionnel, ce qui peut être partagé (correctif V0.6, point 10).'],
  ]
  return (
    <>
      <p className="chapeau">Ce prototype ne contient aucun contenu clinique validé. Voici où une psychologue pourrait
        contribuer, si elle le souhaite. Rien ici n'est présenté comme acquis.</p>
      <div className="grille2">
        {items.map(([t, d]) => <Section key={t} titre={t}><p>{d}</p></Section>)}
      </div>
    </>
  )
}

export function CoreVue() {
  const [ouvert, setOuvert] = useState<string | null>(null)
  const doc = core.documents.find((d) => d.id === ouvert)
  return (
    <>
      <Section titre={`MAAT Core ${core.version} — instantané embarqué`} mode="operationnel"
        note="Le contenu de cette démonstration est lu dans ces documents ; les remplacer change l'application sans toucher au code">
        <p>Les textes produits par Joseph et Eunovia s'intègrent en remplaçant ces fichiers (même identifiant) ; un
          contrôle automatique vérifie l'en-tête, les références et le marquage des cas fictifs avant publication.</p>
        <div className="defile"><table className="tableau">
          <thead><tr><th>Document</th><th>Version</th><th>Statut</th><th>Validations</th></tr></thead>
          <tbody>
            {core.documents.map((d) => (
              <tr key={d.id} onClick={() => setOuvert(ouvert === d.id ? null : d.id)} className="cliquable">
                <td><strong>{d.id}</strong><br /><span className="petit">{d.titre}</span>
                  {ouvert === d.id && <div className="petit detail">{d.redaction && <p>Rédaction : {d.redaction}</p>}
                    <p>Fichier : <code>core/{d.chemin}</code> · décisions : {d.decisions.join(', ') || '—'} · dépend de : {d.depend_de.join(', ') || '—'}</p>
                    {d.corps && <p>Texte affiché sous le tableau.</p>}</div>}
                </td>
                <td>{d.version}</td>
                <td><span className={`statut statut-${d.statut}`}>{d.statut}</span>{d.fictif && <><br /><Fictif>fictif</Fictif></>}</td>
                <td className="petit">
                  stratégique : {d.validations.strategique ? '✓' : '—'}<br />
                  informatique : {d.validations.informatique ? '✓' : '—'}<br />
                  clinique : {d.validations.clinique ? '✓' : <strong>non acquise</strong>}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="petit">Statut « propose » = proposé par la direction du projet, non validé scientifiquement, cliniquement ni
          juridiquement. « brouillon » = texte provisoire de Claude, à remplacer par la version d'Eunovia.</p>
      </Section>
      {doc?.corps && (
        <Section titre={`${doc.id} — ${doc.titre} (v${doc.version}, ${doc.statut})`}
          note={doc.redaction}>
          <TexteDocument texte={doc.corps} />
        </Section>
      )}
    </>
  )
}
