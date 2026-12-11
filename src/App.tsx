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
import { Ecosysteme } from './screens/Ecosysteme'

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
  { id: 'synthese', titre: 'Synthèse et hypothèses', groupe: 'Participante', mode: 'mixte', rendu: () => <Synthese /> },
  { id: 'c1', titre: 'Carrefour C1', groupe: 'Participante', mode: 'mixte', rendu: () => <Carrefour /> },
  { id: 'donnees', titre: 'Mes données et mes partages', groupe: 'Participante', mode: 'operationnel', rendu: () => <MesDonnees /> },
  { id: 'pro', titre: 'Espace de la psychologue', groupe: 'Professionnels', mode: 'mixte', rendu: () => <EspacePro /> },
  { id: 'pvt', titre: 'Validation (PVT)', groupe: 'Professionnels', mode: 'mixte', rendu: () => <Pvt /> },
  { id: 'experimentation', titre: 'Expérimentation (M07–M08)', groupe: 'Participante', mode: 'operationnel', rendu: () => <Experimentation /> },
  { id: 'manuel', titre: 'Manuel personnel', groupe: 'Participante', mode: 'mixte', rendu: () => <Manuel /> },
  { id: 'reevaluation', titre: 'Réévaluation', groupe: 'Professionnels', mode: 'simule', rendu: () => <Reevaluation /> },
  { id: 'supervision', titre: 'Supervision', groupe: 'Professionnels', mode: 'simule', rendu: () => <Supervision /> },
  { id: 'contributions', titre: 'Contributions cliniques possibles', groupe: 'MAAT', rendu: () => <Contributions /> },
  { id: 'core', titre: 'MAAT Core', groupe: 'MAAT', mode: 'operationnel', rendu: () => <CoreVue /> },
]

const lireHash = () => {
  const id = location.hash.replace('#', '')
  return ECRANS.some((e) => e.id === id) ? id : 'accueil'
}

function Coquille() {
  const [id, setId] = useState(lireHash)
  const [menu, setMenu] = useState(false)
  const { reinitialiser } = useEtat()
  useEffect(() => {
    const f = () => setId(lireHash())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const aller = (x: string) => { location.hash = x; setMenu(false); scrollTo(0, 0) }
  const i = ECRANS.findIndex((e) => e.id === id)
  const e = ECRANS[i]
  return (
    <>
      <div className="bandeau" role="note"><span className="long">DÉMONSTRATION — personnage, contenus et validations cliniques fictifs. Aucune donnée réelle.
        Prototype non validé cliniquement · conformité RGPD non vérifiée.</span><span className="court">DÉMO — tout est fictif · non validé cliniquement · RGPD non vérifié</span></div>
      <header className="entete">
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>☰</button>
        <span className="logo">MAAT</span>
        <span className="petit sous-titre">Méthode d'AutoAnalyse Thérapeutique · prototype</span>
      </header>
      <div className="corps">
        <nav className={`nav ${menu ? 'ouvert' : ''}`} aria-label="Écrans">
          <button className="fermer-nav" onClick={() => setMenu(false)} aria-label="Fermer le menu">✕</button>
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
          {e.rendu(aller)}
          <div className="suite">
            {i > 0 ? <button className="bouton secondaire" onClick={() => aller(ECRANS[i - 1].id)}>← {ECRANS[i - 1].titre}</button> : <span />}
            {i < ECRANS.length - 1 && <button className="bouton" onClick={() => aller(ECRANS[i + 1].id)}>{ECRANS[i + 1].titre} →</button>}
          </div>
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
