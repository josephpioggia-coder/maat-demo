# MAAT — démonstration (première brique de MAAT App)

Prototype privé de MAAT (Méthode d'AutoAnalyse Thérapeutique), indépendant de Cursus.
**Toutes les données sont fictives.** Prototype non validé cliniquement ; conformité RGPD non vérifiée.

## Ce qui est réutilisable pour l'application MAAT

| Élément | Fichier | État |
| --- | --- | --- |
| MAAT Core lu par l'application (Markdown + en-têtes YAML) et son contrôle automatique | `core/`, `scripts/core-lib.mjs` | Réutilisable tel quel |
| Règles d'accès (rôles × espaces de données, partages, consentements, avis) | `src/domain/acces.ts` + tests | Réutilisable ; à exécuter côté serveur |
| Corpus longitudinal (recherche chronologique, thématique, relationnelle, textuelle ; extraits transmis) | `src/domain/corpus.ts` + tests | Réutilisable ; recherche sémantique à ajouter |
| Instruments : questionnaires, grilles (format commun, calcul, écran de remplissage) | `src/instruments/`, `src/ui/RemplirInstrument.tsx` + tests ; `docs/MAAT_FORMAT_INSTRUMENT.md` | Réutilisable : un nouvel instrument = un fichier de contenu |
| Écrans | `src/screens/` | Maquettes : données en mémoire, à brancher sur une base |
| Protection d'accès du site | `middleware.ts` | Spécifique à la démonstration |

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

## Déploiement Vercel protégé

Un dépôt privé ne rend pas le site privé. `middleware.ts` (Routing Middleware Vercel, inclus dans l'offre gratuite)
exige un identifiant et un mot de passe avant de servir **tout** fichier, scripts et données compris.

1. Vercel → Add New → Project → importer ce dépôt (préréglage Vite détecté).
2. Settings → Environment Variables : `MAAT_DEMO_UTILISATEUR` et `MAAT_DEMO_MOT_DE_PASSE` (Production et Preview).
   Sans ces variables le site répond « Démonstration fermée » (fermé par défaut).
3. Redéployer, puis vérifier dans une fenêtre privée que la page demande le mot de passe.
4. Recommandé en plus : Settings → Deployment Protection → Vercel Authentication (gratuit) pour les déploiements de préversion.

Ne jamais mettre de donnée réelle dans ce dépôt.

## Pages du site (depuis le 13/12/2026)

- `/` : accueil du participant « Qu'est-ce qui vous amène ici aujourd'hui ? » — maquette statique (`index.html`,
  source : `maat/specification/accueil/maquette-accueil.html`), tout en mode Simulé, aucune IA ni voix réelle.
- `/presentation/` : l'application de démonstration (ancien accueil et tous les écrans), inchangée. Les anciens liens
  `/#ecran` sont renvoyés vers `/presentation/#ecran`.
