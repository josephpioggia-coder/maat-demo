// Instrument « Sous le regard des autres », version 0.2 (01/01/2027). Contenu original MAAT, soumis à relecture.
import type { Exemple, Instrument } from './types'

export const REGARD_DES_AUTRES: Instrument = {
  format: 1,
  id: 'srda',
  version: '0.2',
  date: '2027-01-01',
  type: 'questionnaire',
  titre: 'Sous le regard des autres',
  sousTitre: 'Questionnaire d’auto-analyse MAAT',
  mesure: 'La manière dont une personne vit les situations qui l’exposent aux autres : ce qu’elle ressent, ce qu’elle fait et ce que cela lui coûte.',
  public: 'Adultes. Rien n’est prévu pour les mineurs.',
  statuts: {
    technique: { etat: 'prototype', note: 'Le remplissage et le calcul fonctionnent, sur des données fictives.' },
    relecture: { etat: 'non_commencee', note: 'Aucun professionnel n’a encore relu ce contenu.' },
    validation: { etat: 'aucune', note: 'Aucune étude n’a porté sur ses échelles ni sur ses six domaines.' },
  },
  auteur: 'Joseph Pioggia',
  origine: 'Questionnaire conçu pour MAAT, Méthode d’AutoAnalyse Thérapeutique, par Joseph Pioggia. Sa conception a été inspirée par la lecture de Christophe André, Patrick Légeron et Antoine Pelissolo, « La nouvelle peur des autres ». Les situations, les échelles et les textes sont propres à MAAT. Les auteurs n’ont ni relu ni approuvé ce questionnaire.',
  presentation: [
    { id: 'srda.p1', texte: 'Certaines situations nous exposent aux autres : être vu, être évalué, être en désaccord, se confier, recevoir. Ce questionnaire vous aide à observer comment vous les vivez.' },
    { id: 'srda.p2', titre: 'Une auto-analyse, pas un autodiagnostic', texte: 'Aucun résultat ne dit que vous avez, ou n’avez pas, un trouble. Les résultats sont à reprendre avec un psychologue ou un autre spécialiste, qui pourra les situer dans votre histoire.' },
    { id: 'srda.p3', titre: 'À votre rythme', texte: 'Il n’y a pas de bonne réponse. Vous pouvez passer une question ou vous arrêter à tout moment.' },
  ],
  aide: { id: 'srda.aide', titre: 'Si vous allez mal en ce moment', texte: 'Ne restez pas seul avec ce questionnaire : parlez-en à votre médecin ou à un professionnel. En Belgique : Centre de Prévention du Suicide, 0800 32 123 ; Télé-Accueil, 107 ; en cas de danger immédiat, 112.' },
  domaines: [
    { id: 'srda.da', code: 'A', libelle: 'Être vu', expose: 'mon apparence, mon image, ma présence', definition: 'Les moments où le regard se porte sur la personne elle-même, avant toute parole ou tout résultat. Ce qui est en jeu est de se montrer.' },
    { id: 'srda.db', code: 'B', libelle: 'Être évalué', expose: 'ma compétence, ma crédibilité', definition: 'Les moments où quelqu’un peut juger ce que la personne sait ou fait. Ce qui est en jeu est de paraître incapable.' },
    { id: 'srda.dc', code: 'C', libelle: 'Trouver sa place', expose: 'mon appartenance à un groupe, l’initiative du lien', definition: 'Les moments où il faut entrer dans un groupe, aller vers quelqu’un ou rester en sa présence. Ce qui est en jeu est d’être de trop ou d’être refusé.' },
    { id: 'srda.dd', code: 'D', libelle: 'Tenir sa position', expose: 'mes limites, mes besoins, mes désaccords', definition: 'Les moments où la personne dit une limite, un besoin ou un désaccord. Ce qui est en jeu est de déplaire ou d’abîmer la relation.' },
    { id: 'srda.de', code: 'E', libelle: 'Être connu', expose: 'mon intimité, ma vulnérabilité', definition: 'Les moments où la personne laisse voir ce qu’elle montre peu : une émotion, une part de son histoire, sa vie ordinaire. Ce qui est en jeu est d’être vu tel que l’on est.' },
    { id: 'srda.df', code: 'F', libelle: 'Recevoir', expose: 'l’attention, l’aide et l’estime des autres', definition: 'Les moments où l’attention des autres est favorable : compliment, aide, fête. Ce qui est en jeu est d’accepter ce qui est donné sans se sentir redevable ou illégitime.' },
  ],
  echelles: [
    { id: 'srda.ressenti', libelle: 'Ce que je ressens', colonne: 'Ressenti', definition: 'Le degré de gêne ou de peur pendant la situation.', niveaux: ['Je suis à l’aise', 'Légère gêne', 'Gêne nette', 'Très mal à l’aise', 'Difficilement supportable'] },
    { id: 'srda.conduite', libelle: 'Ce que je fais', colonne: 'Conduite', definition: 'La manière d’y aller, de se protéger ou de ne pas y aller.', niveaux: ['J’y vais comme je suis', 'J’y vais en prenant des précautions', 'J’abrège ou je m’efface', 'Je m’arrange le plus souvent pour ne pas y être', 'Je n’y vais jamais'] },
    { id: 'srda.cout', libelle: 'Ce que cela me coûte', colonne: 'Coût', definition: 'L’énergie dépensée avant, pendant et après, que l’on y aille ou que l’on s’arrange pour l’éviter. On peut ne rien éviter et s’épuiser.', niveaux: ['Aucun effort particulier', 'Petit effort, vite oublié', 'Effort net, j’ai besoin de souffler', 'Effort important, j’y pense avant ou après', 'Cela m’épuise ou me poursuit plusieurs jours'] },
    { id: 'srda.frequence', libelle: 'Fréquence', colonne: 'Fréquence', definition: 'À quelle fréquence la phrase est vraie pour la personne.', niveaux: ['Jamais', 'Rarement', 'Parfois', 'Souvent', 'Presque toujours'] },
  ],
  sections: [
    {
      genre: 'cotation', id: 'srda.s1', titre: 'Dix-huit situations', facultative: false,
      intro: 'Pensez aux trois derniers mois. Pour chaque situation, donnez trois notes. Si elle ne s’est pas présentée, répondez selon ce qui se passerait probablement. Si elle n’existe pas dans votre vie, choisissez « Non concerné ».',
      echelles: ['srda.ressenti', 'srda.conduite', 'srda.cout'], nonConcerne: true, partMinimale: 2 / 3, ensemble: true,
      elements: [
        { id: 'srda.a1', domaine: 'srda.da', texte: 'Allumer votre caméra dans une réunion ou une conversation à plusieurs' },
        { id: 'srda.a2', domaine: 'srda.da', texte: 'Entrer dans une pièce où tout le monde est déjà installé' },
        { id: 'srda.a3', domaine: 'srda.da', texte: 'Vous voir sur une photo ou une vidéo que d’autres regardent' },
        { id: 'srda.b1', domaine: 'srda.db', texte: 'Montrer un travail inachevé à quelqu’un dont l’avis compte' },
        { id: 'srda.b2', domaine: 'srda.db', texte: 'Reconnaître une erreur devant les personnes concernées' },
        { id: 'srda.b3', domaine: 'srda.db', texte: 'Poser une question quand vous semblez être le seul à ne pas avoir compris' },
        { id: 'srda.c1', domaine: 'srda.dc', texte: 'Rejoindre, pendant une pause ou un repas, des personnes qui se connaissent bien' },
        { id: 'srda.c2', domaine: 'srda.dc', texte: 'Proposer une activité à quelqu’un sans savoir s’il acceptera' },
        { id: 'srda.c3', domaine: 'srda.dc', texte: 'Laisser un silence s’installer avec une personne que vous connaissez peu' },
        { id: 'srda.d1', domaine: 'srda.dd', texte: 'Revenir sur un accord que vous avez donné trop vite' },
        { id: 'srda.d2', domaine: 'srda.dd', texte: 'Dire à un proche qu’une de ses paroles vous a blessé' },
        { id: 'srda.d3', domaine: 'srda.dd', texte: 'Réclamer une chose ou une somme que l’on vous doit' },
        { id: 'srda.e1', domaine: 'srda.de', texte: 'Laisser voir votre tristesse à quelqu’un' },
        { id: 'srda.e2', domaine: 'srda.de', texte: 'Parler d’une période de votre vie dont vous n’êtes pas fier' },
        { id: 'srda.e3', domaine: 'srda.de', texte: 'Ouvrir votre porte à quelqu’un alors que rien n’est prêt chez vous' },
        { id: 'srda.f1', domaine: 'srda.df', texte: 'Accepter un compliment sans le minimiser' },
        { id: 'srda.f2', domaine: 'srda.df', texte: 'Demander de l’aide pour une chose que vous pensez devoir savoir faire seul' },
        { id: 'srda.f3', domaine: 'srda.df', texte: 'Être fêté pour un anniversaire, un départ ou une réussite' },
      ],
      situationPersonnelle: { id: 'srda.perso', texte: 'Une situation importante pour vous ne figure pas dans la liste ? Décrivez-la ici, avec ce que vous ressentez, ce que vous faites et ce que cela vous coûte.', aide: 'Facultatif, non compté dans les repères.' },
    },
    {
      genre: 'ouverte', id: 'srda.s2', titre: 'Vos repères', facultative: false, reperes: true,
      intro: 'Ces nombres sont des repères personnels, de 0 à 4. Il n’existe ni seuil, ni moyenne de la population, ni « bon » résultat. Ils servent à comparer vos domaines entre eux, ou à vous comparer à vous-même plus tard.',
      groupes: [{
        id: 'srda.g20', titre: 'Ce que vous pouvez y observer',
        questions: [
          { id: 'srda.o1', texte: 'Quels domaines vous demandent le plus ? Lesquels vous sont plus faciles ?' },
          { id: 'srda.o2', texte: 'Y a-t-il des situations que vous affrontez toujours, mais qui vous coûtent beaucoup ?' },
          { id: 'srda.o3', texte: 'Y a-t-il des situations que vous évitez ? De quoi cela vous protège-t-il ? De quoi cela vous prive-t-il ?' },
          { id: 'srda.o4', texte: 'Avec qui, ou dans quelles conditions, est-ce plus facile ?' },
          { id: 'srda.o5', texte: 'Qu’est-ce qui vous surprend ?' },
        ],
      }],
    },
    {
      genre: 'cotation', id: 'srda.s3', titre: 'Quand mon corps se voit', facultative: true,
      intro: 'À remplir si rougir, trembler, transpirer, bafouiller ou avoir la voix qui change vous préoccupe devant les autres.',
      echelles: ['srda.frequence'], nonConcerne: false, partMinimale: 2 / 3, ensemble: true,
      preciser: { id: 'srda.signes', texte: 'Signe ou signes concernés' },
      elements: [
        { id: 'srda.k1', texte: 'Je surveille l’apparition de ces signes' },
        { id: 'srda.k2', texte: 'Je prépare d’avance une explication, au cas où quelqu’un les remarquerait' },
        { id: 'srda.k3', texte: 'Quand ils apparaissent, je ne pense plus qu’à eux' },
        { id: 'srda.k4', texte: 'Je me dis que les autres en tirent une conclusion sur moi' },
        { id: 'srda.k5', texte: 'J’écourte la situation à cause d’eux' },
        { id: 'srda.k6', texte: 'Il suffit que j’y pense pour qu’ils arrivent' },
        { id: 'srda.k7', texte: 'J’ai renoncé à quelque chose d’important pour cette seule raison' },
      ],
      questions: [{ id: 'srda.k8', texte: 'Y a-t-il une personne avec qui vous pouvez en parler, ou même en rire ?' }],
      note: 'Ces signes peuvent aussi avoir une cause médicale ou venir d’un traitement. S’ils sont nouveaux, fréquents ou gênants, parlez-en à votre médecin.',
    },
    {
      genre: 'ouverte', id: 'srda.s4', titre: 'Préparer une première consultation', facultative: true,
      intro: 'Répondez seulement aux questions qui vous parlent, en quelques mots. Vous choisissez ce que vous montrerez au professionnel.',
      groupes: [
        { id: 'srda.g1', titre: 'Ce qui m’amène', questions: [
          { id: 'srda.q1', texte: 'Qu’est-ce qui m’a décidé à consulter maintenant ?' },
          { id: 'srda.q2', texte: 'Qu’est-ce que j’aimerais que le professionnel comprenne en premier ?' }] },
        { id: 'srda.g2', titre: 'Comment cela se déroule', questions: [
          { id: 'srda.q3', texte: 'Quand la difficulté apparaît-elle, et quand est-elle absente ?' },
          { id: 'srda.q4', texte: 'Commence-t-elle avant la situation ? Se prolonge-t-elle après ?' },
          { id: 'srda.q16', texte: 'M’arrive-t-il de prendre de l’alcool, un médicament ou un autre produit pour affronter ces situations, ou pour m’en remettre ?', aide: 'Si un traitement vous est prescrit, ne le modifiez pas et ne l’arrêtez pas sans en parler à votre médecin.' }] },
        { id: 'srda.g3', titre: 'Mon histoire', questions: [
          { id: 'srda.q5', texte: 'À quand remontent mes premiers souvenirs de cette gêne ?' },
          { id: 'srda.q6', texte: 'Comment étais-je avec les autres enfants, puis à l’adolescence ?' }] },
        { id: 'srda.g4', titre: 'Ma famille', questions: [
          { id: 'srda.q7', texte: 'Comment recevait-on les autres à la maison ? Comment parlait-on du regard des gens ?' },
          { id: 'srda.q8', texte: 'Que se passait-il quand je me trompais ou que je n’étais pas d’accord ?' }] },
        { id: 'srda.g5', titre: 'Mon rapport à moi', questions: [
          { id: 'srda.q9', texte: 'Qu’est-ce que j’apprécie chez moi ? Qu’est-ce que je cherche à cacher ?' },
          { id: 'srda.q10', texte: 'Quel regard est-ce que je porte sur mon corps ?' }] },
        { id: 'srda.g6', titre: 'Mon rapport aux autres', questions: [
          { id: 'srda.q11', texte: 'Avec qui puis-je être moi-même ?' },
          { id: 'srda.q12', texte: 'Que se passe-t-il quand quelqu’un devient proche ?' }] },
        { id: 'srda.g7', titre: 'Ce que cela change dans ma vie', questions: [
          { id: 'srda.q13', texte: 'Qu’est-ce que cette difficulté m’empêche de faire, ou rend plus fatigant (travail, études, amour, santé) ?' },
          { id: 'srda.q14', texte: 'Qu’ai-je déjà essayé ? Qu’est-ce qui m’a aidé, même un peu ?' },
          { id: 'srda.q15', texte: 'Si elle prenait moins de place, que ferais-je en premier ?' }] },
        { id: 'srda.g8', titre: 'Des expériences difficiles', intro: 'Moqueries, humiliations, harcèlement ou violences ont pu marquer votre rapport aux autres. Vous n’avez pas à les raconter ici. Cochez si vous le souhaitez.', choix: [
          { id: 'srda.x1', texte: 'Je souhaite en parler avec le professionnel, de vive voix.' },
          { id: 'srda.x2', texte: 'Je préfère qu’il me pose la question.' },
          { id: 'srda.x3', texte: 'Je ne souhaite pas en parler pour l’instant.' },
          { id: 'srda.x4', texte: 'Je ne suis pas concerné.' }] },
      ],
    },
  ],
  textes: [
    { id: 'srda.t1', titre: 'Le trac et la timidité', texte: 'Ils sont fréquents. Ils n’empêchent pas forcément de vivre comme on le souhaite.' },
    { id: 'srda.t2', titre: 'L’anxiété sociale', texte: 'C’est la peur d’être jugé défavorablement quand on est exposé aux autres. Elle existe à des degrés très divers. Quand elle est intense, qu’elle dure et qu’elle entrave la vie quotidienne, un professionnel peut parler de trouble d’anxiété sociale, ou phobie sociale. Des aides existent.' },
    { id: 'srda.t3', titre: 'La personnalité évitante', texte: 'C’est une notion clinique différente. Elle décrit une manière d’être installée depuis longtemps, faite de retrait, d’un sentiment d’infériorité et d’une forte crainte du rejet, dans la plupart des domaines de la vie. Seul un professionnel peut l’évaluer.' },
    { id: 'srda.t4', titre: 'L’attachement évitant', texte: 'Cette notion vient de l’étude des liens affectifs. Elle décrit une tendance à garder ses distances quand la proximité augmente. Ce n’est pas un trouble.' },
    { id: 'srda.t5', texte: 'On peut parler avec aisance devant cent personnes et se sentir démuni devant une seule. Ces notions peuvent se croiser ; ce questionnaire ne permet d’en conclure aucune.' },
  ],
  sources: [
    { id: 'andre-legeron-pelissolo-2023', citation: 'André, C., Légeron, P., et Pelissolo, A. (2023). La nouvelle peur des autres : trac, timidité et phobie sociale. Odile Jacob.', usage: 'Lecture qui a inspiré le questionnaire. Ni les questions ni la cotation n’en sont reprises.', controle: 'notice' },
    { id: 'levesque-2022', citation: 'Lévesque, C., Ngô, T.-L., Goulet, J., Tchambo, H., et Wang, S. (2022). Guide de pratique pour le diagnostic et le traitement cognitivo-comportemental du trouble anxiété sociale : le manuel du thérapeute. Jean Goulet – tccmontreal.', usage: 'Éléments à explorer, évitement et précautions (p. 11, 28-30, 36-37).', controle: 'lu' },
    { id: 'yao-1999', citation: 'Yao, S. N., Note, I., Fanget, F., et al. (1999). L’anxiété sociale chez les phobiques sociaux : validation de l’échelle sociale de Liebowitz, version française. L’Encéphale, 25, 429-435. [libellé du titre à relever sur l’article]', usage: 'Noter séparément l’anxiété et l’évitement est une pratique connue.', controle: 'notice' },
    { id: 'musa-2004', citation: 'Musa, C., Kostogianni, N., et Lépine, J.-P. (2004). Échelle de peur de l’évaluation négative (FNE) : propriétés psychométriques de la traduction française. L’Encéphale, 30(6), 517-524.', usage: 'Une échelle française de la peur d’être jugé existe déjà.', controle: 'notice' },
    { id: 'faytout-swendsen-2009', citation: 'Faytout, M., et Swendsen, J. (2009). Phobie sociale et vie quotidienne. Journal de thérapie comportementale et cognitive, 19(3), 88-92.', usage: 'Ne pas éviter ne veut pas dire aller bien. Rend l’idée de coût plausible, sans la valider.', controle: 'notice' },
    { id: 'pelissolo-roy-2009', citation: 'Pelissolo, A., et Roy, S. (2009). Ne plus rougir et accepter le regard des autres. Odile Jacob.', usage: 'Pour aller plus loin sur les signes corporels visibles.', controle: 'notice' },
    { id: 'desormeaux-moreau-2020', citation: 'Désormeaux-Moreau, M., Naud-Lepage, G., et Drolet, M.-J. (2020). Assurer la validité de contenu lors du développement d’un outil d’évaluation. Revue francophone de recherche en ergothérapie, 6(2), 75-97.', usage: 'Méthode de la relecture professionnelle.', controle: 'lu' },
  ],
  revisions: [
    { version: '0.2', element: 'srda.k2', changement: 'Phrase remplacée. Avant : « Je choisis mes vêtements, ma place ou l’éclairage pour qu’ils ne se voient pas ».', motif: 'Trop proche d’un questionnaire existant.' },
    { version: '0.2', element: 'srda.q16', changement: 'Question ajoutée sur l’alcool, les médicaments et les autres produits.', motif: 'Point à explorer selon le guide clinique de Lévesque et al. (2022).' },
    { version: '0.2', element: 'srda.cout', changement: 'Définition du coût précisée.', motif: 'Les relecteurs doivent savoir ce que la note couvre avant de l’évaluer.' },
    ...['da', 'db', 'dc', 'dd', 'de', 'df'].map((d) => ({ version: '0.2', element: `srda.${d}`, changement: 'Définition du domaine ajoutée.', motif: 'Méthode de relecture (Désormeaux-Moreau et al., 2020).' })),
  ],
}

const n = (a: number, b: number, c: number) => ({ 'srda.ressenti': a, 'srda.conduite': b, 'srda.cout': c })
const f = (x: number) => ({ 'srda.frequence': x })

/** Nora est un personnage inventé. */
export const NORA: Exemple = {
  id: 'nora', nom: 'Nora', fictif: true, instrument: 'srda', version: '0.2',
  resume: 'Personnage inventé. Au travail, Nora n’évite presque rien, mais chaque évaluation l’épuise. Dans l’intimité, elle se tient à distance, et cela lui coûte moins d’énergie.',
  reponses: {
    notes: {
      'srda.a1': n(1, 0, 1), 'srda.a2': n(1, 1, 1), 'srda.a3': n(2, 1, 1),
      'srda.b1': n(3, 0, 4), 'srda.b2': n(3, 0, 3), 'srda.b3': n(3, 1, 4),
      'srda.c1': n(1, 1, 1), 'srda.c2': n(2, 1, 2), 'srda.c3': n(1, 0, 1),
      'srda.d1': n(2, 2, 2), 'srda.d2': n(2, 3, 2), 'srda.d3': n(1, 1, 1),
      'srda.e1': n(3, 3, 2), 'srda.e2': n(2, 3, 2), 'srda.e3': n(4, 4, 1),
      'srda.f1': n(2, 1, 1), 'srda.f2': n(3, 2, 2),
      'srda.f3': { 'srda.ressenti': null, 'srda.conduite': null, 'srda.cout': null },
      'srda.k1': f(3), 'srda.k2': f(1), 'srda.k3': f(2), 'srda.k4': f(3), 'srda.k5': f(0), 'srda.k6': f(2), 'srda.k7': f(0),
    },
    textes: {
      'srda.o1': 'Le travail et l’intimité, mais pas de la même façon.',
      'srda.o2': 'Montrer un dossier à ma responsable. Je le fais toujours, et je le refais mentalement toute la soirée.',
      'srda.o3': 'Recevoir chez moi à l’improviste. Cela me protège d’un jugement, cela me prive de visites.',
      'srda.signes': 'Rougir, la voix qui change',
      'srda.q1': 'Je suis épuisée le soir alors que personne ne remarque rien.',
    },
    choix: ['srda.x3'],
  },
}
