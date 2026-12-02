# V4 reader design · status

Updated 30 November 2026. The author accepted the V4 design on 28 November ([PDR-010](../decisions/pdr-010-v4-acceptance-and-edition.md)). On 30 November the author kept its look and added 12 motion effects ([PDR-012](../decisions/pdr-012-v4-motion.md), [motion page](v4/motion.md)). This page collects where the V4 design stands, so that no session has to rely on chat history. Decisions are in [PDR-009](../decisions/pdr-009-reader-feature-triage.md); the order of work is in the [roadmap](../roadmap.md#order-of-work--rules-for-every-role-and-ai).

## Direction

Direction **A + B**:

- **Reading area (A):** book-like. The part name and chapter number are centred above a serif title, followed by a lead paragraph and the reading time. Margin notes appear from 1280 px.
- **Interface (B):** restrained. A nearly invisible top bar, a thin progress line, and a next-chapter card separated by a hairline.
- **No drop cap.** C's illustrations appear only on the part opener pages, in Phase 2 or later.

The author wants a modern, high-quality, Apple-like feel.

## Design of record

**Figma is always the first source for frontend design** ([PDR-011](../decisions/pdr-011-figma-first.md), [drawing plan](v4/figma-plan.md)). V4 has not been drawn there yet, so T-010 cannot start. The Visual Designer draws from the repository file below and the [motion page](v4/motion.md) ([PDR-013](../decisions/pdr-013-design-split.md)). The repository file is the backup once the author accepts the drawing. The proposed fixes and extra English frames are in [fixes.md](v4/fixes.md) and need the author's approval.

**[`docs/design/v4/reader-v4-design.html`](v4/reader-v4-design.html)** is the complete Phase 1 design. Open it in a browser. It has 39 frames with English reviewer captions:

- home, first visit and returning, on phone and desktop;
- the chapter opener in Chinese and English, and on desktop with a margin note;
- the style guide for code, tables and figures, with the figure view and the return to the passage;
- the part opener and the whole-book map;
- contents as a phone sheet and as a pinned desktop sidebar;
- text settings and per-role sizes;
- search, with a no-results state;
- the chapter end and the report-a-problem sheet;
- bookmarks;
- three tone, dark and accent combinations;
- the 404 page and the moved-section fallback;
- the English edition: home, contents, the adaptation note, the language sheet, search and 404;
- tablet and desktop panels: the settings popover, iPad split view, and the chapter end with the footer;
- failure states: a figure that did not load, storage denied, and 320 px at the largest text size.

The [figure format](v4/figure-format.md) adds the rules for numbering figures, tables and code and for drawing SVG figures. It does not change the accepted design, so the published copy needs no update. The design page's own 图 2-1 is drawn for a 390 px screen; start new figures from the sample in the figure format.

The design page also holds the V3.1 → V4 change table, the layout, type and motion rules, and the acceptance table for [T-010](../tasks/T-010-v4-reader.md). The same page is published as an author-private artifact (https://claude.ai/artifact/Mi5obCcxQMJBLMHL9Tw2Fp, version 7); edit both together.

The V4 drawing depends on T-014. [T-014](../tasks/T-014-figma-bridge.md) builds a start-once plugin. With it, the Visual Designer can draw this design in the author's new V4 file. The Tech Lead and Designer then check the exports and reports, without Figma's official connection for writing. There are two separate routes:

- **Official Figma connection.** On 29 November, the account was on the Starter plan with a View seat. A read-only check worked. Writing was not tried, and this route is not used to make changes.
- **The T-014 plugin, run by the author in the desktop app.** Its step 1 trial drew and updated a small test card in the V3.1 file. The full plugin was still being built on 29 November and has not been accepted.

V4 will be drawn directly in a new Figma file. The file that holds V3.1 is now named `Editorial Reader Archive · V1–V3.1`. Its `Bridge trial` page from step 1 was already gone when the file was tidied on 29 November, and nothing was deleted. The bridge and the execution group do not use this file. A check of the unfinished plugin on 29 November found that it could not yet draw some of V4's styles, or work in the V4 file. T-014 now requires both.

## Design-system follow-up

Done on 28 November 2026. The [Editorial Reader design system](https://claude.ai/artifact/YWreQbgH39fzcEYqkFvPXL) (author-private) now documents the seven V4 components, each with guidelines and a live preview: Dock, BookCover, StatusTag, Toast, Popover, SearchPalette and BookmarksSheet. Its tokens and README were brought in line with V4:

- `measure-reading` is 640px and `size-sidebar` is 300px.
- New `size-popover` (360px), `size-dialog` (480px) and `size-palette` (640px).
- Phase 1 loads no Chinese web font.
- Chinese body text falls back to start alignment below 14 characters a line.
- The breakpoints are rewritten around the Dock, the Popover and the dialog.

Contrast checks while adding the components found three problems, now fixed in both the design system and this design file:

- **Dark accent tint.** Accent text on `accent-soft` measured 4.47:1 in Quiet grey dark. The dark `accent-soft` is now 16% instead of 18%, and the lowest value across all 24 combinations is 4.53:1.
- **Status tag on the current-chapter row.** A Revised tag on that row would stack two tints, giving 3.6:1. It now fills with the page colour.
- **Dark Graphite.** The design file had no dark Graphite rule, so its "White · dark · Graphite" frame showed near-black accent text. The rule is now added.

The Dock's radius is now 24px (`radius-24`, previously 20px). The search palette's active result uses a neutral fill, and its match mark uses bold `label-primary` text on `accent-soft`.

All values are computed from the tokens. None were measured on a device.

## Other artefacts

All are private to the author.

| What | Where | State |
| --- | --- | --- |
| Design system "Editorial Reader" | [artifact](https://claude.ai/artifact/YWreQbgH39fzcEYqkFvPXL) | Version 10. The five held edits were published on 28 November: GitHub-only reporting, Chinese justified, margin notes from 1280 px, reading time, and phase labels. Typographic covers and no drop cap are also recorded |
| Direction prototype | [artifact](https://claude.ai/artifact/U5gvDekt9RpSSFbbSP2XBy) | Version 5. A + B is the default view, at widths 390, 1024 and 1440 |
| Research report | [artifact](https://claude.ai/artifact/KHgkrkqg7BWUJAtxtBiFnp) | Version 3, rewritten for A + B |
| Body-type comparison | [artifact](https://claude.ai/artifact/JDLXP2bjNkpRHwh5ZiNY3C) | The serif option A was chosen |

## Decided in the V4 design (28 November)

- **Phone chrome:** a glass header and a glass dock with Contents, Search, Text and Bookmark. Since 30 November, the header stays on scroll and shows the chapter title, and the dock becomes a progress pill ([motion page](v4/motion.md)).
- **Contents:** a bottom sheet on phones; from 1200 px, a 300 px sidebar that is closed by default and can be pinned.
- **Text settings:**
  - a five-stop size slider (0.9, 1, 1.15, 1.3, 1.45×);
  - four page tones, appearance, and three accents;
  - per-role sizes on a pushed level that reuses the existing control.
- **Status labels:** 新修订 for pieces revised to the depth standard, 初版 for the comparison edition.
- **Fonts:** Spectral self-hosted as a Latin subset. Chinese uses local faces only in Phase 1.
- **Chinese titles:** `word-break: keep-all`, so lines break at punctuation and never inside a word.
- **Measured contrast** on the design file's values: body text at least 13.4:1, secondary labels and accent at least 5.4:1.

## To verify on real devices

- Whether Songti SC is available on iOS.
- Whether serif strokes become too thin in dark mode.
- How the Vaul-style bottom sheet feels to the hand.
- How text-spacing-trim (Chrome and Edge 123+) and hanging-punctuation (Safari only) behave. Both are enhancements; Firefox supports neither.
