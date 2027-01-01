import { useEffect, useState, type ReactNode } from 'react'
import { core } from './core'
import { FournisseurEtat, useEtat } from './etat'
import { FournisseurSource, Pastille, type Mode } from './ui/commun'
import { Academy, Accueil, Agents, Contributions, CoreVue, Parcours, Progression } from './screens/Introduction'
import { Manuel, Memoire, Regards, Seance, Synthese } from './screens/Analyse'
import { Carrefour, EspacePro, Pvt, Reevaluation, Supervision } from './screens/Clinique'
import { MesDonnees } from './screens/Donnees'
import { Experimentation, Moteur } from './screens/Methode'
import { Entretien } from './screens/Entretien'
import { PRESENTATION } from './presentation'
import { Relecture } from './screens/Relecture'
import { Ecosysteme } from './screens/Ecosysteme'
import { Questionnaire } from './screens/Questionnaire'

interface Ecran { id: string; titre: string; groupe: string; mode?: Mode; rendu: (aller: (id: string) => void) => ReactNode }

const ECRANS: Ecran[] = [
  { id: 'accueil', titre: 'Accueil', groupe: 'MAAT', rendu: (a) => <Accueil aller={a} /> },
  { id: 'ecosysteme', titre: 'L’écosystème MAAT', groupe: 'MAAT', rendu: (a) => <Ecosysteme aller={a} /> },
  { id: 'moteur', titre: 'Le moteur méthodologique', groupe: 'MAAT', rendu: (a) => <Moteur aller={a} /> },
  { id: 'parcours', titre: 'Carte du parcours', groupe: 'MAAT', rendu: () => <Parcours /> },
  { id: 'agents', titre: 'Agents IA', groupe: 'MAAT', rendu: () => <Agents /> },
  { id: 'progression', titre: 'Progression de Camille', groupe: 'Participante', mode: 'simule', rendu: () => <Progression /> },
  { id: 'academy', titre: 'Academy — module 1', groupe: 'Participante', mode: 'operationnel', rendu: () => <Academy /> },
  { id: 'seance', titre: 'Séance d’auto-analyse', groupe: 'Participante', mode: 'mixte', rendu: () => <Seance /> },
  { id: 'entretien', titre: 'Entretien vocal (simulé)', groupe: 'Participante', mode: 'simule', rendu: () => <Entretien /> },
  { id: 'memoire', titre: 'Mémoire longitudinale', groupe: 'Participante', mode: 'mixte', rendu: () => <Memoire /> },
  { id: 'regards', titre: 'Regards croisés', groupe: 'Participante', mode: 'simule', rendu: () => <Regards /> },
  { id: 'questionnaire', titre: 'Questionnaire : sous le regard des autres', groupe: 'Participante', mode: 'operationnel', rendu: () => <Questionnaire /> },
  { id: 'synthese', titre: 'Synthèse et hypothèses', groupe: 'Participante', mode: 'mixte', rendu: () => <Synthese /> },
  { id: 'c1', titre: 'Carrefour C1', groupe: 'Participante', mode: 'mixte', rendu: () => <Carrefour /> },
  { id: 'experimentation', titre: 'Expérimentation (M07–M08)', groupe: 'Participante', mode: 'operationnel', rendu: () => <Experimentation /> },
  { id: 'manuel', titre: 'Manuel personnel', groupe: 'Participante', mode: 'mixte', rendu: () => <Manuel /> },
  { id: 'donnees', titre: 'Mes données et mes partages', groupe: 'Participante', mode: 'operationnel', rendu: () => <MesDonnees /> },
  { id: 'pro', titre: 'Espace de la psychologue', groupe: 'Professionnels', mode: 'mixte', rendu: () => <EspacePro /> },
  { id: 'pvt', titre: 'Validation (PVT)', groupe: 'Professionnels', mode: 'mixte', rendu: () => <Pvt /> },
  { id: 'reevaluation', titre: 'Réévaluation', groupe: 'Professionnels', mode: 'simule', rendu: () => <Reevaluation /> },
  { id: 'supervision', titre: 'Supervision', groupe: 'Professionnels', mode: 'simule', rendu: () => <Supervision /> },
  { id: 'contributions', titre: 'Contributions cliniques possibles', groupe: 'Référentiel', rendu: () => <Contributions /> },
  { id: 'relecture', titre: 'Relecture professionnelle', groupe: 'Référentiel', mode: 'operationnel', rendu: () => <Relecture /> },
  { id: 'core', titre: 'MAAT Core', groupe: 'Référentiel', mode: 'operationnel', rendu: () => <CoreVue /> },
]

const lireHash = () => {
  const id = location.hash.replace('#', '')
  return ECRANS.some((e) => e.id === id) ? id : 'accueil'
}

function Coquille() {
  const [id, setId] = useState(lireHash)
  const [menu, setMenu] = useState(false)
  const { reinitialiser } = useEtat()
  const [guide, setGuide] = useState(() => localStorage.getItem('maat-demo-guide') === '1')
  useEffect(() => { localStorage.setItem('maat-demo-guide', guide ? '1' : '0') }, [guide])
  const [notes, setNotes] = useState(true)
  useEffect(() => {
    const f = () => setId(lireHash())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const aller = (x: string) => { location.hash = x; setMenu(false); scrollTo(0, 0) }
  const i = ECRANS.findIndex((e) => e.id === id)
  const e = ECRANS[i]
  const g = guide ? PRESENTATION.findIndex((x) => x.ecran === id) : -1
  const etape = g >= 0 ? PRESENTATION[g] : null
  const titreDe = (x: string) => ECRANS.find((y) => y.id === x)?.titre ?? x
  return (
    <>
      <div className="bandeau" role="note"><span className="long">DÉMONSTRATION — personnage, contenus et validations cliniques fictifs. Aucune donnée réelle.
        Prototype non validé cliniquement · conformité RGPD non vérifiée.</span><span className="court">DÉMO — tout est fictif · non validé cliniquement · RGPD non vérifié</span></div>
      <header className="entete">
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>☰</button>
        <span className="logo"><img src="/maat-icone.svg" alt="" width="36" height="36" />MAAT</span>
        <span className="petit sous-titre">Méthode d'AutoAnalyse Thérapeutique · prototype</span>
      </header>
      <div className="corps">
        <nav className={`nav ${menu ? 'ouvert' : ''}`} aria-label="Écrans">
          <button className="fermer-nav" onClick={() => setMenu(false)} aria-label="Fermer le menu">✕</button>
          <button className={`guide-lancer ${guide ? 'actif' : ''}`} onClick={() => { if (guide) setGuide(false); else { setGuide(true); aller(PRESENTATION[0].ecran) } }}>
            {guide ? '■ Quitter le parcours de présentation' : `▶ Parcours de présentation (${PRESENTATION.length} étapes)`}</button>
          {ECRANS.map((x, n) => (
            <div key={x.id}>
              {(n === 0 || ECRANS[n - 1].groupe !== x.groupe) && <p className="groupe">{x.groupe}</p>}
              <button className={x.id === id ? 'actif' : ''} onClick={() => aller(x.id)}>
                <span className="num">{n + 1}</span>{x.titre}
              </button>
            </div>
          ))}
          <button className="reinit" onClick={() => { if (confirm('Remettre la démonstration à son état de départ ?')) { reinitialiser(); aller('accueil') } }}>↺ Réinitialiser la démonstration</button>
          <p className="petit pied-nav">MAAT Core {core.version}</p>
        </nav>
        <main className="contenu">
          <div className="titre-ecran"><h2>{e.titre}</h2>{e.mode && <Pastille mode={e.mode} />}</div>
          {guide && (etape ? (
            <aside className="guide" aria-label="Parcours de présentation">
              <p className="guide-tete">Présentation · étape {g + 1} sur {PRESENTATION.length} — <strong>{etape.titre}</strong>{' '}
                <button className="lien" onClick={() => setNotes(!notes)}>{notes ? 'masquer les notes' : 'afficher les notes'}</button></p>
              {notes && <>
                <p><strong>Montrer :</strong> {etape.montrer}</p>
                <ul>{etape.dire.map((x) => <li key={x}>{x}</li>)}</ul>
              </>}
            </aside>
          ) : <aside className="guide"><p className="guide-tete">Cet écran ne fait pas partie du parcours de présentation.{' '}
              <button className="lien" onClick={() => aller(PRESENTATION[0].ecran)}>Reprendre au début</button></p></aside>)}
          {e.rendu(aller)}
          {etape ? (
          <div className="suite">
            {g > 0 ? <button className="bouton secondaire" onClick={() => aller(PRESENTATION[g - 1].ecran)}>← {titreDe(PRESENTATION[g - 1].ecran)}</button> : <span />}
            {g < PRESENTATION.length - 1 ? <button className="bouton" onClick={() => aller(PRESENTATION[g + 1].ecran)}>Étape {g + 2} : {titreDe(PRESENTATION[g + 1].ecran)} →</button>
              : <button className="bouton" onClick={() => setGuide(false)}>Fin du parcours</button>}
          </div>
          ) : (
          <div className="suite">
            {i > 0 ? <button className="bouton secondaire" onClick={() => aller(ECRANS[i - 1].id)}>← {ECRANS[i - 1].titre}</button> : <span />}
            {i < ECRANS.length - 1 && <button className="bouton" onClick={() => aller(ECRANS[i + 1].id)}>{ECRANS[i + 1].titre} →</button>}
          </div>
          )}
        </main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <FournisseurEtat>
      <FournisseurSource><Coquille /></FournisseurSource>
    </FournisseurEtat>
  )
}
