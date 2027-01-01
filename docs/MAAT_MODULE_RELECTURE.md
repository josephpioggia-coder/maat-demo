# MAAT — Module transversal de relecture professionnelle

Version 0.1 · 01/01/2027 · Claude · Orientation et fonctions validées par Joseph le 01/01/2027.
**Restent proposés, à valider : les critères d'exclusion (§ 4) et les choix du § 7.**

## 1. À quoi il sert

Faire relire un questionnaire, une grille d'auto-observation ou un autre instrument par des professionnels, en plusieurs tours.
Il remplace les documents Word. Il fonctionne dans la démonstration avec des relecteurs et des avis **inventés** : aucun
professionnel n'a relu les instruments de MAAT à ce jour.

## 2. Trois états à ne pas confondre

| État | Ce qu'il établit | Ce qu'on peut écrire |
|---|---|---|
| Mise en place technique | L'outil fonctionne, les calculs sont contrôlés | « disponible dans la démonstration » |
| Relecture professionnelle | Le contenu est jugé pertinent et clair par un panel | « relu par des professionnels » |
| Validation scientifique | Compréhension, fidélité, structure, usage clinique étudiés avec de vraies personnes | « validé », selon les résultats et pour l'usage étudié |

Le module ne traite que le deuxième. Il ne modifie jamais les statuts « relecture » ou « validation » d'un instrument.

## 3. Déroulement

1. **Préparer** un tour : version, panel, seuils. Trois relecteurs au moins ; repère de 8 à 12 au premier tour, 3 à 5 ensuite.
2. **Ouvrir** : panel, seuils, critères d'exclusion et texte soumis sont figés.
3. **Donner un avis** : pertinence et clarté notées de 1 à 4, explication demandée sous 4, ordre tiré au sort par relecteur,
   manques et retraits par domaine, risque éventuel, déclarations, conclusion. Un avis déposé ne se modifie pas : il se remplace, et
   l'ancien reste dans l'historique.
4. **Clore** : les notes restent cachées jusque-là, pour préserver l'indépendance des avis.
5. **Décider**, élément par élément, avec un motif : conserver, reformuler, retirer.
6. **Comparer** les versions, puis préparer le tour suivant. Un indice vaut pour le texte exact qui a été relu.
7. **Exporter** : résultats et notes pour tableur (CSV), dossier complet (JSON) avec textes, critères, décisions et journal.

### Indices

| Indice | Calcul | Repère |
|---|---|---|
| Par élément et par critère | notes de 3 ou 4 ÷ relecteurs qui ont noté l'élément | 0,78 |
| Moyen, par critère | moyenne des indices par élément | 0,90 à partir du 2e tour |
| Kappa modifié | (indice − hasard) ÷ (1 − hasard) | affiché à titre d'information |
| Part de satisfaction d'un relecteur | éléments qu'il note 3 ou 4 ÷ éléments notés | aucun : sert à lire, pas à exclure |

Les seuils se comparent à deux décimales, comme dans les sources (7 sur 9 = 0,78). Avec 3 ou 4 relecteurs, 0,78 exige l'unanimité.

Contrôles : le calcul retrouve l'exemple publié (Désormeaux-Moreau et al., figure 4) et le tableau 4 de Polit, Beck et Owen, à 0,01
près pour le kappa, ce tableau partant de valeurs déjà arrondies.

## 4. Critères d'exclusion (0.1, proposés)

**Principe.** Seul un fait vérifiable écarte un avis du calcul. Une manière de noter se signale ; un humain décide alors de réinviter ou non.
Rien n'est automatique.

| Code | Critère | Effet | Justification | Origine |
|---|---|---|---|---|
| E1 | Accord d'utilisation absent ou retiré | Écarté du calcul | Ni notes ni commentaires ne peuvent être utilisés | MAAT |
| E2 | Participation à la rédaction, ou intérêt financier direct | Écarté du calcul | On n'est pas juge indépendant de son travail. Connaître l'auteur est déclaré et publié, mais n'exclut pas | MAAT ; manque d'objectivité évoqué p. 82 |
| E3 | Profil hors du panel défini avant l'ouverture | Écarté du calcul | Le panel repose sur une expertise avérée : scientifique, professionnelle ou vécue | Désormeaux-Moreau et al., p. 80 |
| S1 | Notes uniformes, sans explication utile | Non réinvité, avis compté | N'aide pas à corriger ; peut aussi être sincère | Idem, p. 83 |
| S2 | Incohérence entre notes et commentaires | Non réinvité, avis compté | À établir par des exemples cités | Idem, p. 83 |

Un avis écarté du calcul (E1 à E3) n'est pas réinvité non plus, tant que la décision n'est pas annulée.

**Jamais un motif :** être défavorable, sévère ou minoritaire ; faire baisser un indice ; avoir signalé un risque.

**Écart assumé avec la source.** L'article, d'après Polit et al., permet de ne pas réinviter ceux dont les commentaires s'écartent de la
plupart des autres. MAAT propose de ne pas suivre ce point : on ferait monter l'accord en retirant les désaccords, et un avis isolé
peut être le seul à voir un risque.

**Garde-fous.** Critères figés à l'ouverture, décision seulement après la clôture, motif écrit, annulation tracée. L'indice calculé avec
**tous** les avis est conservé dans les exports et affiché dès qu'une exclusion change la lecture d'un élément. Un risque
signalé est affiché en premier, même si l'avis est écarté.

**Limite.** L'auteur d'un instrument qui arbitre aussi les exclusions est juge et partie. Pour une relecture réelle, une seconde
personne devrait confirmer chaque exclusion.

## 5. Réutilisation

Un instrument inscrit dans `src/instruments/index.ts` apparaît sans autre développement. Les éléments notés et les échelles sont relus un
par un ; les questions libres et les textes, par groupe. Chaque identifiant reste stable d'une version à l'autre.

| Fichier (`src/relecture/`) | Rôle |
|---|---|
| `modele.ts` | Données : campagne, tour, avis, décisions, journal |
| `adaptateur.ts`, `instruments.ts`, `historique/` | Lecture du format commun ; versions antérieures figées |
| `accord.ts`, `regles.ts`, `versions.ts` | Indices, critères d'exclusion, comparaison |
| `moteur.ts` | Opérations permises, chacune inscrite au journal |
| `exports.ts`, `depot.ts` | Fichiers exportés ; stockage remplaçable |
| `exemple.ts` | Avis fictifs |

Deux exemples : « Sous le regard des autres » (tour 1 clos, avis fictifs) et une petite grille inventée (tour 2 ouvert), qui
montre qu'un autre type d'instrument passe par le même module.

## 6. Ce qui manque avant une relecture réelle

- **Un serveur et des comptes.** Tout est enregistré dans le navigateur : deux personnes ne peuvent pas encore participer à la même
  relecture, et changer de rôle est libre. Les règles devront être appliquées côté serveur.
- **L'hébergement et la protection des données** des relecteurs (identité, titre, avis) ; le code remplace déjà le nom dans les exports.
- **Un accord écrit** sur l'utilisation des apports et les droits de Joseph, vérifié par un juriste. La case actuelle est provisoire.
- **La vérification des titres** des relecteurs, et la confirmation des exclusions par une seconde personne.

Aucun de ces points n'est engagé. Aucune dépense, aucun envoi, aucun relecteur désigné.

## 7. Choix de conception à confirmer

1. « Pertinence » est le mot retenu pour ce que l'article nomme représentativité.
2. Au second tour, tout l'instrument est relu, pas seulement les éléments modifiés : sinon l'indice moyen n'aurait pas de sens.
3. Des personnes concernées peuvent faire partie du panel (expertise vécue), avec les garanties de D7.

## 8. Sources

Identifiants du répertoire central (`maat/references/`) : `desormeaux-moreau-2020` (texte lu, source principale, en français) ;
`polit-beck-owen-2007` (tableau 4 et recommandations consultés par extraction automatique) ; `lynn-1986` et `polit-beck-2006` (citées d'après la première).
