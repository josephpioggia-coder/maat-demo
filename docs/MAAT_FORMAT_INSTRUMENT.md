# Format commun des instruments MAAT (version 1)

Un questionnaire, une grille d'auto-observation ou un cahier s'écrit une seule fois, comme un **fichier de données**. Le même
écran, le même calcul et le même module de relecture servent ensuite à tous. But fixé par Joseph le 01/01/2027 : ne pas
reconstruire les mêmes outils pour chacune des quatorze dimensions.

| Pièce | Fichier | À réécrire pour un nouvel instrument ? |
|---|---|---|
| Type TypeScript du format | `src/instruments/types.ts` | Non |
| Calcul des repères et contrôle du fichier | `src/instruments/calcul.ts` | Non |
| Écran de remplissage | `src/ui/RemplirInstrument.tsx` | Non |
| Contenu, exemple fictif, guide du professionnel | `src/instruments/regard-des-autres.ts` et `.guide.md` | **Oui, c'est le seul travail** |

## Règles

1. **Identifiants stables.** Chaque domaine, échelle, élément, question et texte a un identifiant (`srda.a1`). Il ne change ni
   avec le numéro affiché ni avec le texte. Un identifiant retiré n'est jamais réattribué. C'est ce qui permet de comparer
   deux versions et de suivre les avis.
2. **Trois statuts séparés**, affichés ensemble et jamais déduits l'un de l'autre : implémentation technique, relecture
   professionnelle, validation scientifique.
3. **Des repères, pas un diagnostic.** Le calcul est une moyenne par domaine et par échelle. Le format ne permet de déclarer
   ni seuil, ni norme, ni interprétation automatique.
4. « Non concerné » (`null`) et « sans réponse » (clé absente) sont distincts ; les deux sont exclus des moyennes.
5. **Toute modification du contenu** ajoute une ligne à `revisions` : élément, changement, motif.
6. **Exemples fictifs seulement** (`fictif: true`). Aucune réponse n'est enregistrée ni envoyée par l'écran.

`controler(instrument)` renvoie la liste des erreurs : identifiant en double, domaine ou échelle inconnus, définition
manquante. Les tests échouent si elle n'est pas vide.

## Ajouter un instrument

1. Copier `regard-des-autres.ts`, choisir un préfixe d'identifiant, remplacer le contenu.
2. Écrire un exemple fictif et le guide du professionnel.
3. Ajouter l'instrument à `src/instruments/index.ts`, puis lancer `npm test`.

## Limites de la version 1

Pas de questions conditionnelles, pas d'échelle continue, pas d'élément à cotation inversée, une seule langue. À ajouter au
format lorsqu'un instrument en aura besoin.
