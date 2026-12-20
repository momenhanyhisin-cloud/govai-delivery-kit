# GovAI Delivery Kit

**An evidence-traced implementation toolkit for public-sector AI governance — from ethical principles to ownership, controls, metrics, and leadership action.**

[![License: MIT](https://img.shields.io/badge/code-MIT-blue.svg)](LICENSE)
[![Data validation](https://img.shields.io/badge/data-validated%20with%20Python%20stdlib-success.svg)](tools/validate.py)
[![Static tool](https://img.shields.io/badge/web-no%20backend%20or%20tracking-brightgreen.svg)](web/index.html)

> Independent educational project. Not affiliated with UNESCO, the University of Oxford, NIST, the European Union, the Government of Canada, or any case organisation. Not legal advice.

## Why this exists

Governments have strong AI principles, but delivery teams often face a narrower question: **what do we do on Monday morning?**

- Which control addresses a specific risk such as hallucinated advice, bias, weak oversight, or vendor lock-in?
- Who owns it, what evidence should exist, and how do we know it is working?
- How can central oversight support improvement instead of producing late compliance reports?
- How do leaders communicate with anxious staff and keep human accountability for final decisions?

The reported implementation gap is substantial. BCG's 2022 public-sector article, citing its Digital Strategy Roadmap study, states that only about **20% of public-sector transformations met their goals**, compared with a reported 30% cross-industry private-sector average. The underlying survey wording should be verified before academic reuse; the source is recorded in [`data/sources.json`](data/sources.json).

This repository turns that last-mile problem into structured, inspectable data and a browser-based self-assessment.

## What is included in v0.1

- **11 recurring public-sector AI risks**, grouped into performance/oversight, ethics/rights/society, and information integrity.
- **12 operational controls** across legal rights, policy management, people/stewardship, and technical design.
- **5 leadership and oversight practices**, with evidence status separated from unsupported claims.
- **7-domain maturity check** with 0–3 evidence-based level descriptions.
- **Local-first web tool**: answer the assessment, see suggested controls and practices, and export a Markdown report. No account, server, analytics, or data upload.
- **Original templates**:
  - [Adaptive Oversight Canvas](templates/adaptive-oversight-canvas.md)
  - [Digital Transformation Action Plan](templates/digital-transformation-action-plan.md)
  - [AI Strategy Brief](templates/ai-strategy-brief.md)
  - [Generative-AI Use Checklist](templates/generative-ai-use-checklist.md)
  - [Change Communication Plan](templates/change-communication-plan.md)
- **Evidence log and two qualified case studies**:
  - Canada's Enterprise Health Approach and the shift from compliance reporting to service dialogue.
  - Dubai eGovernment, with corrected qualifications about the 70% online target, launch date, and sponsor title.
- **Machine-readable JSON data** and a standard-library validator that checks IDs, references, URLs, and required fields.

## Quick start

### Use the web tool

Serve the repository root with Python and open `http://localhost:8000/web/`:

```bash
python3 -m http.server 8000
```

The page loads the JSON files directly. To open `web/index.html` from `file://`, first generate the local bundle:

```bash
python3 tools/build_web_data.py
```

### Validate the data

```bash
python3 tools/validate.py
```

The validator uses only the Python standard library. After changing JSON files, run `python3 tools/build_web_data.py` if you use the bundled local mode.

## Repository structure

```text
data/       JSON source of truth: risks, controls, levers, domains, cases, sources
docs/       Methodology, limitations, and framework crosswalk
templates/  Reusable Markdown templates
tools/      Validation and web-bundle build scripts
web/        Dependency-free HTML/CSS/JS interface
```

## Core model

```text
Rights & rules  →  Control system  →  Delivery/leadership system  →  Learning loops
```

The maturity scale distinguishes:

1. absent/ad hoc practice;
2. documented but static rules;
3. implemented and monitored controls;
4. adaptive, participatory learning with remedy and iteration.

The score is a **heuristic reflection aid**, not a certification, audit, benchmark, psychometric scale, or legal compliance determination. See [`docs/methodology.md`](docs/methodology.md).

## Evidence discipline

Every case fact and source has a verification status. The project deliberately keeps corrections visible. Examples:

- Course-slide figures are not promoted to primary facts until checked.
- "Ruler of Dubai" is corrected to **Crown Prince at the time of the 2000 announcement**, based on an official UAE biography.
- The verified Dubai target was **70% of services online within 18 months**; "all core services" and the exact October 2001 month remain course-only qualifications.
- Canada's initial EHA indicators and 2022 task-force context are traced to a 2025 Treasury Board teaching case; the reported 25-service/10-department expansion needs further page-level confirmation.

See [`docs/methodology.md`](docs/methodology.md) and the in-app **Evidence & cases** tab.

## Framework alignment

The kit is informally cross-walked to:

- UNESCO Recommendation on the Ethics of Artificial Intelligence (2021);
- NIST AI Risk Management Framework 1.0 (`GOVERN`, `MAP`, `MEASURE`, `MANAGE`);
- the risk logic of the EU AI Act, Regulation (EU) 2024/1689.

It is **not** an official mapping and does not replace current legal texts. See [`docs/framework-alignment.md`](docs/framework-alignment.md).

## Roadmap

- [ ] Add jurisdiction-specific legal checklists with qualified reviewers.
- [ ] Expand verified case library (Estonia, Cambodia, Brazil, Kenya, EU institutions).
- [ ] Add a machine-readable JSON Schema and CI validation.
- [ ] Add English/Chinese bilingual UI.
- [ ] Conduct cognitive interviews and inter-rater testing before treating scores as research measures.
- [ ] Add an optional static report permalink without transmitting answers.

## Contributing

Contributions are welcome, especially primary-source corrections, translations, accessibility improvements, and tested public-sector templates. Please read [`CONTRIBUTING.md`](CONTRIBUTING.md). Do not submit copyrighted course transcripts, slides, or screenshots.

## Citation

If you use the data or templates in research or teaching, cite the repository and the underlying primary sources listed in `data/sources.json`. This project does not claim endorsement by those sources.

## License

- Code: [MIT](LICENSE).
- Written documentation and templates: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), unless a file states otherwise.
- Third-party quotations and linked materials remain under their original terms.
