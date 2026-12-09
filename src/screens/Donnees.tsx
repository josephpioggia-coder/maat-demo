import { useState } from 'react'
import { core } from '../core'
import { AUJOURDHUI, useEtat } from '../etat'
import { decider, DOMAINES, ROLES, type NiveauAcces } from '../domain/acces'
import { Fictif, Pastille, Section } from '../ui/commun'

const SYMBOLE: Record<NiveauAcces, string> = { oui: '✓', non: '—', exceptionnel: '⚠', a_definir: '?' }
const nomRole = (id: string) => ROLES.find((r) => r.id === id)?.libelle ?? id
const nomDomaine = (id: string) => DOMAINES.find((d) => d.id === id)?.libelle ?? id
const date = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-BE') : '—')

export function MesDonnees() {
  const { etat, maj, tracer } = useEtat()
  const ctx = { ...etat, aujourdhui: AUJOURDHUI }
  const [info, setInfo] = useState<string | null>(null)

  const basculerPartage = (id: string) => {
    const p = etat.partages.find((x) => x.id === id)!
    maj({ partages: etat.partages.map((x) => (x.id === id ? { ...x, actif: !x.actif, depuis: x.depuis ?? AUJOURDHUI, jusqu_au: x.jusqu_au ?? '2027-06-11' } : x)) })
    tracer({ qui: 'Camille (participante fictive)', action: p.actif ? 'a révoqué' : 'a accordé', objet: `partage avec : ${nomRole(p.beneficiaire)} (${p.finalite})`, finalite: 'fonctionnement' })
  }
  const basculerConsentement = (id: string) => {
    const c = etat.consentements.find((x) => x.id === id)!
    maj({ consentements: etat.consentements.map((x) => (x.id === id ? { ...x, accorde: !x.accorde } : x)) })
    tracer({ qui: 'Camille (participante fictive)', action: c.accorde ? 'a retiré son consentement' : 'a consenti', objet: c.libelle, finalite: 'fonctionnement' })
  }
  const exporter = () => {
    const contenu = { avertissement: 'DONNÉES FICTIVES — démonstration MAAT', participant: core.cas.participant, journal: core.cas.journal,
      hypotheses: core.cas.hypotheses.map((h) => ({ ...h, statut: etat.hypStatuts[h.id] ?? h.statut })), partages: etat.partages,
      consentements: etat.consentements, journal_des_acces: etat.journalAcces }
    const url = URL.createObjectURL(new Blob([JSON.stringify(contenu, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = 'maat-mes-donnees-FICTIVES.json'; a.click(); URL.revokeObjectURL(url)
    tracer({ qui: 'Camille (participante fictive)', action: 'a exporté', objet: 'toutes ses données', finalite: 'fonctionnement' })
  }

  return (
    <>
      <p className="avertissement-rgpd">Illustration de conception sur données fictives. <strong>Conformité RGPD non vérifiée</strong> :
        ce prototype n'est ni certifié ni déclaré conforme.</p>

      <Section titre="Mes partages" mode="operationnel" note="Révoquer coupe réellement l'accès dans tout le prototype (espace psy, supervision, carrefour)">
        <ul className="partages">
          {etat.partages.map((p) => (
            <li key={p.id} className={p.actif ? '' : 'inactif'}>
              <div><strong>{nomRole(p.beneficiaire)}</strong> · finalité : {p.finalite}<br />
                <span className="petit">{p.domaines.map(nomDomaine).join(', ')} · du {date(p.depuis)} au {date(p.jusqu_au)}</span></div>
              <button className={`bouton ${p.actif ? 'danger' : ''}`} onClick={() => basculerPartage(p.id)}>{p.actif ? 'Révoquer' : 'Accorder'}</button>
            </li>
          ))}
        </ul>
        <p className="petit">La révocation coupe l'accès futur ; elle n'efface pas ce que la psychologue a déjà versé à son dossier, que la loi lui impose de conserver.</p>
      </Section>

      <Section titre="Mes consentements, finalité par finalité" mode="operationnel">
        <ul className="consentements">
          {etat.consentements.map((c) => (
            <li key={c.id}>
              <label><input type="checkbox" checked={c.accorde} disabled={c.obligatoire} onChange={() => basculerConsentement(c.id)} /> {c.libelle}</label>
              {c.obligatoire && <span className="petit"> (nécessaire au service)</span>}
            </li>
          ))}
        </ul>
        <p className="petit">Pas de consentement global : chaque finalité est séparée et révocable.</p>
      </Section>

      <Section titre="Qui voit quoi, en ce moment" mode="operationnel"
        note="Calculé en direct par les règles d'accès (même code que l'application cible, couvert par des tests automatiques)">
        <div className="defile">
          <table className="matrice">
            <thead><tr><th>Espace</th>{ROLES.map((r) => <th key={r.id}>{r.libelle}</th>)}</tr></thead>
            <tbody>
              {DOMAINES.map((d) => (
                <tr key={d.id}>
                  <th>{d.libelle}</th>
                  {ROLES.map((r) => { const x = decider(r.id, d.id, ctx); return <td key={r.id} className={`acces-${x.acces}`} title={x.raison}>{SYMBOLE[x.acces]}</td> })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="petit">✓ accès · — aucun accès · ⚠ procédure exceptionnelle tracée (jamais d'accès général pour les administrateurs) · ? à définir.
          Survolez ou touchez une case pour la raison. Les agents IA ne sont pas cloisonnés entre eux : ils lisent le même corpus autorisé.</p>
      </Section>

      <Section titre="Journal des consultations et modifications" mode="operationnel">
        <ul className="journal-acces">
          {[...etat.journalAcces].reverse().map((t, i) => (
            <li key={i}><span className="date">{t.date.replace('T', ' ')}</span> <strong>{t.qui}</strong> {t.action} {t.objet} <span className="petit">· {t.finalite}</span></li>
          ))}
        </ul>
      </Section>

      <Section titre="Exporter ou supprimer" mode="mixte" note="L'export fonctionne (données fictives) ; la suppression est simulée">
        <div className="boutons">
          <button className="bouton" onClick={exporter}>Exporter mes données (fichier)</button>
          <button className="bouton secondaire" onClick={() => setInfo('Simulé. Dans l’application cible : suppression effective de vos contenus, sauf ce que la loi oblige à conserver (dossier tenu par la psychologue), avec confirmation et délai précisés dans la politique de conservation.')}>Supprimer mon compte</button>
        </div>
        {info && <p className="encadre petit"><Pastille mode="simule" /> {info}</p>}
        <p className="petit"><Fictif>Contact du délégué à la protection des données : à désigner</Fictif></p>
      </Section>
    </>
  )
}
