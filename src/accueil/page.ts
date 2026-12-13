// Branchement du prototype d'entretien d'accueil sur la page d'accueil (index.html, écrans « entretien » et « recap »).
// L'état de l'entretien vit en mémoire (variable de ce module) : rien n'est écrit tant que la personne ne choisit pas
// « Garder ce résumé », et alors seulement dans le stockage de SESSION du navigateur. Aucun envoi réseau.

import { arreter, demarrer, nePasRepondre, pause, repondre, type EtatEntretien, type Resultat } from './moteur'
import {
  construireSynthese, corrigerRubrique, garderResume, neRienGarder, supprimerRubrique, texteRubrique, type Synthese,
} from './synthese'
import type { ObjectifId } from './canevas'

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null

let etat: EtatEntretien | undefined
let synthese: Synthese | undefined
let modeOral = false

function aller(ecran: string) {
  // Réutilise la navigation de la page (écouteur sur [data-aller]).
  const a = document.createElement('a')
  a.href = '#'; a.dataset.aller = ecran; a.hidden = true
  document.body.appendChild(a); a.click(); a.remove()
}

function contexte() {
  const coches = document.querySelectorAll('#motifs input:checked').length > 0
  const resume = $('resumeMotifs')?.textContent ?? ''
  return {
    motifs: coches ? resume.split(' · ').map(s => s.trim()).filter(Boolean) : [],
    texteLibre: ($('texteLibre') as HTMLTextAreaElement | null)?.value ?? '',
  }
}

function bulle(qui: 'agent' | 'personne', texte: string, origine?: string) {
  const d = document.createElement('div')
  d.className = `bulle ${qui}`
  const q = document.createElement('span')
  q.className = 'qui'
  q.textContent = qui === 'agent' ? "Agent d'accueil" : origine === 'expression_libre' ? 'Vous (écrit sur la page d’accueil)' : 'Vous'
  d.append(q, document.createTextNode(texte))
  return d
}

function afficherEntretien() {
  const fil = $('filEntretien'); if (!fil || !etat) return
  fil.replaceChildren(...etat.tours.map(t => bulle(t.qui, t.texte, t.origine)))
  const fini = ['termine', 'vigilance', 'indisponible'].includes(etat.phase)
  const zone = $<HTMLTextAreaElement>('reponseEntretien')
  if (zone) { zone.disabled = fini; zone.placeholder = etat.phase === 'pause' ? 'En pause. Écrivez quand vous voulez reprendre…' : 'Écrire ici…' }
  for (const id of ['envoyerEntretien', 'btnNePas', 'btnPause']) { const b = $<HTMLButtonElement>(id); if (b) b.disabled = fini }
  const vig = etat.phase === 'vigilance'
  $('aideVigilance')!.hidden = !vig
  $('btnTerminer')!.hidden = vig || etat.phase === 'indisponible'
  $('btnTerminer')!.textContent = etat.phase === 'termine' ? "Voir ce que j'ai compris" : 'Terminer et voir le résumé'
  $('btnTerminer')!.classList.toggle('plein', true)
  $('lienArreter')!.hidden = vig
  $('noteOral')!.hidden = !modeOral
  fil.lastElementChild?.scrollIntoView({ block: 'nearest' })
}

function appliquer(r: Resultat) { etat = r.etat; synthese = undefined; afficherEntretien() }

function commencer(force = false) {
  if (etat && !force) { afficherEntretien(); return }
  appliquer(demarrer(contexte()))
  $<HTMLTextAreaElement>('reponseEntretien')?.focus()
}

function versResume() {
  if (!etat) return
  if (!['termine', 'vigilance', 'indisponible'].includes(etat.phase)) etat = arreter(etat).etat
  synthese = construireSynthese(etat)
  afficherResume()
  aller('recap')
}

// --- Résumé -------------------------------------------------------------------------------------------------------

function afficherResume() {
  const dl = $('recapListe'); if (!dl || !synthese) return
  $('recapExemple')!.hidden = true
  const s = synthese
  dl.replaceChildren(...s.rubriques.flatMap(r => {
    const dt = document.createElement('dt')
    dt.textContent = r.titre + ' '
    const modif = document.createElement('span'); modif.className = 'modif'
    const corr = document.createElement('a'); corr.href = '#'; corr.textContent = 'corriger'; corr.dataset.corriger = r.objectif
    const sup = document.createElement('a'); sup.href = '#'; sup.textContent = 'supprimer'; sup.dataset.supprimer = r.objectif
    modif.append('· ', corr, ' · ', sup); dt.append(modif)
    const dd = document.createElement('dd')
    const t = texteRubrique(r)
    if (r.statut === 'pas_abordee' || r.statut === 'refusee' || r.statut === 'supprimee') { const i = document.createElement('i'); i.textContent = t; dd.append(i) }
    else dd.textContent = t
    if (r.statut === 'reformulation') dd.append(Object.assign(document.createElement('span'), { className: 'pourquoi sans', textContent: ' (reformulation de l’agent : à vous de dire si elle est juste)' }))
    if (r.statut === 'corrigee') dd.append(Object.assign(document.createElement('span'), { className: 'pourquoi sans', textContent: ' (corrigé par vous)' }))
    if (r.verifie === true) dd.append(Object.assign(document.createElement('span'), { className: 'pourquoi sans', textContent: ' (vérifié avec vous pendant l’entretien)' }))
    return [dt, dd]
  }))
  const besoins = $('recapBesoins')!
  besoins.replaceChildren(...(s.besoinsExprimes.length
    ? s.besoinsExprimes.map(b => Object.assign(document.createElement('li'), { textContent: `« ${b} »` }))
    : [Object.assign(document.createElement('li'), { textContent: 'Aucun besoin exprimé pendant l’entretien.' })]))
  $('recapBesoinsBloc')!.hidden = false
  const pistes = $('recapPistes')!
  pistes.replaceChildren(...s.pistes.map(p => {
    const c = document.createElement('div'); c.className = 'carte'
    c.append(Object.assign(document.createElement('span'), { className: 'etiquette', textContent: p.etiquette }),
      Object.assign(document.createElement('h3'), { textContent: p.titre }),
      Object.assign(document.createElement('p'), { className: 'pourquoi', textContent: `Proposé par l’agent : ${p.raison}` }))
    return c
  }))
  $('recapEtat')!.textContent = ''
}

function initialiser() {
  const ecran = $('entretien'); if (!ecran) return
  // Démarre l'entretien quand l'écran devient visible.
  new MutationObserver(() => { if (ecran.classList.contains('actif')) commencer() }).observe(ecran, { attributes: true, attributeFilter: ['class'] })
  document.addEventListener('click', e => {
    const t = e.target as HTMLElement
    if (t.closest('[data-mode="oral"]')) modeOral = true
    else if (t.closest('[data-aller="entretien"]')) modeOral = false
  }, true)
  if (ecran.classList.contains('actif')) commencer()

  $('formEntretien')!.addEventListener('submit', e => {
    e.preventDefault()
    const zone = $<HTMLTextAreaElement>('reponseEntretien')!
    if (!etat || !zone.value.trim()) return
    appliquer(repondre(etat, zone.value)); zone.value = ''; zone.focus()
  })
  $('reponseEntretien')!.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $<HTMLFormElement>('formEntretien')!.requestSubmit() }
  })
  $('btnNePas')!.addEventListener('click', () => etat && appliquer(nePasRepondre(etat)))
  $('btnPause')!.addEventListener('click', () => etat && appliquer(pause(etat)))
  $('btnRecommencer')!.addEventListener('click', () => commencer(true))
  $('btnTerminer')!.addEventListener('click', versResume)
  $('lienArreter')!.addEventListener('click', e => { e.preventDefault(); versResume() })
  $('micEntretien')!.addEventListener('click', () => { modeOral = true; afficherEntretien() })

  $('recapListe')!.addEventListener('click', e => {
    const a = (e.target as HTMLElement).closest('a'); if (!a || !synthese) return
    e.preventDefault()
    const id = (a.dataset.corriger ?? a.dataset.supprimer) as ObjectifId | undefined; if (!id) return
    if (a.dataset.supprimer) synthese = supprimerRubrique(synthese, id)
    else {
      const actuel = synthese.rubriques.find(r => r.objectif === id)!
      const texte = window.prompt('Écrivez cette rubrique avec vos mots (laisser vide pour la supprimer) :', actuel.citations.join(' '))
      if (texte === null) return
      synthese = corrigerRubrique(synthese, id, texte)
    }
    afficherResume()
  })
  $('btnGarder')!.addEventListener('click', () => {
    if (!synthese) { $('recapEtat')!.textContent = 'Exemple : aucun entretien n’a eu lieu, il n’y a rien à garder.'; return }
    try { garderResume(sessionStorage, synthese) } catch { /* stockage indisponible : rien n'est gardé */ }
    $('recapEtat')!.textContent = 'Gardé sur cet appareil le temps de cette session seulement (démonstration) : rien n’est envoyé, tout disparaît à la fermeture de l’onglet.'
  })
  $('btnRienGarder')!.addEventListener('click', () => {
    etat = undefined; synthese = undefined
    document.querySelectorAll<HTMLInputElement>('#motifs input').forEach(i => { i.checked = false })
    const libre = $<HTMLTextAreaElement>('texteLibre'); if (libre) { libre.value = ''; libre.dispatchEvent(new Event('input')) }
    // Effacer APRÈS la remise à zéro des champs : la page réécrit ses réponses à chaque saisie.
    try { neRienGarder(sessionStorage) } catch { /* rien à effacer */ }
    $('filEntretien')?.replaceChildren()
    $('recapListe')!.replaceChildren(Object.assign(document.createElement('dd'), { textContent: 'Résumé effacé.' }))
    $('recapBesoinsBloc')!.hidden = true
    $('recapPistes')!.replaceChildren()
    $('recapEtat')!.textContent = 'Rien n’a été gardé : vos réponses et l’entretien ont été effacés.'
  })
}

initialiser()
