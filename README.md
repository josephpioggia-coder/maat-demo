# MAAT — démonstration (première brique de MAAT App)

Prototype privé de MAAT (Méthode d'AutoAnalyse Thérapeutique), indépendant de Cursus.
**Toutes les données sont fictives.** Prototype non validé cliniquement ; conformité RGPD non vérifiée.

## Ce qui est réutilisable pour l'application MAAT

| Élément | Fichier | État |
| --- | --- | --- |
| MAAT Core lu par l'application (Markdown + en-têtes YAML) et son contrôle automatique | `core/`, `scripts/core-lib.mjs` | Réutilisable tel quel |
| Règles d'accès (rôles × espaces de données, partages, consentements, avis) | `src/domain/acces.ts` + tests | Réutilisable ; à exécuter côté serveur |
| Corpus longitudinal (recherche chronologique, thématique, relationnelle, textuelle ; extraits transmis) | `src/domain/corpus.ts` + tests | Réutilisable ; recherche sémantique à ajouter |
| Écrans | `src/screens/` | Maquettes : données en mémoire, à brancher sur une base |
| Protection d'accès du site | aucune sur cette branche (version publique) | Voir plus bas |

Chaque écran et chaque bloc portent une pastille **Opérationnel** (fonctionne réellement sur les données fictives)
ou **Simulé** (contenu préécrit). L'IA en direct n'est pas branchée : la démonstration tourne entièrement sans IA
et sans dépense.

## Intégrer un document de MAAT Core

1. Remplacer ou ajouter le fichier dans `core/` (même `id` pour un remplacement), statut `propose`.
2. `npm run core` : contrôle des en-têtes, des références entre documents, des fiches d'agents, du marquage
   `fictif: true` des cas. Toute erreur bloque la construction.
3. L'application affiche le nouveau contenu (écran « MAAT Core » pour l'état des documents).

## Commandes

```
npm install
npm run dev      # développement local
npm test         # contrôle de Core + tests des règles d'accès, du corpus et de la protection
npm run build    # construction (contrôle de Core inclus)
```

## Branche `claude/demo-publique` : version publique, SANS mot de passe

Cette branche est une copie de la version de démonstration figée (61cfabb) dont la protection par mot de passe
(`middleware.ts`) a été RETIRÉE, à la demande de Joseph (13/12/2026), pour qu'un tiers puisse consulter la démo.
Elle ne contient que le cas fictif (aucune donnée réelle). Elle se déploie comme un **second projet Vercel** ; le projet protégé
(branche `claude/project-thread-dc3o6u`) ne change pas. Ne jamais fusionner cette branche dans la branche protégée.

Ne jamais mettre de donnée réelle dans ce dépôt.
