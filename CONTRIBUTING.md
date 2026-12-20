# Contributing

Thank you for helping improve the GovAI Delivery Kit.

## What contributions are useful

- Primary-source corrections and working official URLs.
- Jurisdiction-specific legal or procurement checklists, clearly labelled.
- Accessibility, localization, and static-site improvements.
- Templates tested in real public-sector or civic-technology work.
- Validation tests and data-schema improvements.

## Evidence rules

1. Distinguish primary sources, reputable secondary sources, teaching cases, and personal synthesis.
2. Add every source to `data/sources.json` with a verification status.
3. Do not present course transcripts, slides, screenshots, or copyrighted text as repository content.
4. If correcting a claim, preserve the correction context in `docs/methodology.md` or the relevant case data.
5. Do not invent adoption numbers, users, partners, awards, or evaluation results.

## Development workflow

1. Edit JSON files under `data/`, not the generated `web/data.js`.
2. Run:

   ```bash
   python3 tools/validate.py
   python3 tools/build_web_data.py
   ```

3. Open `web/index.html` and check the affected tabs.
4. Describe what changed and how it was verified in the pull request.

## Data conventions

- IDs are stable. Existing prefixes are semantic (`C` controls, `R` risks, `D` domains, `L` levers). Do not reuse deleted IDs.
- Every mapping must reference an existing ID.
- Use concise, original wording. Short quotations require attribution and should be minimal.

## Code of conduct

Be precise, respectful, and explicit about uncertainty. Public-sector AI affects people's rights and access to services; review contributions with that impact in mind.
