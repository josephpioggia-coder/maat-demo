// Matrice des accès MAAT — règles appliquées côté serveur dans l'application cible (V0.5 § 13, V0.6 § 2).
// Alignée sur maat/privacy/MAAT_ACCESS_CONTROL_MATRIX.md (zones Z1 à Z8).
// Ici elles tournent dans le navigateur sur des données fictives, mais c'est le même code, testé.

export const DOMAINES = [
  { id: 'identification', libelle: 'Identification' },
  { id: 'journal', libelle: 'Journal et conversations' },
  { id: 'pedagogie', libelle: 'Formation (Academy)' },
  { id: 'analyses', libelle: 'Hypothèses et analyses' },
  { id: 'clinique', libelle: 'Notes cliniques du professionnel' },
  { id: 'avis', libelle: 'Avis thérapeutiques' },
  { id: 'supervision', libelle: 'Supervision' },
  { id: 'recherche', libelle: 'Recherche' },
  { id: 'technique', libelle: 'Technique et administratif' },
] as const
export type Domaine = (typeof DOMAINES)[number]['id']

export const ROLES = [
  { id: 'participant', libelle: 'Participant·e' },
  { id: 'psychologue', libelle: 'Psychologue' },
  { id: 'superviseur', libelle: 'Superviseur' },
  { id: 'orchestrateur', libelle: 'Agents IA (orchestrateur)' },
  { id: 'chercheur', libelle: 'Chercheur' },
  { id: 'administrateur', libelle: 'Administrateur technique' },
] as const
export type Role = (typeof ROLES)[number]['id']

export type Finalite = 'fonctionnement' | 'analyse_ia' | 'accompagnement' | 'supervision' | 'recherche' | 'communication'

export interface Partage {
  id: string
  beneficiaire: Role
  finalite: Finalite
  domaines: Domaine[]
  depuis: string | null
  jusqu_au: string | null
  actif: boolean
}
export interface Consentement {
  id: string
  finalite: Finalite
  libelle: string
  obligatoire: boolean
  accorde: boolean
}

export type NiveauAcces = 'oui' | 'non' | 'exceptionnel' | 'a_definir'
export interface Decision { acces: NiveauAcces; raison: string }

export interface Contexte {
  partages: Partage[]
  consentements: Consentement[]
  aujourdhui: string // AAAA-MM-JJ
}

const oui = (raison: string): Decision => ({ acces: 'oui', raison })
const non = (raison: string): Decision => ({ acces: 'non', raison })

function consenti(ctx: Contexte, f: Finalite) {
  return ctx.consentements.some((c) => c.finalite === f && c.accorde)
}

/** Partage actif, non expiré, pour ce bénéficiaire et cette finalité. */
export function partageActif(ctx: Contexte, role: Role, f: Finalite): Partage | undefined {
  return ctx.partages.find(
    (p) => p.beneficiaire === role && p.finalite === f && p.actif &&
      (!p.depuis || p.depuis <= ctx.aujourdhui) && (!p.jusqu_au || ctx.aujourdhui <= p.jusqu_au),
  )
}

export function decider(role: Role, domaine: Domaine, ctx: Contexte): Decision {
  switch (role) {
    case 'participant':
      if (domaine === 'clinique') return { acces: 'a_definir', raison: 'Selon le droit belge des patients, par procédure : régime à définir (correctif V0.6, point 10)' }
      if (domaine === 'supervision') return { acces: 'a_definir', raison: 'Information qu’une supervision a eu lieu ; contenu : à définir' }
      return oui('Ses propres données')
    case 'psychologue': {
      if (!consenti(ctx, 'accompagnement')) return non('Pas de consentement à l’intervention de la psychologue')
      const p = partageActif(ctx, 'psychologue', 'accompagnement')
      if (!p) return non('Aucun partage actif (révoqué, expiré ou jamais accordé)')
      if (domaine === 'identification') return oui('Nécessaire à l’accompagnement')
      if (domaine === 'clinique' || domaine === 'avis') return oui('Ses propres notes et avis')
      if (domaine === 'supervision') return oui('Cas qu’elle a soumis')
      if (p.domaines.includes(domaine)) return oui(`Partagé jusqu’au ${p.jusqu_au ?? '—'}`)
      return non('Non inclus dans le partage')
    }
    case 'superviseur': {
      if (!consenti(ctx, 'supervision') || !partageActif(ctx, 'superviseur', 'supervision')) return non('Pas de supervision autorisée')
      if (domaine === 'supervision') return oui('Cas pseudonymisé soumis par la psychologue')
      if (domaine === 'avis') return oui('Avis du cas soumis, pseudonymisé')
      return non('Le superviseur ne voit que le cas soumis, sans identité')
    }
    case 'orchestrateur': {
      if (!consenti(ctx, 'analyse_ia')) return non('Analyse par l’IA refusée par la personne')
      if (['journal', 'analyses', 'pedagogie'].includes(domaine)) return oui('Corpus longitudinal autorisé (pseudonymisé)')
      if (domaine === 'avis') return oui('Avis validés partagés avec la personne')
      if (domaine === 'clinique') return non('Notes cliniques hors corpus par défaut')
      return non('Hors finalité de l’analyse')
    }
    case 'chercheur': {
      if (domaine !== 'recherche') return non('Le chercheur n’accède qu’aux données de recherche')
      if (!consenti(ctx, 'recherche') || !partageActif(ctx, 'chercheur', 'recherche')) return non('Pas de consentement à la recherche')
      return oui('Données pseudonymisées')
    }
    case 'administrateur':
      if (domaine === 'technique') return oui('Exploitation du service')
      if (domaine === 'identification') return oui('Gestion du compte uniquement')
      return { acces: 'exceptionnel', raison: 'Aucun accès général ; procédure exceptionnelle encadrée, tracée et notifiée' }
  }
}

/** Écrire ou changer le statut d'un avis thérapeutique : professionnel avec partage actif, jamais l'IA ni le participant. */
export function peutEcrireAvis(role: Role, ctx: Contexte): Decision {
  if (role !== 'psychologue') return non('Seul un professionnel qualifié et vérifié peut formuler ou changer un avis (N4–N5)')
  if (!consenti(ctx, 'accompagnement') || !partageActif(ctx, 'psychologue', 'accompagnement')) return non('Aucun partage actif avec ce professionnel')
  return oui('Professionnel avec partage actif')
}
