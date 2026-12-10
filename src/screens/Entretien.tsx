// Addendum V0.7 § 14 : entretien vocal semi-directif, SIMULÉ (rejoué depuis core/08_Cas_fictifs/entretien-001.yaml).
// Aucun micro, aucune reconnaissance vocale, aucun appel d'IA. Lecture à voix haute facultative, désactivée par défaut,
// avec les seules voix françaises LOCALES du navigateur (rien ne quitte l'appareil).
import { useEffect, useState } from 'react'
import { core } from '../core'
import { useEtat } from '../etat'
import { Fictif, Pastille, Ref, Section } from '../ui/commun'

interface Temps {
  n: number; titre: string; ia?: string; participante?: string; intervention?: string; indicateur?: string
  ecartees?: { type: string; raison: string }[]; analyse?: string[]; sources?: string[]; transmis_au_modele?: string[]
  agent?: string; contribution?: string; module?: string; attente?: { duree_s: number; message: string }
  silence?: { duree_s: number }; transcription_auto?: string
  revision?: { tour: number; avant: string; apres: string; auteur: string; motif: string; confiance_initiale: number }
  hypothese_en_reserve?: { texte: string; niveau: string; liee_a: string[] }
  contradiction_en_attente?: { sources: string[] }
  canevas?: { objectif_atteint: string; sous_objectif_ajoute: string }
  partage?: { coches: string[]; non_coches: string[] }
  carrefour?: { id: string; statut: string; franchi: boolean }
  vigilance?: string; objectifs?: string[]; contexte?: string
  experimentation?: { id: string; modification: string; origine: string; date: string }
}
interface Variable { code: string; libelle: string; avant: string; apres: string; au_temps: number | null; sources: string[]; note?: string }

const e = core.entretien as {
  id: string; canevas_libelle: string; mention: string; date: string; temps: Temps[]; variables: Variable[]
  interventions: Record<string, string>; etats: Record<string, string>; a_soumettre_a_la_psychologue: string[]
  reglages_tour: { silence_fin_tour_s: number }
}
const lib = (x?: string) => (x ? e.interventions[x] ?? x : '')
const etat = (x: string) => e.etats[x] ?? x
const PARTAGE: Record<string, string> = {
  synthese_T9: 'Synthèse du temps 9', E04_T7: 'Sensation « boule dans la gorge »', E05_T7: 'Crainte « elle sera déçue »',
  exercice_observation: 'Exercice d’observation', indicateur_X1: 'Indicateur ajouté à l’expérimentation X1', remarque_directrice: 'Remarque sur la directrice',
}
const nomAgent = (id: string) => core.agents.find((a) => a.id === id)?.nom ?? id

function voixLocaleFr(): SpeechSynthesisVoice | null {
  if (typeof speechSynthesis === 'undefined') return null
  return speechSynthesis.getVoices().find((v) => v.localService && v.lang.toLowerCase().startsWith('fr')) ?? null
}

export function Entretien() {
  const { etat: g, maj } = useEtat()
  const i = Math.min(g.entretienPas, e.temps.length - 1)
  const t = e.temps[i]
  const [vue, setVue] = useState<'participante' | 'methode'>('participante')
  const [transcription, setTranscription] = useState(false)
  const [voix, setVoix] = useState<SpeechSynthesisVoice | null>(voixLocaleFr)
  useEffect(() => {
    if (typeof speechSynthesis === 'undefined') return
    const f = () => setVoix(voixLocaleFr())
    speechSynthesis.addEventListener('voiceschanged', f)
    return () => { speechSynthesis.removeEventListener('voiceschanged', f); speechSynthesis.cancel() }
  }, [])
  useEffect(() => {
    if (!g.entretienVoix || !voix || !t.ia) return
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(t.ia)
    u.voice = voix; u.lang = voix.lang
    speechSynthesis.speak(u)
  }, [i, g.entretienVoix, voix, t.ia])

  const avancer = () => maj({ entretienPas: Math.min(i + 1, e.temps.length - 1) })
  const passes = e.temps.slice(0, i + 1)
  return (
    <>
      <div className="encadre bloque"><Pastille mode="simule" /> {e.mention} Le dialogue vocal en temps réel n'est pas opérationnel.</div>
      <p className="chapeau">Un entretien semi-directif rejoué pas à pas : ce que vit Camille d'un côté, et de l'autre ce qui
        se passe derrière (canevas {e.canevas_libelle}, variables, sources, agents). <Fictif>Cas fictif</Fictif></p>

      <div className="boutons barre-entretien">
        <button className="bouton" onClick={avancer} disabled={i >= e.temps.length - 1}>Pas suivant ({i + 1}/{e.temps.length})</button>
        <button className="bouton secondaire" onClick={() => { maj({ entretienPas: 0 }); setTranscription(false); if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel() }}>Rejouer</button>
        {voix && <label className="petit"><input type="checkbox" checked={g.entretienVoix} onChange={(x) => { if (!x.target.checked) speechSynthesis.cancel(); maj({ entretienVoix: x.target.checked }) }} />{' '}
          Lire les répliques de l'IA (voix {voix.name}, locale au navigateur)</label>}
        <span className="bascule-vue" role="tablist" aria-label="Vue">
          <button role="tab" aria-selected={vue === 'participante'} onClick={() => setVue('participante')}>Vue participante</button>
          <button role="tab" aria-selected={vue === 'methode'} onClick={() => setVue('methode')}>Vue d'examen</button>
        </span>
      </div>

      <div className="deux-vues" data-vue={vue}>
        <Section titre="Ce que vit Camille" note="Rejoué depuis un script ; aucun son n'est capté">
          <div className="fil">
            {passes.map((x) => (
              <div key={x.n}>
                {x.revision && (
                  <p className="petit">Camille ouvre « Voir / corriger la transcription » du tour {x.revision.tour}.</p>
                )}
                {x.ia && <div className="bulle agent"><span className="auteur">🎙 MAAT (IA)</span>
                  {x.attente && x.n === t.n && <p className="petit attente">{x.attente.message} ({x.attente.duree_s} s, illustratif)</p>}<p>{x.ia}</p></div>}
                {x.participante && <div className="bulle participant"><span className="auteur">🎙 Camille (fictive)</span><p>{x.participante}</p></div>}
                {x.indicateur && x.n === t.n && <p className="petit indicateur">{x.indicateur}</p>}
                {x.partage && (
                  <ul className="selection petit">
                    {x.partage.coches.map((c) => <li key={c}>☑ {PARTAGE[c] ?? c}</li>)}
                    {x.partage.non_coches.map((c) => <li key={c}>☐ {PARTAGE[c] ?? c} — non partagé</li>)}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <div className="boutons petit">
            <button className="lien" onClick={() => setTranscription(!transcription)}>{transcription ? 'Masquer' : 'Voir / corriger'} la transcription</button>
            <span>· Passer à l'écrit · Interrompre <Pastille mode="simule" /></span>
          </div>
          {transcription && <Transcription jusqua={t.n} />}
        </Section>

        <Section titre="Ce qui se passe derrière — vue d'examen" mode="simule"
          note="Destinée à l'équipe et à la psychologue. Libellés : propositions méthodologiques non validées cliniquement">
          <h4>Temps {t.n === 3.5 ? '3 bis' : t.n} — {t.titre}</h4>
          {t.intervention && <p><strong>Intervention choisie :</strong> {lib(t.intervention)}</p>}
          {t.ecartees?.length ? <p className="petit"><strong>Écartée :</strong> {t.ecartees.map((x) => `${lib(x.type)} (${x.raison})`).join(' ; ')}</p> : null}
          {t.silence && <p className="petit">Silence de {t.silence.duree_s} s non traité comme une fin de tour (fin de tour : {e.reglages_tour.silence_fin_tour_s} s de silence et énoncé complet, ou « J'ai fini »).</p>}
          {t.objectifs && <p className="petit"><strong>Objectifs :</strong> {t.objectifs.map((o) => { const x = core.cas.objectifs.find((y) => y.id === o); return x ? `${o} (${x.nature}) ${x.texte}` : o }).join(' · ')}{t.contexte && <> — {t.contexte}</>}</p>}
          {t.analyse && <ul>{t.analyse.map((a) => <li key={a}>{a}</li>)}</ul>}
          {t.revision && <p className="petit">Transcription d'origine : « {t.revision.avant} » (confiance {t.revision.confiance_initiale}) → corrigée par {t.revision.auteur} : « {t.revision.apres} ». Les deux versions restent distinctes.</p>}
          {t.sources?.length ? <p className="petit"><strong>Sources consultées :</strong> {t.sources.map((s) => <Ref key={s} id={s} />)}
            {t.transmis_au_modele && <> · transmis au modèle : {t.transmis_au_modele.join(', ')} seulement</>}</p> : null}
          {t.agent && <p className="encadre"><strong>Agent sollicité : {nomAgent(t.agent)}</strong> ({t.agent}){t.module && <> · module {t.module}</>}
            {t.contribution && <><br />{t.contribution}</>}</p>}
          {t.experimentation && <p className="petit">Expérimentation {t.experimentation.id} modifiée : {t.experimentation.modification} — {t.experimentation.origine}.</p>}
          {t.canevas && <p className="petit">Canevas : objectif atteint « {t.canevas.objectif_atteint} » ; sous-objectif proposé « {t.canevas.sous_objectif_ajoute} ».</p>}
          {t.contradiction_en_attente && <p className="petit">Contradiction mise en attente, non présentée : {t.contradiction_en_attente.sources.join(' / ')}.</p>}
          {t.hypothese_en_reserve && <p className="petit">Hypothèse en réserve ({t.hypothese_en_reserve.niveau}, proposée par l'IA, non présentée) : « {t.hypothese_en_reserve.texte} » — liée à {t.hypothese_en_reserve.liee_a.join(', ')}.</p>}
          {t.carrefour && <p className="attention">Carrefour {t.carrefour.id} : {t.carrefour.franchi ? 'franchi' : 'NON franchi'} — en attente de la psychologue. Aucun niveau N4.</p>}
          {t.vigilance && <p className="petit">Vigilance : {etat(t.vigilance)}.</p>}

          <h4>Registre des variables</h4>
          <div className="table-defile">
            <table className="tableau variables">
              <thead><tr><th>Variable</th><th>État</th><th>Sources</th></tr></thead>
              <tbody>
                {e.variables.map((v) => {
                  const change = v.au_temps !== null && v.au_temps <= t.n
                  const ici = v.au_temps === t.n && v.avant !== v.apres
                  return (
                    <tr key={v.code} className={ici ? 'change' : ''}>
                      <td><code>{v.code}</code> {v.libelle}</td>
                      <td>{ici ? <>{etat(v.avant)} → <strong>{etat(v.apres)}</strong></> : etat(change ? v.apres : v.avant)}{v.note && (change || v.au_temps === null) && <span className="petit"> ({v.note})</span>}</td>
                      <td className="petit">{(change ? v.sources : v.sources.filter((s) => !/^T\d/.test(s))).join(', ') || '—'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {t.n === 12 && <>
            <h4>À soumettre à la psychologue (validation clinique)</h4>
            <ol>{e.a_soumettre_a_la_psychologue.map((q) => <li key={q}>{q}</li>)}</ol>
          </>}
        </Section>
      </div>
      <p className="petit">Ce qui n'est pas montré, volontairement : aucune lecture d'émotion dans la voix, aucune jauge, aucun
        temps de réponse présenté comme mesuré, aucun nom de fournisseur (aucun choix fait).</p>
    </>
  )
}

function Transcription({ jusqua }: { jusqua: number }) {
  const t2 = e.temps.find((x) => x.transcription_auto)
  const rev = e.temps.find((x) => x.revision)?.revision
  const corrige = rev && jusqua >= 3.5
  return (
    <div className="encadre petit">
      <p><strong>Tour 2 — transcription automatique</strong> (marquée comme telle) : « {t2?.transcription_auto} »</p>
      {corrige ? <p><strong>Version 2, corrigée par Camille</strong> ({rev.motif.replace('_', ' ')}) : « … {rev.apres} … ». La version 1 reste conservée et traçable.</p>
        : <p>Erreur encore non corrigée (elle le sera au temps 3 bis).</p>}
      <p>Aucun audio n'est conservé : la correction se fait sur le texte.</p>
    </div>
  )
}
