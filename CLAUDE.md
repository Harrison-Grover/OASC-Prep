# OASC Prep: project rules

## Every claim must be backed by research from key sources `[RULE, 2026-12-07]`
Every claim in this project must rest on research from key sources. That covers what OASC involves, how a test works, what assessors look for, and every tip or "optimal strategy". It applies to research write-ups, game instructions, feedback text, question banks, and anything later published on the website.

- **Key sources, in order of weight:**
  1. Official RAF/MOD material: recruitment.raf.mod.uk, candidate notes for guidance, FOI responses.
  2. Peer-reviewed or government research, such as DTIC, journals and assessment-centre meta-analyses.
  3. Recent first-hand candidate accounts.
  4. Commercial prep sites, last.
- **Cite every claim** to a numbered research file, or inline with source and year.
- **Tag the confidence** of each claim: `[OFFICIAL]`, `[ACADEMIC]`, `[FIRST-HAND]`, `[COMMERCIAL]`, or `[UNVERIFIED]`. Where sources disagree, say so and don't pick one silently.
- **Mark anything with no source** `[UNVERIFIED]` and never state it as fact. In game UI, put the source in an info panel.
- **Simulations:** when a game imitates a real test (for example a CBAT module), describe it as a training approximation built from the cited descriptions, never as the real test.

## Research log
- All research goes in `research/NNN-short-title.md`, numbered in the order it was done.
- Each file starts with `# NNN · <title>` and ends with a sources list.
- Add a row to `research/README.md`, then commit and push straight away.

## Deliverables
Never overwrite pptx/docx/xlsx/pdf deliverables. Each new version goes in a new `-vN` file.

## Structure
- `research/`: numbered research log.
- `games/`: static HTML/JS training tools, no build step, so they can later be hosted as a website.
