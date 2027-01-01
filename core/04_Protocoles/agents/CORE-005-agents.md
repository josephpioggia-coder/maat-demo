---
id: CORE-005
titre: Référentiel des agents IA spécialisés (brouillon)
version: 0.2.0
statut: brouillon
validations:
  strategique: null
  informatique: { par: Claude, le: 2026-12-09 }
  clinique: null
decisions: [D12, D27, D90, D91, D92, D93, D94]
depend_de: [CORE-002@0.3.0, CORE-004@0.3.0]
fictif: false
donnees: [ag-formateur.yaml, ag-accompagnateur.yaml, ag-auditeur.yaml, ag-preparateur.yaml, ag-vigilance.yaml]
redaction: "Claude, d'après V0.5 § 9 et § 10.6 — à compléter par Eunovia"
---

Chaque agent a une spécialisation fonctionnelle. L'accès au corpus personnel n'est pas défini par l'agent mais par
les autorisations du participant (correctif V0.6) : tous les agents de l'orchestrateur lisent le même corpus autorisé.
