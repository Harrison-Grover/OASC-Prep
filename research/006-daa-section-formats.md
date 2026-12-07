# 006 · DAA: each section in detail (for faithful simulations)

**Date:** 2026-12-07 · **Question:** What exactly does each DAA section look like, so the practice tools can match it?

**Source quality:** the official RAF DAA page and the official Royal Navy page both returned 403. **Everything below comes from commercial prep sites** (read 2026-12-07; most updated in Aug–Nov 2026) and is tagged `[COMMERCIAL]`. Where they agree, confidence is moderate. Where they disagree, both values are given. Items on these sites are the vendors' reproductions, not official items.

## 1. Overall
| Point | Finding | Sources |
|---|---|---|
| Sections | 6 sections, delivered as 8 timed parts: Verbal · Numerical 1 · Numerical 2 · Work Rate · Spatial 1 · Spatial 2 · Electrical · Mechanical | daapractice, gameassessmentprep, cogniprep (agree). JobTestPrep/How2Become put mechanical before electrical. |
| Totals | **128 questions, about 69 timed minutes.** About 90 min including instruction screens. | Sum of per-part figures (daapractice, gameassessmentprep, cogniprep); RN advice reported by cogniprep. JobTestPrep says "100–110 q / ~70 min" (it contradicts its own part figures). |
| Answer format | Multiple choice, mostly **5 options (A–E)**. Mechanical is reportedly **3 options** (A / B / "the same"). | JobTestPrep; daapractice |
| Calculator | **None.** No smart watch. Pencil and paper allowed for working. | JobTestPrep, gameassessmentprep, cogniprep |
| Navigation | One source says the official familiarisation has Back/Next, a per-part summary, flags and Submit. Real-test navigation is unconfirmed. | cogniprep `[UNVERIFIED]` |
| Negative marking | None published. Advice is to answer every question. | cogniprep `[UNVERIFIED]` |
| Scoring | No pass mark published. Scored per section, with per-role or per-service requirements. | All sources |
| Where | Online at home, or at an AFCO. | JobTestPrep, practicetestgeeks (citing RAF page) vs militaryaptitudetests (AFCO only) |
| Memory section | Dropped from the old AST. One older-style source still lists it. | Most sources vs militaryaptitudetests |

## 2. Part by part
| Part | Qs / time | What an item looks like |
|---|---|---|
| **Verbal reasoning** | 20 / 15 min | Sources disagree. Some describe short passages with inference questions. Others (cogniprep; daapractice's own examples) describe **logic puzzles**: people described by attributes such as experience, authority and speed, matched to a requirement; preference orders; rules tables with exceptions; "Cannot tell". Example: five employees with years of experience and authority level; "who is the most experienced among the highly authoritative?" → filter first, then rank. |
| **Numerical 1** | 12 / 4 min | Pure arithmetic: fractions, decimals, the four operations, simple equations. Examples: 2⅔ + 2⁄9 = 2 8⁄9; 7x − 35 = 5 − 3x → x = 4. |
| **Numerical 2** | 15 / 11 min | Data interpretation from **tables, charts and graphs**: rates, speed/time, percentages, finding a wrong figure. Example: ferry timetable with operators, weekday and weekend times and fares; "cheapest crossing that arrives in time". |
| **Work rate** | 20 / 4 min (~12 s each) | A **3-row code grid**: a row of letters, a row of numbers and a row of symbols, with each column linked. Given a 3-letter code, pick the option that represents the same columns using numbers and/or symbols. Example: columns G/2/♦, E/4/⇔, Q/5/■, Z/1/▼; code E-Q-Z → "⇔51". |
| **Spatial 1** | 10 / 4 min | **2D assembly:** 3–4 flat pieces with **lettered edges**. Join edges with matching letters, then pick the resulting outline from 5 options. |
| **Spatial 2** | 10 / **3 min** (one source says 4) | **3D rotation:** two block objects, each with a **dot on one corner**. Pick which of 5 rotated pairs keeps both dots in the same corners. |
| **Electrical** | 22 / 15 min (alt: 21 / 11) | GCSE-level circuits: batteries, switches, bulbs, fuses, series/parallel, Ohm's law, meters, symbols. Example: parallel branches with 50 Ω, 30 Ω, 30 Ω and 10 Ω loads; which draws the most current → 10 Ω. |
| **Mechanical** | 19 / 13 min (alt: 20 / 10) | Diagrams covering levers, pulleys, gears, springs, pressure, tools and scales. Usually 3 options (A / B / same). Example: in a gear train, if gears 2 and 3 turn clockwise, which way does gear 1 turn? |

## 3. Design rules for `games/daa.html` (derived from the table above)
- Use the 8 parts in the majority order, with the majority question counts and time limits. Where sources disagree, the alternative is given in the game's info panel.
- No calculator. Back/Next and a question palette within each part, then a per-part summary and per-section scores.
- Use 5 options except Mechanical, which uses 3.
- All items are **generated originals in the described formats**, never copies of vendor or official items.

## Sources
- JobTestPrep, "RAF Aptitude Test: DAA Practice & Guide" (upd. 28 Aug 2026). https://www.jobtestprep.co.uk/raf-aptitude-examples
- JobTestPrep, "Free RAF DAA Practice Test" (upd. 6 Aug 2026). https://www.jobtestprep.co.uk/raf-aptitude-test
- DAA Practice FAQ. https://daapractice.co.uk/faq/
- PracticeTestGeeks, "DAA" (upd. Nov 2026). https://practicetestgeeks.com/daa-test
- How2Become, "RAF DAA Q&A". https://www.how2become.com/guides/raf-defence-aptitude-assessment/
- GameAssessmentPrep, "RAF DAA". https://www.gameassessmentprep.com/raf-daa
- CogniPrep, "Defence Aptitude". https://cogniprep.app/games/defence-aptitude
- MilitaryAptitudeTests.org, RAF (upd. 13 Oct 2026). https://www.militaryaptitudetests.org/employers/raf
- Royal Navy, DAA page (403, not read). https://www.royalnavy.mod.uk/careers/joining-process/defence-aptitude-assessment
