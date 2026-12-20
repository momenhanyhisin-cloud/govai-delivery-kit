# Methodology and limitations

## Problem this project addresses

Public AI governance frameworks often state high-level principles. Delivery teams still face a more practical question: **which control, leadership behaviour, metric, or feedback loop should change for a specific risk?**

The GovAI Delivery Kit is an implementation layer between principle documents and day-to-day public-sector management. It does not replace legal compliance, procurement review, security assessment, or formal audit.

## Conceptual model

The toolkit combines four layers:

1. **Rights and rules**: legal authority, human rights, privacy, procurement, and sector obligations.
2. **Control system**: inventory, risk tiering, data governance, security, human oversight, monitoring, incident remedy, and vendor accountability.
3. **Delivery system**: leadership practices that make controls usable—trust, ownership, dialogue, targeted training, and adaptive oversight.
4. **Learning system**: indicators, qualitative context, appeals, incidents, override data, audits, and iterative review.

The central hypothesis is practical rather than causal: **a governance control is more likely to operate when a named owner, evidence artifact, feedback loop, and supporting leadership practice exist.** The data model records these links so they can be inspected and challenged.

## Maturity scale

Each of seven domains uses four descriptive levels:

- **0 — Absent or ad hoc**: no consistent owner, record, or process.
- **1 — Documented but static**: rules exist, but implementation, ownership, or updating is weak.
- **2 — Implemented and monitored**: owners, controls, metrics, and review cadence operate in practice.
- **3 — Adaptive and participatory**: feedback, independent challenge, iteration, and remedy demonstrably improve outcomes.

The average and band labels are heuristics for prioritisation. They are **not**:

- a validated psychometric instrument;
- a certification or audit opinion;
- a representative national or organisational benchmark;
- proof that a system complies with the EU AI Act, GDPR, or any other law.

A low score indicates a question to investigate, not a legal conclusion. A high self-score can still reflect self-assessment bias; evidence artifacts are requested to reduce that risk.

## Mapping method

The initial risk list, governance mechanisms, and leadership practices were synthesised from:

- public AI governance frameworks and primary legal/policy sources;
- a participant's course notes from an online public-sector digital transformation programme;
- practitioner teaching cases, especially Canada's Enterprise Health Approach;
- public-sector transformation research cited in course material, where independently traceable.

Each mapping connects:

- a risk to operational controls and leadership practices;
- a maturity domain to controls and practices;
- a case fact to one or more sources;
- a source to an evidence tier and verification status.

The mappings are **not claims of statistically proven causal effectiveness**. For example, the course-reported "four stable levers" should be traced to the underlying literature before being described as empirically established in academic work. The repository deliberately preserves this uncertainty in `evidence_status`.

## Evidence tiers

| Tier | Meaning |
|---|---|
| A | Primary legal, official, peer-reviewed, or standards-body source checked for this version. |
| B | Reputable secondary source or disclosed consulting research; method and wording still require care. |
| C | Teaching case, practitioner account, or institutional publication. |
| D | Author synthesis or participant course note; used as an index, not as final proof. |

Verification status is more granular than tier. Examples include `primary_verified`, `peer_reviewed_verified`, `secondary_verified`, `course_only_unverified`, `course_claim_corrected_or_qualified`, and `partially_verified_numeric_discrepancy`.

## Verification examples in v0.1

- **Canada EHA**: the 2022 task-force context and initial indicators were traced to a 2025 Treasury Board teaching case by Lau, D'Souza, and Dyck. The course-slide figures of 25 services and 10 departments were not yet located in the primary case text and are labelled as a numeric discrepancy/expansion question.
- **Dubai eGovernment**: peer-reviewed literature supports a 2000 announcement, an 18-month window, and a 70%-online target. The course phrase "all core services" and exact October 2001 launch month are qualified. Official UAE biography shows Sheikh Mohammed was Crown Prince in 2000 and became Ruler in 2006.
- **BCG statistic**: the "about 20% of public-sector transformations meet goals" statement was located in a BCG web article reporting its Digital Strategy Roadmap study. The underlying sample and question wording should be checked before academic citation.

## Validation

`tools/validate.py` checks:

- unique IDs;
- required fields;
- referential integrity across risks, controls, levers, domains, cases, and sources;
- URL shape and verification labels;
- four maturity descriptions per domain;
- non-empty warning signals, actions, practices, and limitations;
- controls not mapped to any risk or domain (warning).

`tools/build_web_data.py` bundles JSON into `web/data.js` so the tool works from `file://` and static hosting without a backend.

## Planned evaluation

Before claiming the tool improves governance outcomes, future versions should:

1. conduct cognitive interviews with public servants;
2. test inter-rater reliability on the same case;
3. compare self-scores with documented evidence and independent review;
4. track whether generated actions are understood, accepted, and completed;
5. add jurisdiction-specific legal mappings with qualified reviewers.

No such evaluation has yet been conducted.
