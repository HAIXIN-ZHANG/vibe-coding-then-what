# Drawing V4 in Figma

*Designer, 29 November 2026. This is the order for drawing the accepted V4 design in Figma ([PDR-011](../../decisions/pdr-011-figma-first.md)). Until the switch, draw from [`reader-v4-design.html`](reader-v4-design.html). Drawing starts when [T-014](../../tasks/T-014-figma-bridge.md) passes its final acceptance. The official Figma connection may be used to read the file, but changes are made only with the T-014 bridge.*

## In the Figma file

- **Start from V3.1, in the same Figma file** (author, 29 November 2026). With the T-014 bridge, copy the page `00 · Reader / V3.1 / Review` (ID `469:1669`) to a new page, `00 · Reader / V3.2`. Then update the copy to the accepted V4 design. V3.2 is the Figma name for that design; it is not a different design.
- **Keep the original V3.1 page unchanged,** along with every other existing page, and the shared variables, styles and components. Take a read-only snapshot of V3.1 and what it uses before copying, and compare it after each batch.
- For each of the 39 frames, reuse and update the matching V3.1 frame in the copy where there is one. Otherwise, add it. Remove frames from the copy only if V4 does not need them; V3.1 still has them. Record which V3.1 frame each V3.2 frame came from. Use one labelled section for each batch.
- Use English names for pages, sections, frames and layers: `<batch>/<screen>/<edition>/<width>/<state>`, for example `1/Chapter opener/ZH/390/default`.
- Put the English reviewer caption below each frame, outside the reader interface.
- Use the real text from the design file. Keep text editable, icons and figures as vectors, and every colour, size and text value tied to the design system's variables where T-014 supports it. List any value that is not.
- Where a frame in the design file is shown scaled down, draw it at full size. For example, frames captioned "1440 at 50%" are drawn 1440 px wide.

## Batches

| Batch | Frames | Count |
| --- | --- | --- |
| **0 · Foundations** | Variables and text styles. Components: Dock, BookCover, StatusTag, Toast, Popover, SearchPalette and BookmarksSheet | No screens |
| **1 · Reading** | Chapter opener ZH, EN and desktop; code and table; explanatory figure; figure view and after closing; chapter end; report a problem | 9 |
| **2 · Finding your way and settings** | Contents sheet and sidebar; text settings and per-role sizes; search palette and no results; bookmark added and bookmarks sheet | 8 |
| **3 · Home and parts** | Home first visit, returning and desktop; part opener; whole-book map | 5 |
| **4 · Themes and problems** | Paper dark Iris, Mist light Blue and White dark Graphite; failed image, storage denied and 320 px at the largest size; Chinese not found and moved section | 8 |
| **5 · English and wide screens** | English home, contents, adaptation note, search and not found; the language switch on a Chinese chapter; tablet settings, iPad split view, and chapter end with footer | 9 |
| | **Total** | **39** |

After batch 1, show the author the result in Figma before drawing the rest. This catches problems early, but it is not the final acceptance.

## Checks

1. **Each batch, by the Designer:** export it, then compare every frame with the design file for text, size, spacing, colour, type and state. Record each difference and whether it is intended. Check the report for missing fonts, images, vectors and variable links.
2. **All 39 frames, by the Tech Lead:** check the exports and reports against the design file. This is independent because the Designer drew them.
3. **The whole design, by the author:** accept it in Figma. Nobody else's check replaces this.

Then make one read-only snapshot of the accepted version. It becomes the starting point for T-010. Record its date and hash in T-014. This plan does not change the design; any change needed while drawing goes to the author first.
