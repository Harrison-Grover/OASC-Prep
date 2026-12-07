# Next steps (updated 2026-12-07)

## Decision for Harrison first
**Which route are you taking?** The answer decides what gets built first.
- **Reserve Media Operations Officer.** You must currently work or study as a journalist or PR practitioner, and have a portfolio. Process: squadron information event → Remote Officer Filter Interview → health → fitness → OASC. No DAA is listed. See research/005 §3.
- **Regular People Operations Officer, then the Media career pathway.** The DAA is likely, then OASC. Confirm this with your AFCO.

Either way, **OASC applies**, so the board-day tools come first.

## Build queue
1. **DAA simulator page (`games/daa.html`).** The question generators for all 8 parts are already written in `games/daa-gen.js`, but untested. Still to build:
   - Full mock: 8 parts, 128 questions, ~69 min, using research/006 timings.
   - Single-part practice.
   - Back/Next navigation, question palette, flags, auto-submit when time runs out.
   - Per-part results with explanations.
   - Test every part in Chrome, especially the 3D spatial items and the circuit drawings.
2. **Command task trainer (`games/command.html`).**
   - Generated hangar task: gaps, planks, barrel, rope, load, rules.
   - 2-min survey, then a plank-allocation puzzle checked against the rules.
   - Timed brief (aim, plan, roles, safety, timings) and a self-check. See research/007 §4.
3. **Update `planning.html` to the reported formats** (research/007 §2):
   - Individual mode: 20 min study, then 10 min questioning on timings, rejected options and a curveball.
   - Group mode: 15 min study, then 20 min group discussion with a printable brief, then questioning.
4. **Update `board.html`:**
   - Interview question bank in two parts: achievements, then motivation/knowledge.
   - Official 2026 topic categories: NATO, Air Power, RAF roles, the role and military operations, training, specialisation, current affairs.
   - Media Ops questions.
   - A Remote Officer Filter Interview mode.
   - Discussion exercise options: 3 × 5 min topics or 1 × 15 min.
5. **Update `games/index.html`:** put the board-day and DAA tools at the top, and label the CBAT games as aircrew-only.

## Research queue
- The 9 CLM attributes and the BARS anchors used at IOT (research/005 §2).
- Media Ops role knowledge for the interview: 7644 Sqn, Mobile News Teams, how Defence communications works.
- NATO and Air Power basics, plus current RAF operations and aircraft, at the level the booklet expects.
- Current fitness standard: the 2.4 km PJFT times for your age and sex.
- Ask your AFCO or squadron for the **current OASC notes for guidance** and the **DAA familiarisation link**. Neither is available online any more.

## How to resume
Open Claude Code in `Documents/OASC-Prep` and say "carry on with NEXT-STEPS.md".
