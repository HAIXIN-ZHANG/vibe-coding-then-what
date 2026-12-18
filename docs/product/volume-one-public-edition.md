# Volume I revised edition · product requirements

The [project roadmap](../roadmap.md) sets priorities. Check the [reader roadmap](../reader-roadmap.md) against the deployed release. Exports describe builds only.

## Reader and promise

This book is for people who can build something with AI but cannot yet explain why it works or breaks. That includes specialists, career changers and newer developers. Enrolment says “success”. Can the student attend? Follow the browser, API, database, background jobs, release, recovery and AI features. Explain the outcome and predict what changes it.

## What this edition contains

- **Chinese.** The author’s voice sample informs the preface, followed by 49 chapters and 《程序员下班指南：今天就到这儿吧》. The [revision plan](../../book/planning/volume-one-revision-plan.md) covers five flagship pieces and Part 8’s cuts and deeper treatment. Keep other chapters accurately labelled through Phase 2.
- **English.** The revised edition covers all 51 pieces, the eight part openers and the map in both languages. Derive coverage from each reviewed export. Count overviews separately. Keep existing paths below the Pages prefix. Full adaptations replace overviews at the usual address. Preserve labelled comparisons under `original-` URLs where available.
- **Editions.** Use [PDR-007](../decisions/pdr-007-titles-and-positioning.md) titles. Label the 293-page revised Chinese A5 and the 209-page first edition clearly. Offer the revision first. Before replacing a download, verify that the PDF fingerprint belongs to the same ordered manuscript digest as the web edition.
- **Reading.** Follow [V4](../decisions/pdr-009-reader-feature-triage.md). Allow voluntary sharing without promotion ([roadmap](../roadmap.md#phase-3--reader-support-and-further-editions)).

Accounts, sync, hosted AI, comments, web print viewer, store app and video are paused. Offline bookshelf and live sandbox are discontinued. Exclude swipe and pull navigation and site measurement.

## Content standard for revised pieces

Start with a scene. Explain the mechanism and limits with a checkable example, figure or numbers where needed. Change one condition for readers to reason through. Separate teaching assumptions from experience. Vary structure. Preserve meaning, uncertainty and comic timing in English. Keep both voices light, literary and gently humorous. Avoid a manual’s tone.

## Reading journeys

Release requires all P0 journeys. P1 journeys should work at release. Disclose any exception and record the outstanding checks in the task.

| ID | Expected outcome | Priority |
| --- | --- | --- |
| R01 | Show contents and a primary action that opens a readable chapter on the first visit. Never invent progress. | P0 |
| R02 | Continue names and opens the saved chapter and section. It does not promise the exact paragraph. Explain stale-heading fallback to chapter start. Allow restarting. | P0 |
| R03 | Shared links override progress. If a section is unavailable, open the start of the same chapter and explain why. | P0 |
| R04 | Choose a section mid-chapter. Closing contents restores focus and leaves the heading visible below controls. | P1 |
| R05 | On a phone, check that the default size is readable and readers can find the controls. Scale prose, headings, code, captions and quotes in place. Persist settings or indicate session-only use. | P0 |
| R06 | Every approved illustration opens at a larger size. Figures and notes retain context. Closing restores position and focus. | P0 |
| R07 | Save, revisit and remove passage bookmarks independently of resume. Report failed writes without showing a saved state. | P1 |
| R08 | Contents, ordinary navigation, search and Continue stay in the URL language. Switch only on reader request. Label overviews visibly in navigation and search, including any links to the Chinese original. | P0 |
| R09 | Distinguish home from the three-work shelf and explicitly label works that are not yet available. Back preserves language and place. | P1 |
| R10 | Split view supports touch and keyboard. Keep the passage and figure in view. Collapse sidebars before they crowd the text. | P1 |
| R11 | Search only available text. Provide a way back from empty results. Readers must still be able to open chapters directly if local storage is blocked or corrupt. | P0 |
| R12 | All 24 combinations remain legible. Selection uses non-colour cues. Reduced motion preserves actions. Image failure preserves captions and return. | P0 |
| R13 | Campaign landing retired by author, 11 December 2026. | Out of scope |
| R14 | Each part has an opener. Every chapter reaches the map. | P1 |
| R15 | Make Report a problem easy to find in every chapter. Preview feedback locally with chapter and section. Only include selected text with explicit consent. Open a GitHub draft only when the reader chooses to. Only the reader submits it. | P0 |
| R16 | Promotional cards retired 11 December 2026. Keep direct links. | Out of scope |

## Two-chapter trial

The bilingual excerpt is live under the project path at `/beta/`. Mark every page `noindex, nofollow`. These hints do not restrict access. Its four pages pair chapters 1 and 2 in Chinese and English. Readers can switch language within the same chapter, turn between the two chapters and open each of six figures in either language. The 18 deployed files are those four pages, twelve SVGs, one stylesheet and one script. Review the generator and export verifier separately as repository source. Neither ships in the excerpt. Keep private paths out of the public branch. Exclude other chapters, the PDF, full-book navigation, indexes, working files and private source metadata.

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
- Walk all four reading paths by keyboard. Read chapter 1 on iOS with VoiceOver and on Android with TalkBack. Record device, language, zoom and failures. Local axe checks supplement device testing. CI changes require separate approval.

## PDF layout

The revised Chinese A5 edition has 293 pages. Preserve the original 209-page edition. Recheck pagination, contents and indexing for any later edition.

- Keep large chapter numbers, book title on left running heads, chapter title on right, blue folios and sans-serif captions with blue numbers. Use the [web numbering convention](../design/v4/figure-format.md#numbers) in print too, including the hyphen in 图 1-2.
- Keep each figure and caption together. If they do not fit, move both to the top of the next page and let prose fill the gap.
- Split long code only with at least two lines on each side of the break. Mark the continuation （续）. Repeat table headers across pages. Supply one grayscale proof to check that blue rules remain legible.
- Check quotation spacing against the current text. The earlier C-r2 proof used different pagination.

## Verification

- Check both languages, 3 accents × 4 tones × 2 modes, enlarged text, reduced motion, denied storage and image failure. Include desktop Safari and Chrome plus real iPhone and iPad Safari.
- Rehearse flagship pieces with the [audience panel](../roles/audience-panel.md) and relevant [personas](../audience/personas.md). Simulations yield hypotheses only. Then three to five target readers each read one flagship piece unaided and explain the mechanism in their own words. Follow the [T-013 question order](../audience/reader-trial-plan.md#how). Change one condition, then ask where they slowed down or skipped.
- The Developer records checks. The Tech Lead reviews first. The PM checks the product and the Designer checks the interface. The Final Reviewer states which evidence they independently verified. The author decides.

## Signals after release

Record stalls separately from feedback and explanations. Measurement requires author approval and privacy review ([T-009](../tasks/README.md)).

<a name="decisions-needed-before-release-scope-is-frozen"></a>

## Current decisions

| Topic | Decision in force and why | Decision-maker, date and source |
| --- | --- | --- |
| Purpose and order | Volume I comes first. The author may read a beta and invite readers while later works proceed. Keep reader feedback distinct from editorial review. Promotion retired 11 December 2026. | Author, 26–28 November and 14 December 2026. [PDR-001](../decisions/pdr-001-first-volume.md#context-and-choice), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026), [current roadmap](../roadmap.md#order-of-work--rules-for-every-role-and-ai) |
| Titles and positioning | Use **Now That AI Is Here** / **既然 AI 已经来了** for the series. Preserve individual titles, subtitles, audiences, bylines, the shared voice and both PDFs. Keep book and chapter routes stable below the new Pages prefix. | Author, 27–28 November and 18 December 2026. [PDR-007](../decisions/pdr-007-titles-and-positioning.md#decisions), [series identity](../decisions/pdr-007-titles-and-positioning.md#series-identity) |
| Languages and depth (O02, O06, O08) | Pair each adaptation with reviewed Chinese source bytes. Review before publication. The Part 2 and 4 samples set the depth standard for Chapter 1, browser foundations and AI evaluation. | Author, 26–28 November. [PDR-001 amendment](../decisions/pdr-001-first-volume.md#amendment--m4-reference-samples-and-paired-designs), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026), [revision plan](../../book/planning/volume-one-revision-plan.md) |
| Print (O03) | Freeze the source for each proof. Check contents, headings, figures and links. Preserve the first edition. | Author, 26–28 November. [PDR-001 amendment](../decisions/pdr-001-first-volume.md#amendment--m4-reference-samples-and-paired-designs), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| Edition labels (O01) | Chinese pieces use 新修订 or 初版 from `revision`. Record a dated release note in the repository for every public update. No edition-wide label or provisional Beta 1 badge. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Resume and bookmarks | Keep progress and bookmarks on-device, separated by book and language. Preserve existing Volume I links and bookmarks. Keep R02, R03 and R07 distinct. | Author with Product clarification, 26 November. [PDR-002](../decisions/pdr-002-reading-state.md#context-and-choice) |
| Paired languages | Pair comparable widths and settings. Use English layer names and reviewer captions outside Chinese frames. Follow R08. | Author, confirmed 26 November. The original request date is unrecorded. [PDR-003](../decisions/pdr-003-design-editions.md#context-and-choice) |
| V4 visual direction | Keep A + B's restrained controls and serif prose without drop caps. Blue, Iris and Graphite replace earlier palettes. White, Paper, Mist and Quiet grey each support light and dark. | Author, 28 and 30 November. [PDR-009 decisions and art direction](../decisions/pdr-009-reader-feature-triage.md#art-direction--decided-28-november-2026), [PDR-012](../decisions/pdr-012-v4-motion.md#decisions) |
| Browser support (O04) | Check each T-010 slice on iOS and iPadOS Safari 17+, and the latest two major desktop versions of Safari, Chrome and Edge. Firefox must remain readable and usable without optional typography. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Chapter navigation and motion (O05) | Keep native navigation and a visible next control. Preserve V4 at rest. Only effects 2 (cover) and 9 (next chapter) may take over navigation after technical checks. Until those pass, use ordinary links. Check effect 7 before implementation. | Reviewer under delegation, 27 November. Author, 30 November. [PDR-006 design amendment](../decisions/pdr-006-two-desk-workflow.md#design-amendments-to-pdr-003), [PDR-012](../decisions/pdr-012-v4-motion.md#decisions), [motion checks](../design/v4/motion.md#check-before-building) |
| Figure, note and feedback scope (O09) | R06 includes margin notes where needed. R15 uses GitHub. Email and RSS remain optional. | Author, 28 November. [PDR-009](../decisions/pdr-009-reader-feature-triage.md#decisions), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| PostgreSQL evidence (O07) | The Part 4 PostgreSQL 18 example is a documented desk trace. For lock timing, use the [corrected example](../../book/revisions/zh/volume-one-r3-depth/p4-roll-call.md#把两个时钟拨慢一些). A container run is optional and needs separate approval. | Author, 28 November. [T-012 change of plan](../tasks/T-012-postgresql-example.md#change-of-plan--28-november-2026), [desk trace](../../book/revisions/zh/volume-one-standard-samples-20261126/evidence/p4-roll-call-desk-trace-20261128.md) |
| English revision notice (O10) | Retain earlier adaptations. Only when the paired and current Chinese source hashes differ, link to the revision with “Adapted from the first Chinese edition. The Chinese chapter has since been revised”. The notice makes no promise of a new translation. Unreviewed source changes still fail validation. | Author, 28 November. [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md#decisions) |
| Design authority and acceptance | Build each slice from a fixed Figma snapshot. Designer supplies references, Visual Designer draws, Tech Lead and Designer check evidence. Independent review precedes author acceptance. | Author, 29–30 November, with the native drawing route approved on 2 December. [PDR-011](../decisions/pdr-011-figma-first.md#decisions), [PDR-013](../decisions/pdr-013-design-split.md#decisions). The later route and review are recorded on the local T-014 task branch. |
| Measurement | Separate reader evidence from analytics. Any future usability measurement needs its own purpose, privacy and implementation decision. No home-built collector. | Author, 27–28 November. [PDR-005 decisions](../decisions/pdr-005-project-purpose.md#decisions), [PDR-005 amendment](../decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026) |
| Workspace and collaboration | Use task worktrees. Keep the author’s checkout clean. Current roles, mailbox and stages supersede older handoffs. Separate review, acceptance, author approvals and voice pass. | Author, 26 November–2 December. [PDR-004](../decisions/pdr-004-author-main.md#context-and-choice), [PDR-006](../decisions/pdr-006-two-desk-workflow.md#decision), [PDR-008 amendments](../decisions/pdr-008-roles-and-modes.md#amendment--tech-lead-in-the-execution-group-29-november-2026), [working rhythm](../../AGENTS.md#working-rhythm), [collaboration](../collaboration.md) |

## Design reference and constraints

- The [39-frame V4 HTML reference](../design/v4/reader-v4-design.html) accepted 28 November 2026 ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)) backs up Figma. Keep the design system private. Use official Figma access, protect legacy resources and leave Bridge retired.
- The author authorised local [T-010](../tasks/T-010-v4-reader.md) on 3 December and accepted V4 in Figma on 7 December. Check covers, interactions, screen readers and devices separately. Push, PR, merge, publication and deployment each need permission.
- At 320 px and with enlarged text, keep prose, captions and book cards free of clipping or overlap. Let wide code and tables scroll inside their own regions without widening the page.
- Standalone contents reuse V4 typography, numbering and part hierarchy. In chapters use a phone sheet or pinnable wide sidebar. Align unnumbered preface and closing titles.
- Keep the [12 motion effects](../design/v4/motion.md) ([PDR-012](../decisions/pdr-012-v4-motion.md)) and the chapter-end dock (effect 13). Provide reduced-motion alternatives for all 13. No scroll hijacking or endless loops.
