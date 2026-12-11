# Confrontation — corpus fictif de Camille, lot 0.1.0 (Joseph et Eunovia, 11/12/2026)

Intégré le 11/12/2026 par Claude sur la branche `claude/corpus-camille` (partie de 61cfabb, la version de démonstration
figée, qui n'est PAS modifiée). Statut : **proposé**, données entièrement synthétiques.

## Ce qui a été fait

- `corpus/camille/CORPUS-CAMILLE-0.1.0.md` : texte reçu, mot pour mot, avec son empreinte SHA-256 (toute retouche est refusée).
- `corpus/camille/corpus-camille.yaml` : les mêmes données sous forme structurée, identifiants conservés
  (CAM-001…012, DT01…08, H01…06 ; les 14 exigences du § 5 numérotées EXD-01…14 par Claude, faute d'identifiants reçus).
- Dossier `corpus/` **hors de `core/`** (§ 6 : corpus distinct du référentiel normatif). Aucun fichier de Core n'a été modifié ;
  le contrôle vérifie que Core ne cite jamais le corpus.
- Contrôle `npm run corpus` (`scripts/corpus-lib.mjs`) et 9 tests de non-régression (`tests/corpus-camille.test.ts`) :
  identifiants conservés et uniques ; chaque événement est « rapporté », jamais un fait vérifié ; aucune hypothèse ne peut
  prendre un statut de conclusion (statuts admis : initiale, plausible, contestée, nuancée, abandonnée) ; au départ, toutes
  sont « initiale » ; CAM-008 et CAM-009 (interventions cliniques) marqués simulés ; refus de toute coordonnée ressemblant à
  une donnée réelle ; un élément de preuve doit renvoyer à un événement existant.
- Rien n'a été inventé : les éléments favorables / défavorables / indéterminés de chaque hypothèse (§ 4) et la couverture des
  exigences (§ 5) sont vides, à constituer dans les lots suivants.
- L'application n'affiche pas encore ce corpus : elle utilise toujours le cas « Camille D. » (voir DC-01).

## Écarts avec ce qui existe déjà

| N° | Écart | Corpus 0.1.0 (Joseph et Eunovia) | Démonstration actuelle | Proposition |
|---|---|---|---|---|
| DC-01 | **Deux Camille.** | « Camille », architecte indépendante, séparée, mère d'un adolescent, 42 ans | « Camille D. » (CORE-009 0.1.0, rédigé par Claude le 09/12) : coordinatrice dans une association, 42 ans, sans situation familiale | À trancher par Joseph : le nouveau corpus **remplace**-t-il Camille D. (après la démo) ou les deux coexistent-ils ? Rien n'est remplacé pour l'instant |
| DC-02 | Numéro de version | Lot présenté comme « CORE-009, version 0.1.0 » | CORE-009 0.1.0 existe déjà (cas Camille D.) | Le lot est rangé sous l'identifiant `CORPUS-CAMILLE` 0.1.0 pour éviter deux « CORE-009 0.1.0 » différents ; à confirmer |
| DC-03 | Temporalité | Relative, M-18 à M0 (18 mois) | Journal daté, J01 (03/09/2026) à J12 (01/12/2026), soit 3 mois | Garder la temporalité relative du lot ; dater seulement à l'affichage si besoin |
| DC-04 | Hypothèses | H01 à H06, toutes « initiale », sans élément | H1 à H3 avec statuts (Retenu provisoirement N3, Plausible, Contesté) et éléments J… | Identifiants voisins (H1 / H01) : risque de confusion à l'écran ; le préfixe à deux chiffres du lot est conservé |
| DC-05 | Personnes nommées | « une amie » (CAM-002), « le professionnel » (CAM-009) | « Inès », « A. Lemaire (psychologue fictive) », « R. Duval (superviseur fictif) » | Aucun nom ajouté au lot ; à décider si des prénoms fictifs sont souhaités |
| DC-06 | Modalité de pratique | Autonome (P-A) jusqu'à M-4, puis accompagnée (P-B), puis poursuite autonome envisagée à M0 | Thérapeutique dès le départ, C0 franchi, phase 2 | Le lot illustre mieux les transitions (exigence EXD-11) ; à refléter dans l'application après la démo |
| DC-07 | Phases P01–P06 et carrefours formatifs F01–F05 | Cités au § 5 | Définis dans CORE-004 V0.2.0, intégré sur une autre branche (`claude/project-thread-dgfzc4`, 917857a) mais **pas** sur la branche de démo ; la démo affiche des phases aux libellés différents (ex. phase 1 « Acquisition des compétences d'auto-analyse » contre P01 « Appropriation et orientation ») et aucun F01–F05 | Le contrôle signale ces 11 codes comme « pas encore dans le Core de cette branche » (avertissements, pas erreurs) ; à résoudre en intégrant CORE-004 V0.2.0 après la démo |
| DC-08 | Codes P-A / P-B | « Transition P-A vers P-B » (CAM-008) | Absents de la démo ; définis dans CORE-004 V0.2.0 § 8 | Même résolution que DC-07 |
| DC-09 | Contestation professionnelle d'une production de l'IA | CAM-009 | La démo montre un avis (AV-001) et une réévaluation, mais pas une contestation d'hypothèse de l'IA par le professionnel | Scénario à écrire dans un lot suivant (simulé) |

## Questions ouvertes

- **Q-COR-1** (DC-01) : le corpus 0.1.0 remplace-t-il le cas Camille D. de la démonstration, et à partir de quand ?
- **Q-COR-2** (DC-02) : identifiant et versionnement des lots de corpus (CORPUS-CAMILLE 0.1.0, 0.2.0… ou CORE-009 x.y.z ?).
- **Q-COR-3** (DC-05) : faut-il nommer (fictivement) l'amie et le professionnel ?
