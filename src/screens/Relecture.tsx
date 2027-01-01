import { useEffect, useMemo, useState, type ReactNode } from 'react'
import '../relecture.css'
import { Section } from '../ui/commun'
import { arrondi, ivcMoyen, ratioSatisfaction, resultats, type ResultatCritere } from '../relecture/accord'
import { depotNavigateur as depot } from '../relecture/depot'
import { avisFictif, campagnesExemple } from '../relecture/exemple'
import { csvNotes, csvResultats, dossierJson, PORTEE } from '../relecture/exports'
import { INSTRUMENTS, versionsDe } from '../relecture/instruments'
import { avisVide, CRITERES, SEUILS_PROPOSES, type ActionElement, type Campagne, type ContenuAvis, type Expertise, type InstrumentRelu, type Note, type Tour } from '../relecture/modele'
import { annulerDecisionAvis, avisDuTour, avisRetenus, cloreTour, deciderAvis, deciderElement, decisionActive, decisionElement, deposer, inviter, manques, nonReinvites, ordrePour, ouvrirTour, preparerTour, type Contexte } from '../relecture/moteur'
import { JAMAIS, REGLES, signaux, VERSION_REGLES } from '../relecture/regles'
import { comparer, differences, type Changement } from '../relecture/versions'

const ONGLETS = [['tours', 'Tours'], ['avis', 'Donner un avis'], ['resultats', 'Résultats'], ['recevabilite', 'Avis reçus'], ['versions', 'Versions'], ['journal', 'Journal et export']] as const
type Onglet = (typeof ONGLETS)[number][0]
const TYPES = { questionnaire: 'Questionnaire', grille_observation: 'Grille d’auto-observation', autre: 'Autre instrument' }
const ETATS = { preparation: 'En préparation', ouvert: 'Ouvert', clos: 'Clos' }
const EXPERTISES: Record<Expertise, string> = { professionnelle: 'Professionnelle', scientifique: 'Scientifique', experientielle: 'Vécue (personne concernée)' }
const CONCLUSIONS = { favorable: 'Favorable', apres_corrections: 'Favorable après corrections', defavorable: 'Défavorable' }
const RESPONSABLE = 'Responsable de la relecture (fictif)'
const maintenant = (par: string): Contexte => {
  const d = new Date(), z = (n: number) => String(n).padStart(2, '0')
  return { par, le: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}` }
}
const jour = (d: string | null) => (d ? new Date(d).toLocaleDateString('fr-BE', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')
const nombre = (x: number | null) => (x === null ? '—' : arrondi(x).toLocaleString('fr-BE', { minimumFractionDigits: 2 }))

type Agir = (f: (c: Campagne) => Campagne) => boolean
interface Vue { c: Campagne; agir: Agir }

export function Relecture() {
  const [campagnes, setCampagnes] = useState<Campagne[]>(() => depot.lire() ?? campagnesExemple())
  const [id, setId] = useState(campagnes[0].id)
  const [onglet, setOnglet] = useState<Onglet>('tours')
  const [erreur, setErreur] = useState<string | null>(null)
  useEffect(() => { depot.ecrire(campagnes) }, [campagnes])
  const c = campagnes.find((x) => x.id === id) ?? campagnes[0]
  const inst = c.tours.at(-1)?.instrument ?? versionsDe(c.instrument).at(-1)!
  const agir: Agir = (f) => {
    try {
      const n = f(c)
      setCampagnes((l) => l.map((x) => (x.id === n.id ? n : x))); setErreur(null); return true
    } catch (e) { setErreur((e as Error).message); return false }
  }
  const sansCampagne = [...new Set(INSTRUMENTS.map((i) => i.id))].filter((i) => !campagnes.some((x) => x.instrument === i))
  const vue = { c, agir }
  return (
    <div className="relecture">
      <p className="chapeau">Des professionnels relisent un instrument, tour après tour. Le même module sert pour tous les questionnaires et toutes les grilles de MAAT.</p>
      <p className="encadre"><strong>Exemple fictif.</strong> Les relecteurs, leurs notes et leurs commentaires sont inventés : aucun professionnel n’a relu ces instruments.
        N’écrivez ici aucun nom ni aucune donnée réelle.</p>
      <label className="choix-instrument">Instrument relu{' '}
        <select value={c.id} onChange={(e) => { setId(e.target.value); setErreur(null) }}>
          {campagnes.map((x) => <option key={x.id} value={x.id}>{versionsDe(x.instrument)[0]?.titre ?? x.instrument}</option>)}
        </select></label>
      {sansCampagne.map((i) => <button key={i} className="bouton secondaire" onClick={() => {
        const n: Campagne = { id: `relecture-${i}`, instrument: i, relecteurs: [], tours: [], avis: [], decisionsAvis: [], decisionsElements: [], journal: [] }
        setCampagnes((l) => [...l, n]); setId(n.id) }}>Préparer la relecture de « {versionsDe(i)[0].titre} »</button>)}
      <p className="petit">{TYPES[inst.type]} · {inst.public} · {inst.etat}<br />{inst.mesure}</p>
      <div className="onglets" role="tablist" aria-label="Relecture">
        {ONGLETS.map(([k, l]) => <button key={k} role="tab" aria-selected={onglet === k} onClick={() => { setOnglet(k); setErreur(null) }}>{l}</button>)}
      </div>
      {erreur && <p className="encadre bloque" role="alert">{erreur}</p>}
      <div key={`${c.id}-${onglet}`}>
        {onglet === 'tours' && <Tours {...vue} />}
        {onglet === 'avis' && <DonnerAvis {...vue} />}
        {onglet === 'resultats' && <Resultats {...vue} />}
        {onglet === 'recevabilite' && <AvisRecus {...vue} />}
        {onglet === 'versions' && <Versions {...vue} />}
        {onglet === 'journal' && <Journal {...vue} reinitialiser={() => {
          if (confirm('Effacer vos essais et revenir à l’exemple de départ ?')) { depot.vider(); const n = campagnesExemple(); setCampagnes(n); setId(n[0].id) } }} />}
      </div>
    </div>
  )
}

/* ——— Tours ——— */
function Tours({ c, agir }: Vue) {
  const dernier = c.tours.at(-1)
  const versions = versionsDe(c.instrument)
  const [version, setVersion] = useState(versions.at(-1)!.version)
  return (
    <>
      {c.tours.map((t) => <CarteTour key={t.numero} c={c} t={t} agir={agir} />)}
      {(!dernier || dernier.etat === 'clos') && (
        <Section titre={`Préparer le tour ${(dernier?.numero ?? 0) + 1}`}>
          <label>Version à relire <select value={version} onChange={(e) => setVersion(e.target.value)}>{versions.map((v) => <option key={v.version}>{v.version}</option>)}</select></label>
          <p className="petit">Repère : 8 à 12 relecteurs au premier tour, 3 à 5 ensuite.</p>
          <button className="bouton" onClick={() => agir((x) => preparerTour(x, maintenant(RESPONSABLE), { instrument: versions.find((v) => v.version === version)!, seuils: SEUILS_PROPOSES }))}>Préparer ce tour</button>
        </Section>
      )}
      <Section titre="Ce qu’une relecture permet de dire">
        <dl className="fiche">
          <dt>Mise en place technique</dt><dd>L’écran fonctionne et les calculs sont contrôlés. Cela ne dit rien de la qualité du contenu.</dd>
          <dt>Relecture professionnelle</dt><dd>Des relecteurs jugent le contenu pertinent et clair. On peut écrire « relu par des professionnels », jamais « validé ».</dd>
          <dt>Validation scientifique</dt><dd>Compréhension, fidélité, structure et usage clinique s’étudient avec de vraies personnes, dans un cadre éthique et juridique. Ce module ne s’en charge pas.</dd>
        </dl>
      </Section>
    </>
  )
}

function CarteTour({ c, t, agir }: Vue & { t: Tour }) {
  const recus = avisDuTour(c, t.numero)
  const [code, setCode] = useState(''); const [expertise, setExpertise] = useState<Expertise>('professionnelle')
  const exclus = nonReinvites(c)
  const connus = c.relecteurs.filter((r) => !t.relecteurs.includes(r.code))
  return (
    <Section titre={`Tour ${t.numero} · version ${t.version}`}>
      <p><span className={`statut ${t.etat === 'clos' ? 'statut-valide' : ''}`}>{ETATS[t.etat]}</span>{' '}
        {t.etat === 'preparation' ? `${t.relecteurs.length} relecteur(s) invité(s)` : `${recus.length} avis reçus sur ${t.relecteurs.length}`}
        {t.ouvertLe && ` · ouvert le ${jour(t.ouvertLe)}`}{t.closLe && ` · clos le ${jour(t.closLe)}`}</p>
      <p className="petit">Seuil par élément : {nombre(t.seuils.element)} · moyenne visée à partir du tour 2 : {nombre(t.seuils.moyenne)} · aucun indice sous {t.seuils.minimum} avis · critères d’exclusion {t.regles}
        {t.etat === 'preparation' ? ' (figés à l’ouverture)' : ' (figés)'}</p>
      <ul className="panel-relecteurs">{t.relecteurs.map((r) => {
        const x = c.relecteurs.find((y) => y.code === r)
        return <li key={r}><strong>{r}</strong> <span className="petit">{x ? EXPERTISES[x.expertise] : ''}{x?.profil ? ` · ${x.profil}` : ''}</span>{t.etat !== 'preparation' && (recus.some((a) => a.relecteur === r) ? <span className="ok"> reçu</span> : <span className="petit"> · attendu</span>)}</li>
      })}</ul>
      {t.etat === 'preparation' && (
        <>
          {connus.length > 0 && <div className="boutons">{connus.map((r) => exclus.includes(r.code)
            ? <span key={r.code} className="petit ecarte">{r.code} : non réinvité</span>
            : <button key={r.code} className="bouton secondaire" onClick={() => agir((x) => inviter(x, maintenant(RESPONSABLE), t.numero, r))}>+ {r.code}</button>)}</div>}
          <form className="ajout-relecteur" onSubmit={(e) => { e.preventDefault(); if (agir((x) => inviter(x, maintenant(RESPONSABLE), t.numero, { code: code.trim().toUpperCase(), expertise, profil: '' }))) setCode('') }}>
            <label>Nouveau code <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="R9" maxLength={6} size={6} /></label>
            <label>Expertise <select value={expertise} onChange={(e) => setExpertise(e.target.value as Expertise)}>{Object.entries(EXPERTISES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
            <button className="bouton secondaire">Inviter</button>
          </form>
          <button className="bouton" disabled={t.relecteurs.length < t.seuils.minimum} onClick={() => agir((x) => ouvrirTour(x, maintenant(RESPONSABLE), t.numero))}>Ouvrir le tour</button>
          {t.relecteurs.length < t.seuils.minimum && <p className="petit">Il faut au moins {t.seuils.minimum} relecteurs.</p>}
        </>
      )}
      {t.etat === 'ouvert' && (
        <>
          <p className="petit">Les notes restent cachées jusqu’à la clôture, pour que chaque avis reste indépendant.</p>
          <button className="bouton" disabled={!recus.length} onClick={() => {
            const m = t.relecteurs.length - recus.length
            if (!m || confirm(`${m} avis manque(nt) encore. Clore quand même ?`)) agir((x) => cloreTour(x, maintenant(RESPONSABLE), t.numero)) }}>Clore le tour</button>
        </>
      )}
    </Section>
  )
}

/* ——— Donner un avis ——— */
function DonnerAvis({ c, agir }: Vue) {
  const t = c.tours.find((x) => x.etat === 'ouvert')
  const attendu = t?.relecteurs.find((r) => !avisDuTour(c, t.numero).some((a) => a.relecteur === r)) ?? t?.relecteurs[0] ?? ''
  const [qui, setQui] = useState(attendu)
  const [depose, setDepose] = useState<string | null>(null)
  if (!t) return <p className="encadre">Aucun tour n’est ouvert pour cet instrument. Ouvrez-en un dans l’onglet « Tours ».</p>
  return (
    <>
      <label className="choix-instrument">Vous jouez le rôle de{' '}
        <select value={qui} onChange={(e) => { setQui(e.target.value); setDepose(null) }}>{t.relecteurs.map((r) => <option key={r}>{r}</option>)}</select></label>
      <p className="petit">Dans l’application, chaque relecteur n’aura accès qu’à son propre avis.</p>
      {depose === qui ? <p className="encadre"><span className="ok">Avis déposé.</span> Il ne peut plus être modifié, seulement remplacé jusqu’à la clôture.{' '}
          <button className="lien" onClick={() => setDepose(null)}>Le remplacer</button></p>
        : <Formulaire key={`${t.numero}-${qui}`} c={c} t={t} qui={qui} agir={agir} fini={() => setDepose(qui)} />}
    </>
  )
}

function Formulaire({ c, t, qui, agir, fini }: Vue & { t: Tour; qui: string; fini: () => void }) {
  const inst = t.instrument
  const cle = `${c.id}-T${t.numero}-${qui}`
  const precedent = avisDuTour(c, t.numero).find((a) => a.relecteur === qui)
  const [a, setA] = useState<ContenuAvis>(() => {
    const b = depot.lireBrouillon(cle)
    if (b) return { ...avisVide(), ...b }
    return precedent ? structuredClone({ notes: precedent.notes, exhaustivite: precedent.exhaustivite, reponses: precedent.reponses, alerte: precedent.alerte, conclusion: precedent.conclusion,
      accordUtilisation: precedent.accordUtilisation, participationRedaction: precedent.participationRedaction, interetFinancier: precedent.interetFinancier, lienAuteur: precedent.lienAuteur }) : avisVide()
  })
  const maj = (p: Partial<ContenuAvis>) => setA((x) => { const n = { ...x, ...p }; depot.ecrireBrouillon(cle, n); return n })
  const ordre = useMemo(() => ordrePour(inst.elements, cle), [inst, cle])
  const noter = (e: string, k: string, p: Partial<Note>) => maj({ notes: { ...a.notes, [e]: { ...a.notes[e], [k]: { ...(a.notes[e]?.[k] ?? { valeur: 4, commentaire: '' }), ...p } } } })
  const reste = manques(a, inst, CRITERES)
  const faits = inst.elements.filter((e) => CRITERES.every((k) => a.notes[e.id]?.[k.id])).length
  return (
    <>
      {precedent && <p className="encadre">{qui} a déjà déposé un avis. Un nouveau dépôt le remplacera ; l’ancien restera dans l’historique.</p>}
      <Section titre="Avant de commencer">
        <p>{inst.mesure}</p>
        <dl className="fiche">{CRITERES.map((k) => <div key={k.id} className="paire"><dt>{k.libelle}</dt><dd>{k.consigne} <span className="petit">{k.niveaux.map((n, i) => `${i + 1} ${n.toLowerCase()}`).join(' · ')}</span></dd></div>)}</dl>
        <p className="petit">Une note de 1, 2 ou 3 demande une explication. Les éléments apparaissent dans un ordre tiré au sort, différent pour chacun.</p>
        <button className="bouton secondaire" onClick={() => maj(avisFictif(inst, { [ordre[0].id]: { c: [3, 'Commentaire fictif : préciser le contexte.'] } }))}>Remplir avec un avis fictif</button>
      </Section>
      <p className="avancement" aria-live="polite">{faits} élément(s) noté(s) sur {inst.elements.length}</p>
      {ordre.map((e, i) => {
        const d = inst.domaines.find((x) => x.id === e.domaine)
        return (
          <section className="carte element-relu" key={e.id}>
            <p className="petit">{i + 1} / {ordre.length} · {d?.libelle}</p>
            <p className="texte-relu">{e.texte}</p>
            <p className="petit">{d?.definition}</p>
            {CRITERES.map((k) => {
              const n = a.notes[e.id]?.[k.id]
              return (
                <fieldset key={k.id}>
                  <legend>{k.libelle}</legend>
                  <div className="notes-1-4">{([1, 2, 3, 4] as const).map((v) => (
                    <label key={v} className={n?.valeur === v ? 'choisi' : ''}><input type="radio" name={`${e.id}-${k.id}`} checked={n?.valeur === v} onChange={() => noter(e.id, k.id, { valeur: v })} />
                      <strong>{v}</strong> <span>{k.niveaux[v - 1]}</span></label>))}</div>
                  {n && <textarea aria-label={`Commentaire, ${k.libelle}`} rows={2} value={n.commentaire} onChange={(ev) => noter(e.id, k.id, { commentaire: ev.target.value })}
                    placeholder={n.valeur < 4 ? 'Expliquez, ou proposez une autre formulation (demandé)' : 'Commentaire facultatif'} />}
                </fieldset>
              )
            })}
          </section>
        )
      })}
      <Section titre="Que manque-t-il ? Que faudrait-il retirer ?">
        {inst.domaines.map((d) => {
          const x = a.exhaustivite[d.id] ?? { ajouter: '', retirer: '' }
          const m = (p: Partial<typeof x>) => maj({ exhaustivite: { ...a.exhaustivite, [d.id]: { ...x, ...p } } })
          return <details key={d.id}><summary>{d.libelle}</summary><p className="petit">{d.definition}</p>
            <label>À ajouter<textarea rows={2} value={x.ajouter} onChange={(e) => m({ ajouter: e.target.value })} /></label>
            <label>À retirer<textarea rows={2} value={x.retirer} onChange={(e) => m({ retirer: e.target.value })} /></label></details>
        })}
      </Section>
      <Section titre="Questions d’ensemble">
        {inst.questions.map((q) => <label key={q.id} className="bloc">{q.texte}<textarea rows={2} value={a.reponses[q.id] ?? ''} onChange={(e) => maj({ reponses: { ...a.reponses, [q.id]: e.target.value } })} /></label>)}
        <label className="bloc">Voyez-vous un risque pour certaines personnes ? Lesquelles ?<textarea rows={2} value={a.alerte} onChange={(e) => maj({ alerte: e.target.value })} /></label>
        <p className="petit">Un risque signalé est toujours examiné, même si votre avis n’entre pas dans le calcul.</p>
      </Section>
      <Section titre="Vos déclarations et votre conclusion">
        <label className="case"><input type="checkbox" checked={a.participationRedaction} onChange={(e) => maj({ participationRedaction: e.target.checked })} /> J’ai participé à la rédaction de cet instrument</label>
        <label className="case"><input type="checkbox" checked={a.interetFinancier} onChange={(e) => maj({ interetFinancier: e.target.checked })} /> J’ai un intérêt financier direct dans son résultat</label>
        <label className="bloc">Lien avec l’auteur, s’il y en a un (déclaré, sans conséquence sur la prise en compte)<input value={a.lienAuteur} onChange={(e) => maj({ lienAuteur: e.target.value })} /></label>
        <label className="case"><input type="checkbox" checked={a.accordUtilisation} onChange={(e) => maj({ accordUtilisation: e.target.checked })} /> J’accepte que mes remarques servent à corriger l’instrument <span className="petit">(accord provisoire : le texte sur les droits reste à rédiger avec un juriste)</span></label>
        <fieldset><legend>Conclusion</legend><div className="notes-1-4 trois">{Object.entries(CONCLUSIONS).map(([k, l]) => <label key={k} className={a.conclusion === k ? 'choisi' : ''}><input type="radio" name="conclusion" checked={a.conclusion === k} onChange={() => maj({ conclusion: k as ContenuAvis['conclusion'] })} /> {l}</label>)}</div></fieldset>
        {reste.length > 0 && <p className="petit">Il manque : {reste.join(', ')}.</p>}
        <button className="bouton" disabled={reste.length > 0} onClick={() => { if (agir((x) => deposer(x, maintenant(qui), t.numero, qui, a, CRITERES))) { depot.ecrireBrouillon(cle, null); fini(); scrollTo(0, 0) } }}>Déposer mon avis</button>
      </Section>
    </>
  )
}

/* ——— Résultats ——— */
function useTourClos(c: Campagne): [Tour | undefined, ReactNode] {
  const clos = c.tours.filter((t) => t.etat === 'clos')
  const [n, setN] = useState(clos.at(-1)?.numero ?? 0)
  const t = clos.find((x) => x.numero === n)
  return [t, t ? (clos.length > 1 && <label className="choix-instrument">Tour <select value={n} onChange={(e) => setN(Number(e.target.value))}>{clos.map((x) => <option key={x.numero} value={x.numero}>{x.numero} · version {x.version}</option>)}</select></label>)
    : <p className="encadre">Aucun tour clos. Les avis et les résultats apparaissent après la clôture.</p>]
}

function Indice({ r, tous, change }: { r: ResultatCritere; tous: ResultatCritere; change: boolean }) {
  return <><span className={`indice indice-${r.verdict}`}>{nombre(r.ivc)}</span>{' '}
    <span className="petit">{r.accord} sur {r.n} · {r.verdict === 'atteint' ? 'seuil atteint' : r.verdict === 'a_revoir' ? 'à revoir' : 'trop peu de notes'}</span>
    {change && <><br /><span className="attention petit">Avec tous les avis : {nombre(tous.ivc)}, {tous.verdict === 'atteint' ? 'seuil atteint' : tous.verdict === 'a_revoir' ? 'à revoir' : 'trop peu de notes'}</span></>}</>
}

function Resultats({ c, agir }: Vue) {
  const [t, choix] = useTourClos(c)
  const [filtre, setFiltre] = useState<'tous' | 'revoir' | 'commentes'>('revoir')
  if (!t) return choix
  const inst = t.instrument, retenus = avisRetenus(c, t.numero), tous = avisDuTour(c, t.numero)
  const lignes = resultats(inst, CRITERES, retenus, tous, t.seuils)
  const aRevoir = (l: (typeof lignes)[number]) => CRITERES.some((k) => l.parCritere[k.id].retenus.verdict !== 'atteint' || l.parCritere[k.id].change)
  const remarques = (e: string) => tous.flatMap((a) => CRITERES.flatMap((k) => { const n = a.notes[e]?.[k.id]; return n?.commentaire.trim() ? [{ a, k, n }] : [] }))
  const visibles = lignes.filter((l) => filtre === 'tous' || (filtre === 'revoir' ? aRevoir(l) : remarques(l.element).length))
  const alertes = tous.filter((a) => a.alerte.trim())
  const manquants = inst.domaines.flatMap((d) => tous.flatMap((a) => { const x = a.exhaustivite[d.id]; return [x?.ajouter.trim() && { d, a, s: 'Ajouter', x: x.ajouter }, x?.retirer.trim() && { d, a, s: 'Retirer', x: x.retirer }].filter((y) => !!y) }))
  return (
    <>
      {choix}
      {alertes.length > 0 && <div className="encadre bloque"><strong>Risque signalé, à examiner en premier</strong>{alertes.map((a) => <p key={a.id}>{a.relecteur} : {a.alerte}</p>)}</div>}
      <Section titre={`Accord au tour ${t.numero}, version ${t.version}`}>
        <div className="grille2">{CRITERES.map((k) => {
          const ok = lignes.filter((l) => l.parCritere[k.id].retenus.verdict === 'atteint').length, m = ivcMoyen(lignes, k.id)
          return <div className="tuile" key={k.id}><h4>{k.libelle}</h4><p className="grand">{ok} / {lignes.length}</p><p className="petit">éléments au seuil de {nombre(t.seuils.element)}<br />Indice moyen : {nombre(m)}
            {t.numero >= 2 && m !== null && (arrondi(m) >= t.seuils.moyenne ? <span className="ok"> · objectif atteint</span> : <span className="attention"> · sous {nombre(t.seuils.moyenne)}</span>)}</p></div>
        })}</div>
        <p>{retenus.length} avis comptés sur {tous.length} reçus. Conclusions : {Object.entries(CONCLUSIONS).map(([k, l]) => `${l.toLowerCase()} ${tous.filter((a) => a.conclusion === k).length}`).join(', ')}.</p>
        <p className="petit">{PORTEE} L’indice est la part des relecteurs qui donnent 3 ou 4. Avec 3 ou 4 relecteurs, le seuil demande l’unanimité.</p>
      </Section>
      <div className="choix filtres-resultats" role="group" aria-label="Éléments affichés">
        {([['revoir', `À revoir (${lignes.filter(aRevoir).length})`], ['commentes', `Commentés (${lignes.filter((l) => remarques(l.element).length).length})`], ['tous', `Tous (${lignes.length})`]] as const).map(([k, l]) =>
          <button key={k} className={filtre === k ? 'choisi' : ''} aria-pressed={filtre === k} onClick={() => setFiltre(k)}>{l}</button>)}</div>
      {!visibles.length && <p className="encadre">Aucun élément à afficher ici.</p>}
      {visibles.map((l) => {
        const e = inst.elements.find((x) => x.id === l.element)!
        const de = decisionElement(c, t.numero, e.id)
        return (
          <section className="carte" key={e.id}>
            <p className="petit">{inst.domaines.find((d) => d.id === e.domaine)?.libelle} · {e.id}</p>
            <p className="texte-relu">{e.texte}</p>
            <dl className="fiche">{CRITERES.map((k) => { const x = l.parCritere[k.id]; return <div className="paire" key={k.id}><dt>{k.libelle}</dt><dd><Indice r={x.retenus} tous={x.tous} change={x.change} /> <span className="petit">· kappa {nombre(x.retenus.kappa)}</span></dd></div> })}</dl>
            {remarques(e.id).length > 0 && <ul className="remarques">{remarques(e.id).map(({ a, k, n }) => <li key={a.id + k.id}><strong>{a.relecteur}</strong> <span className="petit">{k.libelle.toLowerCase()} {n.valeur}{decisionActive(c, a.id)?.effet === 'ecarte_du_calcul' ? ', non compté' : ''}</span> {n.commentaire}</li>)}</ul>}
            {de ? <p className="avis"><strong>Décision : {de.action}.</strong> {de.motif} <span className="petit">{jour(de.le)}</span></p> : null}
            <DeciderElement nouveau={!de} valider={(x, m) => agir((y) => deciderElement(y, maintenant(RESPONSABLE), t.numero, e.id, x, m))} />
          </section>
        )
      })}
      {manquants.length > 0 && <Section titre="Ce qui manque, ce qu’il faudrait retirer"><ul>{manquants.map((m, i) => <li key={i}><strong>{m.s}</strong>, {m.d.libelle} : {m.x} <span className="petit">{m.a.relecteur}</span></li>)}</ul></Section>}
      <Section titre="Réponses aux questions d’ensemble">{inst.questions.map((q) => { const r = tous.filter((a) => a.reponses[q.id]?.trim()); return <div key={q.id}><h4>{q.texte}</h4>{r.length ? r.map((a) => <p key={a.id}><strong>{a.relecteur}</strong> {a.reponses[q.id]}</p>) : <p className="petit">Aucune réponse.</p>}</div> })}</Section>
    </>
  )
}

function DeciderElement({ nouveau, valider }: { nouveau: boolean; valider: (a: ActionElement, m: string) => boolean }) {
  const [action, setAction] = useState<ActionElement>('reformuler'); const [motif, setMotif] = useState('')
  return <details><summary>{nouveau ? 'Décider' : 'Revoir la décision'}</summary>
    <label>Décision <select value={action} onChange={(e) => setAction(e.target.value as ActionElement)}><option value="conserver">conserver</option><option value="reformuler">reformuler</option><option value="retirer">retirer</option></select></label>
    <label className="bloc">Motif<textarea rows={2} value={motif} onChange={(e) => setMotif(e.target.value)} /></label>
    <button className="bouton secondaire" disabled={!motif.trim()} onClick={() => { if (valider(action, motif)) setMotif('') }}>Enregistrer la décision</button></details>
}

/* ——— Avis reçus et recevabilité ——— */
function AvisRecus({ c, agir }: Vue) {
  const [t, choix] = useTourClos(c)
  return (
    <>
      {choix}
      {t && avisDuTour(c, t.numero).map((a) => {
        const d = decisionActive(c, a.id), r = c.relecteurs.find((x) => x.code === a.relecteur)
        const s = signaux(a, t.instrument, CRITERES, avisDuTour(c, t.numero))
        return (
          <section className="carte" key={a.id}>
            <header className="carte-titre"><h3>{a.relecteur}</h3><span className="petit">{r && EXPERTISES[r.expertise]} · déposé le {jour(a.deposeLe)}</span></header>
            <p>{a.conclusion && CONCLUSIONS[a.conclusion]} <span className="petit">· éléments notés 3 ou 4 : {CRITERES.map((k) => `${k.libelle.toLowerCase()} ${nombre(ratioSatisfaction(a, k.id))}`).join(', ')}</span></p>
            {a.lienAuteur && <p className="petit">Lien déclaré avec l’auteur : {a.lienAuteur}</p>}
            {s.length > 0 && <ul className="signaux">{s.map((x, i) => <li key={i}>{x.code !== 'info' && <span className="tag">{x.code}</span>}{x.texte}</li>)}</ul>}
            {d ? <div className="avis"><strong>{d.effet === 'ecarte_du_calcul' ? 'Écarté du calcul' : 'Non réinvité, avis compté'} ({d.critere}).</strong> {d.motif} <span className="petit">{jour(d.le)}</span><br />
              <button className="lien" onClick={() => { const m = prompt('Pourquoi annuler cette décision ?'); if (m) agir((x) => annulerDecisionAvis(x, maintenant(RESPONSABLE), a.id, m)) }}>Annuler la décision</button></div>
              : <DeciderAvis valider={(code, m) => agir((x) => deciderAvis(x, maintenant(RESPONSABLE), a.id, code, m))} />}
          </section>
        )
      })}
      <Section titre={`Critères d’exclusion, version ${VERSION_REGLES}`}>
        <p>Seul un fait vérifiable écarte un avis du calcul. Une manière de noter se signale, puis un humain décide s’il réinvite. Rien n’est automatique.</p>
        {(['ecarte_du_calcul', 'non_reinvite'] as const).map((f) => <div key={f}><h4>{f === 'ecarte_du_calcul' ? 'Écarter du calcul' : 'Ne pas réinviter, en gardant l’avis'}</h4>
          <ul className="regles">{REGLES.filter((r) => r.effet === f).map((r) => <li key={r.code}><span className="tag">{r.code}</span><strong>{r.libelle}.</strong> {r.justification} <span className="petit">{r.origine}.</span></li>)}</ul></div>)}
        <h4>Jamais un motif</h4><ul className="regles">{JAMAIS.map((x) => <li key={x}>{x}</li>)}</ul>
      </Section>
    </>
  )
}

function DeciderAvis({ valider }: { valider: (code: string, m: string) => boolean }) {
  const [code, setCode] = useState(REGLES[0].code); const [motif, setMotif] = useState('')
  const r = REGLES.find((x) => x.code === code)!
  return <details><summary>Prendre une décision sur cet avis</summary>
    <label className="bloc">Critère<select value={code} onChange={(e) => setCode(e.target.value)}>{REGLES.map((x) => <option key={x.code} value={x.code}>{x.code} {x.libelle}</option>)}</select></label>
    <p className="petit">Effet : {r.effet === 'ecarte_du_calcul' ? 'l’avis sort du calcul, mais reste lisible, et l’indice de tous les avis reste affiché.' : 'l’avis reste compté ; son auteur n’est pas invité au tour suivant.'}</p>
    <label className="bloc">Motif, avec les faits (15 caractères au moins)<textarea rows={2} value={motif} onChange={(e) => setMotif(e.target.value)} /></label>
    <button className="bouton secondaire" disabled={motif.trim().length < 15} onClick={() => valider(code, motif)}>Enregistrer</button></details>
}

/* ——— Versions ——— */
const CHANGEMENTS: Record<Changement, string> = { inchange: 'Inchangé', reformule: 'Reformulé', deplace: 'Changé de domaine', ajoute: 'Ajouté', retire: 'Retiré' }
function Versions({ c }: Vue) {
  const liste = useMemo(() => {
    const m = new Map<string, InstrumentRelu>()
    for (const i of versionsDe(c.instrument)) m.set(i.version, i)
    for (const t of c.tours) m.set(t.version, t.instrument) // le texte réellement soumis prime
    return [...m.values()].sort((a, b) => a.version.localeCompare(b.version, 'fr', { numeric: true }))
  }, [c])
  const [va, setVa] = useState(liste.at(-2)?.version ?? liste[0].version), [vb, setVb] = useState(liste.at(-1)!.version)
  const a = liste.find((i) => i.version === va)!, b = liste.find((i) => i.version === vb)!
  if (liste.length < 2) return <p className="encadre">Il n’existe qu’une version de cet instrument. La comparaison apparaîtra avec la suivante.</p>
  const tourDe = (v: string) => c.tours.filter((t) => t.version === v && t.etat === 'clos').at(-1)
  const ta = tourDe(va), tb = tourDe(vb)
  const res = (t: Tour | undefined) => t && resultats(t.instrument, CRITERES, avisRetenus(c, t.numero), avisDuTour(c, t.numero), t.seuils)
  const ra = res(ta), rb = res(tb)
  const l = comparer(a, b), changes = l.filter((x) => x.changement !== 'inchange')
  const ind = (r: typeof ra, id: string) => { const x = r?.find((y) => y.element === id); return x ? CRITERES.map((k) => `${k.libelle.toLowerCase()} ${nombre(x.parCritere[k.id].retenus.ivc)}`).join(', ') : 'pas encore relu' }
  const sel = (v: string, f: (x: string) => void, nom: string) => <label>{nom} <select value={v} onChange={(e) => f(e.target.value)}>{liste.map((i) => <option key={i.version}>{i.version}</option>)}</select></label>
  return (
    <>
      <div className="filtres">{sel(va, setVa, 'Comparer')}{sel(vb, setVb, 'avec')}</div>
      <p>{changes.length ? `${changes.length} élément(s) changé(s), ${l.length - changes.length} inchangé(s).` : 'Aucune différence.'}</p>
      {changes.map((x) => (
        <section className="carte" key={x.id}>
          <p className="petit"><span className="statut">{CHANGEMENTS[x.changement]}</span> {x.id}</p>
          <p className="texte-relu diff">{x.avant && x.apres ? differences(x.avant.texte, x.apres.texte).map((m, i) => <span key={i}>{m.type === 'ajout' ? <ins>{m.texte}</ins> : m.type === 'retrait' ? <del>{m.texte}</del> : m.texte} </span>) : x.apres ? <ins>{x.apres.texte}</ins> : <del>{x.avant?.texte}</del>}</p>
          <p className="petit">{x.avant && <>Version {va} : {ind(ra, x.id)}<br /></>}{x.apres && <>Version {vb} : {ind(rb, x.id)}</>}</p>
        </section>))}
      {!!b.revisions?.length && <Section titre={`Motifs déclarés pour la version ${vb}`}><ul>{b.revisions.map((r, i) => <li key={i}>{r.changement} <span className="petit">{r.motif}</span></li>)}</ul></Section>}
      <p className="petit">Un indice vaut pour le texte exact qui a été relu. Un élément reformulé doit être relu à nouveau.</p>
    </>
  )
}

/* ——— Journal et export ——— */
function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }))
  const a = document.createElement('a'); a.href = url; a.download = nom; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
function Journal({ c, reinitialiser }: Vue & { reinitialiser: () => void }) {
  const clos = c.tours.filter((t) => t.etat === 'clos')
  return (
    <>
      <Section titre="Exporter">
        {clos.map((t) => <div key={t.numero} className="boutons">
          <button className="bouton secondaire" onClick={() => telecharger(`${c.instrument}-tour${t.numero}-resultats-FICTIF.csv`, csvResultats(c, t.numero, CRITERES), 'text/csv;charset=utf-8')}>Tour {t.numero} : résultats (tableur)</button>
          <button className="bouton secondaire" onClick={() => telecharger(`${c.instrument}-tour${t.numero}-notes-FICTIF.csv`, csvNotes(c, t.numero, CRITERES), 'text/csv;charset=utf-8')}>Tour {t.numero} : notes et commentaires (tableur)</button></div>)}
        <button className="bouton secondaire" onClick={() => telecharger(`${c.instrument}-dossier-FICTIF.json`, dossierJson(c, CRITERES), 'application/json')}>Dossier complet (JSON)</button>
        <p className="petit">Le dossier contient les textes soumis, les avis des tours clos, les critères, les décisions et le journal : de quoi refaire les calculs.</p>
      </Section>
      <Section titre="Journal">
        <ul className="journal-acces">{[...c.journal].reverse().map((e, i) => <li key={i}><span className="date">{e.le.replace('T', ' ')}</span> <strong>{e.par}</strong> {e.action} {e.objet} {e.detail && <span className="petit">· {e.detail}</span>}</li>)}</ul>
        {!c.journal.length && <p className="petit">Rien encore.</p>}
      </Section>
      <button className="bouton secondaire" onClick={reinitialiser}>Revenir à l’exemple de départ</button>
    </>
  )
}
