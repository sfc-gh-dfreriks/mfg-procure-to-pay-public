// Page ids the ported Ontology & scenarios pages navigate with, mapped onto this app's sidebar ids.
export type PageId = "model" | "snowflake" | "sense" | "sense-drafts" | "sense-ask" | "ask" | "scenario" | "ripple" | "mitigation" | "execute";

export const ONT_PAGE: Record<PageId, string> = {
  model: "ont-model", snowflake: "ont-agent", sense: "ont-sense", "sense-drafts": "ont-sense-drafts", "sense-ask": "ont-sense-ask",
  ask: "ask-cortex", scenario: "ont-scenario", ripple: "ont-ripple", mitigation: "ont-mitigation", execute: "ont-execute",
};

/** Suggested questions for the domain-wide Ask Cortex topic "ontology" and the Ask with Sense page. */
export const DOMAIN_SUGGESTIONS = [
  "Which plant depends most on a single supplier, and does that supplier have a contracted alternate?",
  "Which preset scenario puts the most cash at risk, and how much can the S/4HANA actions protect?",
  "Which suppliers below 70% OTIF still get new purchase orders?",
  "What does the ontology say a Supply Line is, and which data is bound to it?",
  "Which procure-to-pay actions does the ontology govern, and what must be true before each can run?",
];
