// Texte des carrefours cliniques repris MOT POUR MOT de CORE-004 V0.2.0 (Joseph et Eunovia, statut « proposé »),
// §§ 23 à 28 (finalité, issues possibles, remarque propre au carrefour) et RP07 (§ 58).
// Seuls ces textes sont repris avant la démo du 11/12/2026 : l'intégration complète de CORE-004 V0.2.0
// (branche claude/project-thread-dgfzc4, commit 917857a) est reportée après la démo.
export interface TexteCarrefour {
  paragraphe: string
  finalite: string
  issues: string[]
  remarque?: string
}

export const SOURCE_CARREFOURS = 'CORE-004 V0.2.0, §§ 23 à 28 (proposé, non validé)'

export const QUI_FRANCHIT =
  'Un professionnel qualifié : un carrefour clinique est « un moment d\'examen professionnel indépendant » (§ 22). ' +
  'L\'intelligence artificielle ne peut franchir un carrefour exigeant une décision professionnelle (RP07).'

export const TEXTES_CARREFOURS: Record<string, TexteCarrefour> = {
  C0: {
    paragraphe: '§ 23',
    finalite: "Apprécier la pertinence d'une intégration du MAAT dans un accompagnement thérapeutique.",
    issues: ['Admission.', 'Admission sous conditions.', "Demande d'informations complémentaires.", 'Report.', "Orientation vers un autre dispositif.", 'Non-admission motivée.'],
    remarque: "La décision clinique relève du professionnel qualifié. L'engagement effectif dans le parcours nécessite l'accord du sujet.",
  },
  C1: {
    paragraphe: '§ 24',
    finalite: "Examiner les premiers éléments significatifs issus de l'exploration personnelle.",
    issues: ["Poursuite de l'exploration.", 'Reformulation des objectifs.', "Demande d'informations complémentaires.", "Introduction d'une perspective clinique.", 'Réorientation du travail.'],
  },
  C2: {
    paragraphe: '§ 25',
    finalite: 'Déterminer les orientations thérapeutiques pertinentes au regard de la situation individuelle.',
    issues: ["Définition concertée d'objectifs thérapeutiques.", "Modification de l'orientation initiale.", 'Approfondissement complémentaire.', "Proposition d'une intervention professionnelle.", 'Orientation vers un autre professionnel.'],
    remarque: "Une orientation thérapeutique ne peut être déterminée automatiquement à partir d'une catégorie psychologique ou d'une hypothèse produite par l'IA.",
  },
  C3: {
    paragraphe: '§ 26',
    finalite: 'Examiner les propositions nécessitant une appréciation ou une validation professionnelle.',
    issues: ["Formulation d'un avis thérapeutique.", "Validation d'une proposition dans un périmètre explicite.", 'Modification de la proposition.', "Demande d'approfondissement.", 'Refus de validation.', 'Suspension ou réorientation.'],
    remarque: 'Le niveau N4 ne peut être attribué que conformément aux conditions définies dans CORE-002 et CORE-006.',
  },
  C4: {
    paragraphe: '§ 27',
    finalite: "Examiner l'évolution du parcours et la pertinence actuelle des orientations retenues.",
    issues: ["Maintien de l'orientation.", 'Modification des objectifs.', 'Révision des interventions.', "Suspension d'une activité.", "Réévaluation d'un avis.", 'Orientation complémentaire.'],
    remarque: "Lorsqu'un avis thérapeutique fait effectivement l'objet d'une réévaluation professionnelle, le niveau N5 peut être attribué selon le protocole prévu.",
  },
  C5: {
    paragraphe: '§ 28',
    finalite: "Évaluer la pertinence d'une poursuite, d'une transformation ou d'une clôture de l'accompagnement thérapeutique.",
    issues: ['Poursuite du parcours thérapeutique.', 'Redéfinition des objectifs.', 'Espacement des interventions professionnelles.', 'Transition vers le parcours autonome.', 'Orientation vers un autre professionnel.', "Clôture de l'accompagnement."],
    remarque: "La clôture doit, lorsque cela est possible, permettre au sujet de comprendre le travail accompli, les limites des résultats obtenus et les ressources dont il dispose pour poursuivre son cheminement.",
  },
}
