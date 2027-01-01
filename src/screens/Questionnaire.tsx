import { useState } from 'react'
import { reponsesVides } from '../instruments/calcul'
import { INSTRUMENTS } from '../instruments'
import type { SectionCotee } from '../instruments/types'
import { Section, TexteDocument } from '../ui/commun'
import { RemplirInstrument, Reperes, StatutsInstrument } from '../ui/RemplirInstrument'

/** Écran d'un instrument : remplissage par la personne, puis lecture du professionnel. Réponses en mémoire seulement. */
export function Questionnaire() {
  const { instrument: i, exemple, guide } = INSTRUMENTS[0]
  const [vue, setVue] = useState<'personne' | 'pro'>('personne')
  const [r, setR] = useState(reponsesVides)
  const [visibles, setVisibles] = useState(true)
  const cotees = i.sections.filter((s): s is SectionCotee => s.genre === 'cotation')
  return (
    <>
      <p className="chapeau">{i.titre}, version {i.version}. {i.mesure}</p>
      <StatutsInstrument s={i.statuts} />
      <p className="avertissement-rgpd"><strong>Réponses fictives seulement.</strong> N'écrivez rien sur vous ni sur une personne réelle.
        Rien n'est enregistré ni envoyé : changer d'écran efface tout.</p>
      <div className="choix vues-instrument" role="group" aria-label="Vue">
        <button className={vue === 'personne' ? 'choisi' : ''} aria-pressed={vue === 'personne'} onClick={() => setVue('personne')}>La personne remplit</button>
        <button className={vue === 'pro' ? 'choisi' : ''} aria-pressed={vue === 'pro'} onClick={() => setVue('pro')}>Le professionnel lit</button>
      </div>

      <div hidden={vue !== 'personne'}>
        <RemplirInstrument i={i} exemple={exemple} reponses={r} changer={setR} reperesVisibles={visibles} />
      </div>

      {vue === 'pro' && <>
        <Section titre="Repères de la personne">
          <p className="petit">Moyennes de 0 à 4, sans les réponses « Non concerné ». Un tiret signifie trop peu de réponses. MAAT n'en tire aucune conclusion.</p>
          {cotees.map((s) => <Reperes key={s.id} i={i} s={s} r={r} />)}
          <button className="bouton secondaire" onClick={() => setR(structuredClone(exemple.reponses))}>Charger l'exemple fictif de {exemple.nom}</button>
        </Section>
        <Section titre="Une question encore ouverte">
          <p>La personne doit-elle voir ses repères seule, ou les découvrir avec le professionnel ? La relecture devra répondre. Essayez les deux :</p>
          <label className="case"><input type="checkbox" checked={visibles} onChange={() => setVisibles(!visibles)} /> La personne voit ses repères</label>
        </Section>
        <Section titre="Guide du professionnel"><TexteDocument texte={guide} /></Section>
        <Section titre="Définition des domaines">
          <dl className="fiche">{i.domaines.map((d) => <div key={d.id} style={{ display: 'contents' }}><dt>{d.code}. {d.libelle}</dt><dd>{d.definition}</dd></div>)}</dl>
        </Section>
        <Section titre={`Ce qui a changé dans la version ${i.version}`}>
          <ul>{[...new Map(i.revisions.map((x) => [x.changement, x])).values()].map((x) => <li key={x.element}>{x.changement} {x.motif}</li>)}</ul>
        </Section>
        <Section titre="Sources">
          <ul>{i.sources.map((x) => <li key={x.id}>{x.citation}<br /><span className="petit">{x.usage} {x.controle === 'lu' ? 'Texte lu, en entier ou aux pages indiquées.' : 'Référence vérifiée, texte non lu.'}</span></li>)}</ul>
        </Section>
      </>}
    </>
  )
}
