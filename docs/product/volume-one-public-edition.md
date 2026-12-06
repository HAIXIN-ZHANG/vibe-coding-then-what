# Volume I revised edition · product requirements

Updated 6 December 2026. This document covers what the next public edition of *AI Wrote It. It Runs. Then What?* must do for a reader, and how we will know. The order of work is set by the [roadmap](../roadmap.md) and the [current decisions](#current-decisions) below link back to their sources. The previous version of this document is [archived](../archive/volume-one-public-edition-2026-11-26.md).

## Reader and promise

**Who it is for.** People who can already build something with AI but cannot explain why it works, or why it breaks. That includes engineers strong in one layer, career changers and newer developers. From Phase 3 (promotion), a second group arrives from LinkedIn or the author's résumé.

**What it promises.** Readers follow one course-enrolment story from a button that says "success", through the page, the API, the database, background work, release, recovery and AI inside the product. Afterwards they can explain why the outcome happened and what would change it. It reads like a story, not a manual.

## What this edition contains

| Area | In this edition |
| --- | --- |
| Chinese manuscript | The 51 published pieces. The new preface opening, taken from the author's voice sample. The eight part openers and the whole-book map. The trimmed Part 8 chapter. The closing retitled 《今天就到这儿吧》. The five flagship pieces revised to the depth standard (the first chapter, browser foundations, the AI-evaluation chapter, and the Part 2 and Part 4 calibration samples) and a deepened Part 8 ([revision plan](../../book/planning/volume-one-revision-plan.md)). Other pieces carry honest status labels; the remaining batches are Phase 2 maintenance |
| English | The existing adaptations stay: the preface and browser foundations in full, and two overviews that link to the Chinese text. New English adaptations move to Phase 3 |
| Titles | The [PDR-007](../decisions/pdr-007-titles-and-positioning.md) titles across the site. URLs unchanged |
| Reader | The journeys below, in the V4 design (direction A + B): three accent colours, four paper tones, serif body text and margin notes ([PDR-009](../decisions/pdr-009-reader-feature-triage.md)). Quote cards and RSS move to Phase 3 |
| Presentation | Not in this edition. The author and works page, share cards and quote cards move to Phase 3, promotion ([roadmap](../roadmap.md#phase-3--promotion-and-expansion)) |
| Print | The 209-page A5 edition stays as it is. Follow the [PDF rules](#pdf-layout) once the revision is stable |

**Out of scope:** accounts and sync, hosted AI and comments (all paused); the web print-edition viewer, the store app and video (paused); the offline bookshelf and code sandbox (stopped); swipe or pull-to-next-chapter gestures; and site measurement, which starts after this edition is public.

## Content standard for revised pieces

- **Open on something a reader can see happen**, not on a definition.
- **Explain the mechanism and its conditions** precisely enough to check. Use a worked example, numbers or a figure where prose alone leaves the reader guessing.
- **Let the reader reason about a changed condition**, so they can say what would happen if one thing were different.
- **Keep the voice:** light, literary, a little humorous, with the author's uncertainty intact. Vary the structure rather than repeating a template.
- **Label teaching assumptions** and keep them apart from the author's real experience.
- **English is an adaptation, not a translation:** it keeps the meaning, the degree of certainty and the comic timing.

## Reading journeys

**P0** must work for this edition to ship. **P1** should work; a known gap is acceptable if it is stated. The current-state column describes main on 28 November 2026, inferred from the reader code and its end-to-end tests. Real devices have not been checked.

| ID | Journey and expected outcome | Priority | Current state | Gap for this edition |
| --- | --- | --- | --- | --- |
| R01 | **First visit.** Start reading and the contents are visible; the first action opens an available chapter. No invented progress | P0 | Exists | Restyle in V4 |
| R02 | **Return visit.** Continue names and opens the saved chapter and heading. From the beginning stays available. A stale record falls back to the chapter honestly | P0 | Exists, at heading level | Copy must not promise exact paragraph return |
| R03 | **Shared link while another position is saved.** The link wins. A missing section falls back within its chapter, with an explanation | P0 | Exists | None |
| R05 | **Change text size while reading.** The passage stays recognisable; body, headings, code, captions and quotes all scale; preferences persist, or are honestly session-only | P0 | Control exists | Default mobile size feels small and the control is hard to find (author feedback). Fix both in V4; check on a real phone |
| R06 | **Open a figure or note, then close it.** The explanation has context; closing returns to the passage and a sensible focus | P0 | Only for specific figures | A general figure view with return. Flagship pieces depend on diagrams |
| R08 | **Read EN or ZH; use contents, next and previous, search and the language switch.** Ordinary paths stay in the URL's edition; an overview offers the Chinese original without pretending to be a translation | P0 | Exists | Recheck after the rename and the new English pieces |
| R11 | **Search, an empty result, or corrupt saved data.** Search covers only available text, with clear recovery; bad storage never blocks reading | P0 | Exists | None |
| R12 | **Switch accent, paper tone, light or dark, reduced motion; a failed image.** Text stays legible and selected controls are identifiable without colour alone; failed images leave captions and a way back | P0 | Six accents exist | Three accents and four paper tones (24 combinations); test failed images |
| R15 | **Report a problem.** From any chapter, a reader can open a GitHub issue with the chapter, section and selected text filled in. Nothing is sent without the reader's action | P0 | GitHub issue draft exists | Make the entry easy to find from every chapter. Email comes later, with the Volume II serial |
| R04 | **Open contents mid-chapter, pick a section, close.** The heading is visible below the fixed controls; focus returns sensibly | P1 | Exists on desktop | Contents in a bottom sheet on mobile |
| R07 | **Bookmark a passage, revisit it, remove it.** It is independent of automatic resume; a failed write never claims success | P1 | Exists | Restyle |
| R09 | **Chapter → book home or book selection → Back.** Labels are distinct; language and place are kept; planned books are labelled as planned | P1 | Exists | Two-book landing becomes three works |
| R10 | **Tablet split view; keyboard and touch.** The passage and figure stay in view; sidebars yield before the prose is squeezed | P1 | Tested in emulation | Real iPad check |
| R13, R16 | **Arriving from LinkedIn at an author and works page; sharing a quote card.** | Phase 3 | Missing | Deferred with promotion (PDR-005 amendment, 28 November) |
| R14 | **Part openers and the whole-book map.** Each part starts with its opener, and the map can be reached from any chapter | P1 | Missing | Reader support for part introductions |

## Two-chapter trial

The selected destination is `/beta/` under the GitHub Pages project path. This is a public URL if released. Mark every page `noindex, nofollow`. These hints do not restrict access. Its four pages pair chapters 1 and 2 in Chinese and English. Readers can switch language within the same chapter, turn between the two chapters and open each of six figures in either language. The 18 deployed files are those four pages, twelve SVGs, one stylesheet and one script. Review the generator and export verifier separately as repository source. Neither ships in the excerpt. Keep private paths out of the public branch. Exclude other chapters, the PDF, full-book navigation, indexes, working files and private source metadata.

Use one theme button with its current swatch and name. The six radio options pair a bordered V4 paper swatch with a name and mark the selection with a check. Show System as a split light/dark circle. Arrow keys change selection. Escape or an outside click closes the menu. Escape returns focus to the button. Apply the [accessibility checks](#accessibility).

Explicit theme choices take precedence over the system setting. The selector and the rendered colours must agree after Back and Forward. Closing an enlarged figure restores focus and keeps its trigger visible after a resize. With scripting disabled, chapter links and original SVGs remain usable.

Each chapter must stand alone when opened from a shared link. Identify the excerpt and author in each language. At the end of chapter 2, mark the end of the excerpt, show only the version label (试读版 1 or Preview 1), and ask where readers got stuck and what they would check first next time. Invite replies through the person who shared it. No on-site feedback collection. Keep the actual sharing date in the release record with the full reviewed head. Do not regenerate pages to add a date.

Follow the [two-chapter release checks](../tasks/T-010-v4-reader.md#two-chapter-release). The excerpt neither authorises publication nor establishes full-reader acceptance. The checks below apply to the full revised edition.

## Accessibility

The whole site targets [WCAG 2.2 Level AA](https://www.w3.org/TR/WCAG22/). These product checks guide review. Conformance remains unverified.

- Set page and passage languages. Provide a skip link, landmarks, ordered headings, descriptive figure alternatives and table header associations. Make scrollable code keyboard accessible.
- Use `rem` for text. Respect user font settings. Check 200% zoom without page-wide horizontal scrolling and test reflow separately at 320 CSS px. Keep horizontal scrolling inside content that needs it, such as a wide table.
- Require a hit area of at least **44 × 44 CSS px** per control, including each trial theme row. [AA criterion 2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum) specifies 24 × 24 CSS px with exceptions including spacing and inline links. Support touch and keyboard without hover.
- Give `:focus-visible` a 2 px accent outline with a 2 px offset. Check visibility and contrast in all six trial themes. Keep focus clear of fixed bars. Underline links, name colours and express status in words. Announce changes such as a saved bookmark to screen readers.
- Move focus into modal dialogs and sheets, contain it there, close with Escape and return focus to the opener. Annotate focus order and accessible names on each V4 frame. Give all 13 V4 effects a reduced-motion alternative.
- Walk all four reading paths by keyboard. Read chapter 1 on iOS with VoiceOver and on Android with TalkBack. Record device, language, zoom and failures. Adding axe to CI remains a proposal requiring approval for installation and CI changes.

## PDF layout

The C-r2 proof passed D5 with follow-ups on 6 December. Keep the 209-page A5 edition intact. Wait for stable text before full typesetting, final pagination, contents page numbers and indexing.

- Keep large chapter numbers, book title on left running heads, chapter title on right, blue folios and sans-serif captions with blue numbers. Use the [web numbering convention](../design/v4/figure-format.md#numbers) in print too, including the hyphen in 图 1-2.
- Keep each figure and caption together. If they do not fit, move both to the top of the next page and let prose fill the gap.
- Split long code only with at least two lines on each side of the break. Mark the continuation （续）. Repeat table headers across pages. Supply one grayscale proof to check that blue rules remain legible.
- In the next proof, remove the stray space before the closing quote in “报名的人在哪里看？” on C-r2 page 24.

## Verification

- **Devices and browsers:** a real iPhone and iPad in Safari, plus desktop Safari and Chrome. Emulation alone does not count.
- **Coverage:** both languages; four paper tones, each in light and dark; reduced motion; denied storage; a failed image.
- **Audience panel first:** before real readers, the [audience panel](../roles/audience-panel.md) rehearses each flagship piece with the relevant [personas](../audience/personas.md). Its reports are hypotheses for revision, never acceptance.
- **Human reading:** three to five target readers each read one flagship piece without coaching, then explain the mechanism in their own words. Record where they stalled, separately from what they said.
- **Who records what:** the Developer records build, test and device results in the task file. The Tech Lead checks them first, and the PM runs the product desk check. The author gives the final reader verdict.

## Signals after release

No targets are set; record what actually happens. For this edition, the signal that matters is whether readers can explain a mechanism, and where they stall. Promotion signals start in Phase 3: post replies, peer shares, and conversations that mention the work.

Site measurement starts after this edition is public ([PDR-005](../decisions/pdr-005-project-purpose.md#decisions)).

<a name="decisions-needed-before-release-scope-is-frozen"></a>

## Current decisions

The table records what applies to the revised edition and the project around it. Dates identify the decisions where the sources give them. Implementation, reviewer checks and publication have their own status.

| Topic | Decision in force and why | Decision-maker, date and source |
| --- | --- | --- |
| Purpose and order | Volume I can ship independently. Finish its framework, five flagship revisions, deeper Part 8, frozen V4 reader and reader trial before starting the guide and Volume II serial. Keep promotion last. The reader outcome comes first, and the later portfolio uses the finished work as evidence. This supersedes the overlapping writing and early promotion plan. | Author, 26–28 November. [PDR-001](../decisions/pdr-001-first-volume.md#context-and-choice), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026), [current roadmap](../roadmap.md#order-of-work--rules-for-every-role-and-ai) |
| Titles and positioning | Use the approved titles and subtitles for the three works and keep their distinct purposes and shared story-led voice. Use the current repository slug and URLs so existing links keep working. The original title remains on the published 209-page PDF and dated records. A series name can wait until Phase 3. | Author, 27–28 November. [PDR-007](../decisions/pdr-007-titles-and-positioning.md#decisions), [rename scope](../decisions/pdr-007-titles-and-positioning.md#consequences) |
| Languages and depth (O02, O06, O08) | Chinese is the source. Keep both full English adaptations and the two overviews. The two calibrated samples establish the depth standard used with the first chapter, the browser chapter and the AI-evaluation chapter. Add the planned part openers and whole-book map. Revise the preface and Part 8, and retitle the closing as scoped above. The other chapters stay readable with honest status labels. Further English adaptations come in Phase 3, and other revision batches are Phase 2 maintenance. | Author, 26–28 November. [PDR-001 amendment](../decisions/pdr-001-first-volume.md#amendment--m4-reference-samples-and-paired-designs), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026), [revision plan](../../book/planning/volume-one-revision-plan.md) |
| Print (O03) | Retain the 209-page A5 edition. Make a matching PDF after the revision round stabilises, so print follows stable content. | Author, 26–28 November. [PDR-001 amendment](../decisions/pdr-001-first-volume.md#amendment--m4-reference-samples-and-paired-designs), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| Edition labels (O01) | Use 新修订 and 初版 from the manifest’s `revision` field for each piece, with dated repository release notes for each public update. The reader shows no edition-wide version name. This replaces the provisional Beta 1 label. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Resume and bookmarks | Keep automatic resume separate from explicit bookmarking. A shared passage URL takes precedence, and saved positions and bookmarks stay on the device. Use clear fallbacks for stale targets and failed storage, so the reader can tell what was saved. | Author with Product clarification, 26 November. [PDR-002](../decisions/pdr-002-reading-state.md#context-and-choice) |
| Paired languages | Pair Chinese and English states at comparable widths and settings. Use English layer names and reviewer captions outside the Chinese frames. This makes differences in density and wrapping visible while the reader interface follows the URL’s edition. | Author, confirmed 26 November. The original request date is unrecorded. [PDR-003](../decisions/pdr-003-design-editions.md#context-and-choice) |
| V4 visual direction | Retain the book-like serif reading area and restrained controls from A + B, with no drop cap. The three accents are Blue, Iris and Graphite, and the four tones are White, Paper, Mist and Quiet grey, each in light and dark. This replaces the earlier one- and six-accent proposals. Typography and calm reading take priority. | Author, 28 and 30 November. [PDR-009 decisions and art direction](../decisions/pdr-009-reader-feature-triage.md#art-direction--decided-28-november-2026), [PDR-012](../decisions/pdr-012-v4-motion.md#decisions) |
| Browser support (O04) | Support Safari on iOS and iPadOS 17 or later and the latest two major desktop versions of Safari, Chrome and Edge. Firefox must remain readable and usable, with optional typographic enhancements. Verify each T-010 slice, keeping real iPhone and iPad checks explicit. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Chapter navigation and motion (O05) | Keep a visible next-chapter control and native navigation. Swipe and pull gestures stay out of the main flow. Provide reduced-motion alternatives for the original 12 effects and the chapter-end dock (effect 13). The cover and next-chapter transitions are the only Phase 1 exceptions to normal page loads, conditional on technical checks. Motion effect 7 is also checked before implementation. This amends the earlier motion limits and deferral. | Reviewer under delegation, 27 November. Author, 30 November. [PDR-006 design amendment](../decisions/pdr-006-two-desk-workflow.md#design-amendments-to-pdr-003), [PDR-012](../decisions/pdr-012-v4-motion.md#decisions), [motion checks](../design/v4/motion.md#check-before-building) |
| Figure, note and feedback scope (O09) | Keep figure viewing and return, and implement margin notes when revised material needs them. Report a problem opens a GitHub issue draft from each chapter. Email waits for the Volume II serial, and author presentation, quote cards and RSS wait for Phase 3. This keeps current work on reading and leaves new channels to the later edition. | Author, 28 November. [PDR-009](../decisions/pdr-009-reader-feature-triage.md#decisions), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| PostgreSQL evidence (O07) | A desk trace against PostgreSQL 18 documentation is enough for the Part 4 example. Describe it as traced. A container run is optional and needs separate authorisation. This supersedes the earlier runnable-example prerequisite. | Author, 28 November. [T-012 change of plan](../tasks/T-012-postgresql-example.md#change-of-plan--28-november-2026), [desk trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md) |
| English revision notice (O10) | Retain the English adaptation when its Chinese source changes. Show “Adapted from the first Chinese edition. The Chinese chapter has since been revised” only when source hashes differ, and link to the revised Chinese. This explains the version difference without promising a new translation. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Design authority and acceptance | Use Figma for frontend appearance and states, and tie each implementation slice to a fixed design snapshot. The Designer supplies references, the Visual Designer draws, and the Tech Lead and Designer check the evidence. Independent design review precedes the author’s final Figma acceptance. The repository HTML supplies the comparison baseline and backup. | Author, 29–30 November, with the native drawing route approved on 2 December. [PDR-011](../decisions/pdr-011-figma-first.md#decisions), [PDR-013](../decisions/pdr-013-design-split.md#decisions). The later route and review are recorded on the local T-014 task branch. |
| Measurement | Use real-reader explanations and stalls to check the writing. Keep later site measurement separate from reader acceptance. Umami is the planned option after the revised edition is public, with an author-created account and a separately authorised implementation. This replaces the home-built collector and early measurement. | Author, 27–28 November. [PDR-005 decisions](../decisions/pdr-005-project-purpose.md#decisions), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| Workspace and collaboration | Keep the author's checkout clean and use independent task worktrees. Stage first review and acceptance are distinct, with the author retaining their approvals and voice pass. Current rules live in the agent entry and collaboration guide, including the shared mailbox and the later stage cadence. These replace the fixed two-desk handoff details. | Author, 26 November–2 December. [PDR-004](../decisions/pdr-004-author-main.md#context-and-choice), [PDR-006](../decisions/pdr-006-two-desk-workflow.md#decision), [PDR-008 amendments](../decisions/pdr-008-roles-and-modes.md#amendment--tech-lead-in-the-execution-group-29-november-2026), [working rhythm](../../AGENTS.md#working-rhythm), [collaboration](../collaboration.md) |

## Design reference and constraints

- **Comparison baseline:** the [V4 HTML reference](../design/v4/reader-v4-design.html) contains the 39 frames accepted by the author on 28 November 2026 ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)). Its tokens and component guidelines come from the author’s private Editorial Reader design system. Figma governs appearance and states under the design-authority decision above.
- **Native V4:** the Visual Designer worked through the official Figma MCP in the existing Design History file. The author retired the custom Bridge, and the earlier drawing steps are historical. The legacy pages and resources remain protected. The complete native set has had Tech Lead first review. Independent design review and the author’s final Figma acceptance remain pending.
- **Local implementation:** on 3 December the author approved starting [T-010](../tasks/T-010-v4-reader.md) locally within its task scope. Record the reference snapshot for that work and reconcile it with the final design decision. Pushing, opening a PR, merging, publication and deployment each follow their own authorisation.
- **Layout:** long-form comfort comes first. Text, code, tables and captions must fit at 320 px and when text is enlarged; a narrow-layout overlap of book-card artwork with its text was seen on 26 November and needs rechecking.
- **Motion:** the original 12 effects on the [motion page](../design/v4/motion.md) ([PDR-012](../decisions/pdr-012-v4-motion.md)) plus the 6 December chapter-end dock direction for V4 only. The dock can offer Continue without turning the page automatically. Keep ordinary navigation available. Use a 150 ms fade under reduced motion. The final chapter retains its tools. No scroll hijacking, no infinite animation loops, and an alternative for every action under reduced motion.
- **Language pairs:** Chinese and English screens are designed as matching pairs, with English layer names and reviewer captions placed outside the reader interface.
