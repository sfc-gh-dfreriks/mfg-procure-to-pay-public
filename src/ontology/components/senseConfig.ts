// Generated from ontology/domain.yml and profile.yml. Do not edit: change the spec and regenerate.
export const SENSE_PREVIEW = {
  "domain": "Procure to Pay Enterprise",
  "contextName": "PROCURE_TO_PAY_ENTERPRISE",
  "contextFqn": "MFG_PROCURE_TO_PAY.PUBLIC.PROCURE_TO_PAY_ENTERPRISE",
  "semanticView": "PROCURE_TO_PAY",
  "scope": [
    {
      "kind": "Ontology views",
      "pattern": "MFG_PROCURE_TO_PAY.ENT_ONTOLOGY.*",
      "why": "the entity views and scenario inputs the governed concepts are bound to"
    },
    {
      "kind": "Consumption layer",
      "pattern": "MFG_PROCURE_TO_PAY.GOLD.*",
      "why": "the marts every page and metric is built on"
    },
    {
      "kind": "Write-back",
      "pattern": "MFG_PROCURE_TO_PAY.ENT_WRITEBACK.*",
      "why": "the simulated S/4HANA tables the governed actions change"
    },
    {
      "kind": "Semantic view",
      "pattern": "MFG_PROCURE_TO_PAY.SEMANTIC.PROCURE_TO_PAY",
      "why": "governed metrics and dimensions, with verified queries"
    },
    {
      "kind": "Query history",
      "pattern": "MFG_PROCURE_TO_PAY.*",
      "why": "how people actually query and join these objects"
    }
  ],
  "questions": [
    "Which material groups are bought off contract although another supplier holds a contract for them?",
    "Which suppliers carry the most open purchase order value at plants with short buffers?",
    "Which supplier invoices are unpaid for goods a plant has not received yet?"
  ],
  "ungoverned": [
    "MART_AP_MONTHLY",
    "MART_P2P_MONTHLY"
  ]
} as const;
