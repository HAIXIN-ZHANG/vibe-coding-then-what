# T-010 · V4 reader

## Brief

*Delivery Lead and Designer, 28 November 2026. Base: main after T-006. The author accepted the reference design on 28 November 2026 ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)), with the edition label, browser support and English note decided at the same time.*

- **Goal.** Phase 1's reader interface is live and then frozen (roadmap rule 4). A reader on a phone or a desktop gets a book-like page and a quiet interface: one serif column, a chapter opener, a next-chapter card, a bottom sheet for contents and text settings, one style for figures, code and tables, part openers, honest status labels, and a GitHub route for reporting a problem.
- **Executor.** Developer.
- **First source: Figma** ([PDR-011](../decisions/pdr-011-figma-first.md)). Each slice names its design snapshot. The local exception below does not confer final design acceptance.
- **Backup.** [`docs/design/v4/reader-v4-design.html`](../design/v4/reader-v4-design.html). Use it for what Figma does not show. Open it in a browser. It has 39 frames with English reviewer captions, the layout and motion tables, and an acceptance table that matches the slices below. Values come from the Editorial Reader design system (author-private artifact), which since 28 November also documents the seven V4 components and the V4 sizes ([status](../design/v4-status.md#design-system-follow-up)). Its tokens are copied into the design file. If the sources disagree, the slice's Figma snapshot comes first, then the design file, then this brief. Report the conflict before building it. The PRD, accessibility rules and browser support still apply.
- **Inputs.**
  - [PRD](../product/volume-one-public-edition.md): R01–R16.
  - [PDR-009](../decisions/pdr-009-reader-feature-triage.md): what is kept, deferred, paused and stopped, and the 28 November art direction.
  - [V4 status](../design/v4-status.md): decisions and device checks.
  - Held V3 work: commit `87a3483` on local branch `codex/m4-ui-release-20261127` (48 files, not reviewed). Reuse a piece only where it already matches V4, and name what was reused in the Handoff. Never merge the branch as a whole.

### Slices

Eight slices, one pull request each, in this order. Each slice must be accepted before the next one starts, unless the Tech Lead plans two that do not overlap and the Designer agrees. Every slice is a [checkpoint](../collaboration.md#checkpoints). Slices 1, 5 and 6 also stop after their first working screen ([platform checks](../roadmap.md#platform)).

| # | Slice | Design frames | PRD | Main files, as far as can be seen today |
| --- | --- | --- | --- | --- |
| 1 | **Typography and skeleton.** Serif reading faces; one centred column of 640 px (34em max below 1200 px); Chinese justified with keep-all titles; English left-aligned; margin notes from 1280 px, inline below; remove the three-column layout and the "On this page" column | Chapter opener ×3, layout and type tables | R05, R10, R12 | `panda/tokens.ts`, `panda/global-styles.ts`, `site/components/reading/reader-layout.tsx`, `on-this-page.tsx`, `markdown-content.tsx` |
| 2 | **Chrome, noise and bookmarks.** One header that is transparent at the top and glass once scrolled, hiding on scroll down; 2 px progress line; phone dock (Contents, Search, Text, Bookmark); section actions only on heading hover, focus or long-press; faint prose links; bookmark toast, bookmarks sheet and honest failure, kept separate from Continue | Opener, chapter end, bookmarks ×2 | R04, R07 | `site-header.tsx`, `reading-tools.tsx`, `reading-progress.tsx`, `section-actions.tsx`, `chapter-header-menu.tsx` |
| 3 | **Opener, end and status.** Part label, chapter number, title, lead and reading time (300 Chinese characters or 200 English words a minute, code excluded, computed at build time); next-chapter card whose sentence is the next chapter's first line; previous, share and report actions; 新修订 and 初版 labels read from content data | Opener, chapter end, contents | R01, R02, R08 | `chapter-reader.tsx`, `chapter-navigation.tsx`, `chapter-pagination.tsx`, `site/content/` (data only) |
| 4 | **Figures, code and tables.** Inset wells (radius 16 for figures, 12 for code); numbered captions and SVG figures as set out in the [figure format](../design/v4/figure-format.md); code and wide tables scroll inside their well, never the page; figure view that grows from its position and returns focus and a 1.5 s highlight to the passage | Style guide ×2, figure view ×2 | R06 | `code-block.tsx`, `comparison-table.tsx`, `chapter-media.tsx`, `enrolment-figure.tsx`, `callout.tsx` |
| 5 | **Sheets and settings.** One bottom-sheet component (500 ms, `cubic-bezier(0.32, 0.72, 0, 1)`, momentum close, focus trap, Escape); contents as a sheet on phones and a pinnable 300 px sidebar from 1200 px; text settings with a five-stop size slider, four page tones, appearance and three accents; per-role sizes behind a pushed level that reuses the existing role-size control and its storage | Contents ×2, settings ×2 | R05, R08, R12 | `ui/reading-size-control.tsx`, `ui/appearance-control.tsx`, `site/theme/*`, `book-navigation.tsx`, `sidebar-preference.ts` |
| 6 | **Home and part pages.** A typographic cover component (book colour, serif title, spine, 10° turn at rest); first-visit and returning home with one primary action; a three-book shelf with honest status; part opener pages and the whole-book map (content arrives through T-007) | Home ×3, part opener, map | R01, R09, R14 | `home-page.tsx`, `home-content.ts`, `companion-book.tsx`, `book-choice-anchor.tsx`, new part-page route |
| 7 | **Search, feedback, errors and failure states.** Edition-scoped search as a phone sheet and a desktop palette, with arrow-key navigation and landing below the header; the GitHub issue-draft sheet with prefilled book, chapter, section and selected text; 404; the moved-section fallback sentence; a failed figure shows its text description; the storage-denied banner; 320 px at 1.45× with no page scroll | Search ×2, report sheet, 404, moved link, failure ×3 | R03, R11, R12, R15 | `site/components/search/*`, `passage-tools.tsx`, `sharing.ts`, `not-found-content.tsx`, `global-not-found.tsx`, `chapter-media.tsx` |
| 8 | **English edition and wide panels.** Paired English home, contents, search and 404; the per-chapter language sheet; the adaptation-out-of-date note (PRD O10, decided); from 600 px, settings as a popover and bookmarks, report and language as a centred dialog; the footer at chapter ends and on home | English ×6, tablet ×2, desktop footer | R08, R10 | `language-switch.tsx`, `site/config/i18n.ts`, `home-page.tsx`, `document-layout.tsx` |

### Motion · added 30 November 2026

The [motion page](../design/v4/motion.md) covers the first 12 effects. Effect 13 adds a chapter-end Continue dock to V4 only, pending Figma acceptance. Follow the [PRD](../product/volume-one-public-edition.md#accessibility) for keyboard access and reduced motion. For effects 1–12, follow the motion page where it supersedes an earlier rule. That includes the header and dock in slice 2, the phone sheet in slice 5 and the cover in slice 6. In every slice, the screens at rest must still match their accepted Figma frames.

**Before slice 3 starts, the Tech Lead checks effects 2, 7 and 9** as the motion page says. If 2 or 9 fails, use a normal page load and tell the Designer.

### Status labels: data, not hand-typed text

If [T-016](T-016-content-foundations.md) is complete, use its status field, reading-time and chapter-number functions, image checks and out-of-date check. Do not build them again.

Slice 3 adds one field to `ChapterEntry` in `site/content/manifest.ts`: `revision: 'revised' | 'first-edition'`. The reader shows 新修订 for `revised` and 初版 for `first-edition`. English entries do not show these labels.

- Every existing entry starts as `first-edition`.
- A piece becomes `revised` only when the acceptance in the task that revised it records a Pass against the PRD content standard. That task (T-007 for the preface, T-011 for the flagship pieces and Part 8) sets the field in the same PR as the manuscript.
- The trimmed Part 8 chapter and the retitled closing stay `first-edition` until they are reviewed against the standard. A trim or a new title is not a revision.
- The Handoff of the task that sets an entry to `revised` names the Review that passed it.

For slice 8's adaptation note, each English adaptation records the SHA-256 of the Chinese source it was adapted from. When that differs from the current Chinese entry's hash, the build marks the adaptation as out of date.

### Reuse map: what to keep from the earlier reader

*Designer (Claude), 28 November 2026, from a review of the live site at 375 and 1440 px, the held V3 commit `87a3483`, the [V2 and V3 design notes](../design/reading-experience-v2.md) and the existing tests. The author asked for this map.*

The earlier reader was strong on behaviour, edge cases, accessibility and tests. It was weak on visual feel. V4 replaces the look, so keep the behaviour and re-skin it.

- Files on main are reused in place.
- Files marked **held** exist only in `87a3483` on `codex/m4-ui-release-20261127`. Take them one file at a time with `git show 87a3483:<path>`, and never merge that branch.
- An existing test changes only where V4 changes the behaviour. Name each changed assertion in the Handoff.

| Slice | Keep as it is | Adapt to V4 | Tests to keep passing |
| --- | --- | --- | --- |
| 1 · Typography and skeleton | The relative-unit type sizes; position-keeping when the column changes (`reading-viewport.ts`) | Move the body from sans to serif. Replace the three-column layout and the draggable sidebar width (`sidebar-preference.ts`) with one 640 px column | `reader.spec.mjs`, `reader-split-view.spec.mjs`, `header-cold-start.spec.mjs`, `reading-measurement.test.mjs` |
| 2 · Chrome, noise and bookmarks | The return rules (`continue-reading.tsx`, `book-return.ts`): a saved section opens directly; a changed chapter or missing section explains the change and opens the chapter start; denied storage falls back to the start. Escape returns focus to the trigger. The copy-link fallback, which shows a selectable link when the clipboard is blocked (`section-actions.tsx`, `sharing.ts`) | Move the section actions into heading hover and long-press, and remove the per-section “链接与纠错” disclosures. Rebuild the toolbar as the Dock | `continue.spec.mjs`, `legacy-heading-recovery.spec.mjs`, `reading-polish.spec.mjs`, `reading-toolbar-links.spec.mjs`, `sidebar-hidden.spec.mjs`, `reading-progress.test.mjs`, `sidebar.test.mjs` |
| 3 · Opener, end and status | Previous and next chapters at the leading and trailing edges, sized to their titles (`chapter-pagination.tsx`, `chapter-arrow.tsx`) | Use the one-line chapter descriptions in `site/config/i18n.ts` (for example `G01`) as the lead where the manuscript has none. Do not invent leads for the rest | `reader-info.spec.mjs`, `case-reading.spec.mjs` |
| 4 · Figures, code and tables | The code-block header with a language label and a copy button (`code-block.tsx`); `comparison-table.tsx`; the 0.18em gap where a link meets Chinese text | Redraw the home page's static four-step enrolment figure (`enrolment-figure.tsx` with `site/public/illustrations/home-systems-*.svg`: 提交 · 检查 · 保存 · 确认) to the V4 figure style, as a candidate for chapter 1’s first figure (plan F1). It does not belong on the home page | `passage-tools.test.mjs` |
| 5 · Sheets and settings | **Held:** per-role sizes, with a session-only fallback when storage is denied (`site/components/ui/reading-size-control.tsx`, `site/theme/reading-size.ts`, `tests/e2e/f01-reader.spec.mjs`). This is the V4 disclosure “分别调整标题、代码和注释” and the storage-denied banner | Replace the dropdown-and-rows form with the V4 controls: size steps, tone swatches, appearance and accent. Keep the storage logic | `passage-preferences.spec.mjs`, `theme.test.mjs`; **held** `f01-reader.spec.mjs` |
| 6 · Home and part pages | The two-book routing and separate progress per book (`site/config/books.ts`, `/books/everyday-life/`, legacy progress read as Volume I Chinese). The one-tap “选书 / Books” link (`books-link.tsx`, `book-choice-anchor.tsx`). The A5 PDF link (`volume-one-download.tsx`) | Fold “探索系统” (`home-content.ts`) into the part openers and the whole-book map. Replace the hero card and its four equal actions with the cover, one primary action and the shelf. Keep the short route “短读：我就想搜一门课” (`browser-short-reading.tsx`) as a secondary link in contents and at the end of the browser chapter, not on the home page. **Held:** take the hydration-stable landing header from `landing-reader-bridge.spec.mjs` | `case-reading.spec.mjs`; **held** `landing-reader-bridge.spec.mjs` |
| 7 · Search, feedback, errors and failure states | Search messages that state what was searched (`search/messages.ts`). The GitHub issue draft, which opens only when the reader follows the link. The not-found copy (`not-found-content.tsx`) | Restyle the search as the phone sheet and the desktop SearchPalette. Move the correction action from the sections to the chapter end and the passage menu | `search-sharing.test.mjs`, `public-smoke.test.mjs`; **held** `panel-followup.spec.mjs` (an empty English search declares what it searched) |
| 8 · English edition and wide panels | The edition rules: the URL sets the edition, and crossing editions is a deliberate action. Chinese-only pieces are counted, not given invented English titles, with a “Read the Chinese original” action (`language-switch.tsx`, `site/config/i18n.ts`). A Chinese bookmark opened from English names its original language (held `f01-reader.spec.mjs`) | Wide panels become the Popover and the 480 px dialog | `english-edition.spec.mjs`, `i18n.test.mjs`, `deployment.test.mjs`, `static-preview.test.mjs` |

**Not carried forward** (V4 replaced these deliberately): the three-column skeleton, sans-serif body text, 24 per-section disclosures in one chapter, the SaaS-style home hero, the settings form, two rows of phone buttons, six accents (now three) and the draggable sidebar width.

**Kept for later phases.** Leave this code in place and do not delete it in T-010:

- the case index (`case-index.tsx`) and the short reading route, for curated routes after the revised edition has readers ([PDR-009](../decisions/pdr-009-reader-feature-triage.md));
- “听本章” chapter listening (`chapter-media.tsx`), until a reviewed recording exists;
- the illustrated covers (`book/assets/covers/cover-c-route-en-zh.png`, `site/public/illustrations/route-c-*.webp`, `life-a-*.webp`). Volume I’s cover still carries the old title and needs re-lettering. Its “browser → branch → database” strip is a candidate motif for figures and part openers. Before reuse, record the artwork’s source and usage rights.

### Decisions already made, so do not reopen them

- No drop cap. The only chapter-change animations in Phase 1 are effects 2 and 9 on the [motion page](../design/v4/motion.md), and only if the Tech Lead's check passes. No ⌘K palette features beyond the look and arrow keys. No email feedback. No quote cards, RSS or author page.
- Accent choices are Blue, Iris and Graphite; page tones are White, Paper, Mist and Quiet grey, each light and dark. The old six accents are removed, and a stored old value falls back to Blue.
- **Fonts.** Spectral is self-hosted as a Latin subset (SIL Open Font License; add its notice). Chinese uses local faces only, "Songti SC", then "Noto Serif SC", then the system serif, with no CJK web font in Phase 1. A CJK web font would be a new decision.
- **No new runtime dependency.** The sheet, slider and palette are built in the codebase. Ask before adding any package.

### Must not change

- Manuscripts, manifest hashes and the search corpus. T-007 owns those.
- URLs, slugs, anchors and the base path. Existing links and saved positions must keep working.
- Existing storage keys (`vctw.reading-sizes.v1`, the theme and accent keys). Migrate values; do not reset them.
- `.github/workflows/`, branch protection and the repository slug.
- English editions stay as they are apart from interface strings. Interface copy follows the URL edition.

### Acceptance, per slice

These gates apply to each full slice before integration. The [local trial](#approvals) does not satisfy or waive them.

- `npm run check`, `npm run build:pages` and `npm run verify:export` pass. Paste the last lines of each.
- The existing E2E suites still pass, updated only where the design changed the behaviour. Name each changed assertion and the reason.
- New E2E coverage for the slice's states, including at least one keyboard-only path and one with reduced motion.
- Screenshots of each frame the slice covers, at 320, 390, 1024 and 1440 px, light and dark, plus Paper and one non-Blue accent, placed next to the design frame in the Handoff.
- Contrast measured from the shipped tokens for each tone, light and dark: body 7:1 or higher, secondary text and accent 4.5:1 or higher.
- No horizontal page scroll at 320 px with the largest text size.
- Browser support as decided in [PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md): the E2E suites run in Chromium, as today. Check the slice by hand in Safari, and in Safari on iOS 17 or later (a simulator is acceptable; the author checks real devices). Adding a WebKit Playwright project downloads a browser in CI, so propose it in the Handoff rather than adding it. In Firefox, confirm the slice is readable and usable; the typographic enhancements may be missing there.

### Extra layers

- **Designer check** on every slice: compare against the slice's Figma snapshot, and against the design file for what Figma does not show, at the four widths, then Pass, Pass with follow-ups, or Fix and recheck.
- **Audience panel** after slices 3 and 6, with personas P1, P2 and P4.
- **PM stage check** after slice 8: walk the PRD journeys on the deployed preview. Device checks on a real iPhone and iPad before the final Pass: Songti SC on iOS, serif strokes in dark mode, the feel of the sheet, and text-spacing-trim and hanging-punctuation.
- **Freeze.** After the final Pass, typography, colour and layout changes need a decision record approved by the author.

## Product and design notes

### Two-chapter release

The [limited excerpt](../product/volume-one-public-edition.md#two-chapter-trial) has a separate release path. Full-reader acceptance remains open.

1. Use the [reviewed excerpt](../product/volume-one-public-edition.md#two-chapter-trial) at `98d4e84` as the polish baseline. Do not release the earlier draft. Record the actual sharing date with the full reviewed head in the release record only. Leave the version label on the pages and do not rebuild them to add a date.
2. Keep the trial in draft #78 and the seven P1 documents in draft #79. After Claude checks the bilingual 390 px `Trial/Polish` frames in Figma, regenerate both languages from `scripts/generate.py`. Review that source and `scripts/verify-export.ts` separately from the [18 deployed files](../product/volume-one-public-edition.md#two-chapter-trial). Exclude private paths and local inputs from the public branch. The earlier 19-path diff predates the generator. List the new diff and explain any changes to the export count. Verify 320 px, all six themes, keyboard navigation and VoiceOver on the theme button. Obtain first review and Claude’s recheck before asking to push. Exclude other chapters and manuscript sources.
3. Before sharing, the author opens Chinese chapter 1 on a phone, enlarges and closes figure 1-1, switches to dark mode, visits chapter 2 and returns. Record this separately from full Safari acceptance.
4. After green PR checks, inspect the exact diff and give the author the full head, all paths, CI results and Pages publication effect. Wait for explicit merge and automatic deployment consent. After release verify all four public pages and the deployed SHA in `release.json` before handing over links. Associate feedback with the version actually read.

## Approvals

| Date (Perth) | Author decision | Scope | Told to |
| --- | --- | --- | --- |
| 3 December 2026 | Begin local V4 implementation | Reconcile with the accepted design before full integration. | Tech Lead |
| 4 December 2026 | Prepare chapters 1 and 2 only, fix the review findings and update the documentation | Local bilingual Pages candidate and checks only. No push, PR, release or deployment. | Tech Lead |
| 5 December 2026 | Finish the reader-facing Beta 1 excerpt before broader reader work | Identify the excerpt and author, mark the end of chapter 2 and invite feedback through the person who shared the book. Keep the four pages and eighteen trial files. Local only. | Tech Lead |
| 6 December 2026 | Use the GitHub Pages project path `/beta/` for the two-chapter trial. | A trial-only PR may open after R1 corrections, Tech Lead review and Claude recheck. No merge, publication or deployment approval. | Tech Lead |
| 6 December 2026 · later clarification | Keep R1 and P1 in separate PRs. Ask before pushing either branch. | For R1, obtain fresh push consent after Claude’s recheck and before opening the PR. The earlier choice of route grants no push permission. Merge and automatic publication still need separate approval. | Tech Lead |
| 6 December 2026 · after R1 recheck | Push the reviewed heads and open two separate draft PRs. | R1 `619d014` and P1 `2dbca18` only. No later revisions, merge or deployment authorised. | Tech Lead |
| 7 December 2026 | Proceed locally with the trial polish, including the generator in this round. | Recheck the new candidate. Push, merge and deployment each require separate author approval. | Tech Lead |

## Handoff

**6 December · draft PRs.** The three CI checks passed on each original draft head, R1 #78 at `619d014692166e0ca8c8af5d72befef646ae321a` and P1 #79 at `2dbca18df4f5861849d254f9109a9dc79bb82a92`. The documentation workflow skipped browser testing for #79. Neither PR has merged or been released. The [later source review](#review) covers a separate local revision. The earlier CI applies only to the original draft heads. Recheck changed content and run CI on any new head.

**4 December · limited trial.** Developer owns the local build on `codex/t010-pages-trial-20261204` from `f72d9a7`. Tech Lead checks the [trial scope](../product/volume-one-public-edition.md#two-chapter-trial), explicit themes under a dark system preference, history restoration and return to the original figure after reflow. Verify root and project-prefix exports independently. Keep authorisation to publish separate.

**5 December · Developer · Beta 1 handoff.** The four excerpt pages identify the chapter and credit the author in the page language. Chapter 2 marks the end of the excerpt and asks readers to point out an unclear passage to the person who shared the book. The site collects no feedback. Removed four unavailable or repeated return lines from the excerpt. Chapter 2 retains the working Previous chapter link in both languages, and the other article text and links remain intact.

The updated pages and stylesheet were checked in a separate copy of the frozen Pages export. The verifier accepted the four trial pages and eighteen exact files, alongside 62 existing pages and 6,911 existing local links and assets. Chrome at 320 px checked direct entry to both chapter 2 pages, labels and bylines, chapter and language links, and native chapter navigation with scripting disabled. The source manuscripts, SVGs, trial script and prior exports remain untouched. No new site build, root export run, Safari or physical-device pass, hosted CI, or publication for this increment. Independent review is pending.

## Panel

## Review

**6 December 2026 · 23:09 Perth · R1 sources · Claude · Pass.** At `98d4e848a3b9d0f6d3f3a9a3e92a76fe9e37319e`, the four HTML pages and four verifier digests changed from `619d014`. Both languages dropped the C4 aside and the duplicate chapter 2 reading list. The judgement question, version label and inline references remain. This was a Git review only. No new CI, browser or device check. The subsequent polish requires separate review. The 7 December approval brings the generator forward from Beta 2.


**6 December 2026 · 19:16 Perth · R1 · Claude (Final Reviewer) · Pass.** Reviewed `codex/r1-pages-preview-20261206` at `619d014692166e0ca8c8af5d72befef646ae321a` against `f72d9a7ff0497ef2899c73c36f49c14ff857b55a`. The 19 files were the 18 trial files and `scripts/verify-export.ts`, with no documents. Only the four HTML pages changed inside the previous trial package. Both chapter 1 openings stand alone and match the bilingual manuscript revisions at `878590e1362eec648f083ece946829f15959d9ab`. Both chapter 2 endings include the judgement question and the version label.

At 375 px in Chrome, the pages retained `noindex, nofollow` and had no horizontal scroll. The version label measured about 6:1 against white. Safari, physical devices and hosted CI were not checked in this review. The author's phone check remains outstanding. The reviewer accepted the version label alone. When shared, record the actual date and full head as described in the [release steps](#two-chapter-release).

The 19:16 review originally deferred the generator until before Beta 2. The 7 December decision above supersedes that timing. This pass gave no push, merge or release authority.

### Earlier review evidence

The entries below preserve what was known at each check. The 19:16 verdict supersedes their pending review and on-page date instructions.

**6 December · R1 corrections · Tech Lead · First reviewed.** Local candidate `619d014692166e0ca8c8af5d72befef646ae321a` against `f72d9a7ff0497ef2899c73c36f49c14ff857b55a`. All four HTTP responses returned 200 and matched the candidate bytes. Against the previous excerpt, the complete chapter 1 HTML change in each language was the revised paragraph. Chapter 2 changed only the feedback question and Preview 1 label in each language. All fourteen assets were unchanged. Four expected hashes changed in the verifier.

Local Pages verification confirmed four pages and eighteen exact files. Chrome at 320 px covered both languages. No physical device, Safari or hosted CI check. The generator accepts the sharing date, which remains pending until the actual sharing day. Recheck the exact dated output if regenerated. Awaiting Final Reviewer recheck.

**6 December · R1 · Claude · Pass with follow-ups on `bc5c1ccbb435cdfe3f894eed8721e5cf47d0fa71`.** The checked Pages copy contained four pages and eighteen trial files. Chrome at 375 px under a dark system preference showed no horizontal spill across six themes. Lead and caption contrast was 5.88–8.31:1, body contrast 13.4–15.3:1. This was a spot check of an existing export. No rebuild, physical device, Safari, rotation or history retest. This verdict covers the previous excerpt only. The [three corrections](#two-chapter-release) need their own recheck.

**5 December · Tech Lead · Local excerpt increment ready for independent review.** Checked the seven-file change from 70be3cf to 6421ecf. All four served pages matched the candidate. Comparing each article after removing the new scope line and the prior trailing return paragraph preserved the original article bytes and all distinct link destinations. The two second chapters each lost one duplicate link and kept the live previous link. Checked the eighteen asset digests and reviewed the narrow Chrome evidence. No new manuscript revision, full-reader acceptance, fresh build, physical device review or publication is implied. The author has already read the book and requested deeper technical explanations. Assess that editorial work separately from the excerpt controls.

**4 December · Tech Lead · Ready for acceptance, local excerpt only.** Reviewed Developer commit `18ca9132a804fe63d891279a7eab4b8392efa2f9` against the two-chapter scope. Root and Pages builds verified the existing 62 site pages and 6,911 links and assets, plus four trial pages. The verifier checks the exact 18 trial files, their hashes and internal targets. Separate copies with an extra file or a modified page were both rejected.

Chrome on macOS reproduced and verified the fixes. Under a dark OS preference, White now renders white. Paper lead text improved from 1.93:1 to 6.55:1. Back and Forward kept the control and rendered theme consistent. At 320 × 600 resized to 600 × 320, Escape and the close button returned focus to a visible figure trigger. The original scroll offset remained intact without a resize. Measure after the native close event, since focus can return earlier. All twelve localised figures opened, enlarged and returned to their triggers.

No change to prose or SVG bytes. One whitespace-only line from the English chapter 2 SVG remains in both the original and its inline copy. Safari, physical devices, the full browser suite, hosted CI and live deployment were not checked for this candidate. Independent review remains queued.

## Integration
