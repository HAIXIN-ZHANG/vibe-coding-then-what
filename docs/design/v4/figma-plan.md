# Drawing V4 in Figma

*Designer, 29 November 2026; updated 30 November for the [motion page](motion.md) and the author's changes to live testing and drawing ([PDR-013](../../decisions/pdr-013-design-split.md)). **The Visual Designer draws.** This is the order for drawing the accepted V4 design in Figma ([PDR-011](../../decisions/pdr-011-figma-first.md)). Draw the 39 screens from [`reader-v4-design.html`](reader-v4-design.html), and the 12 motion boards from the [motion page](motion.md) and its reference. Drawing starts as [T-014](../../tasks/T-014-figma-bridge.md)'s live check. This happens after the Tech Lead's first review, once the author has created and confirmed the V4 file. Draw a small part of batch 1 first. Draw the rest after T-014 passes its final acceptance. The official Figma connection may be used to read files, but all drawing uses the T-014 bridge.*

## What to match and what to complete

- **Match exactly:** V4's look, colours, type, layout, components, real text, four page tones and three accents.
- **Complete:** the Figma variables, styles, components, variants, layer structure and links between them. For each motion board, also complete the start, middle and end frames.
- **Known problems and extra English frames:** [fixes.md](fixes.md) proposes nine fixes and six English frames. Use each part only after the author approves it in the execution chat. Until then, draw the original. Approval may come after some frames are drawn. If so, change them under T-014's edit-protection rules.
- **Ask first:** any other new screen, English text, style change or fix. Put them in one list for the Designer. The Designer takes any decision to the author.

## In the Figma file

- **Draw V4 in its own file.** The author creates a new Figma design file named `Editorial Reader V4`. It is separate from the archive file that holds V3.1, which the bridge never uses. There are no separate test files. Use one page, `V4 reader`, with one labelled area for each batch.
- **Explain the numbers.** At the top of the page, add a short note in English and Chinese: numbers 0–7 are the drawing batches, not versions. Each area's label shows its number and name, such as `1 · Reading`. Label the motion boards `Effect 1` to `Effect 12`, to match the motion page.
- **Reuse nothing from V3.1.** Create V4's variables, styles and components in the V4 file from the current design system.
- **Once the author has changed something in this file, keep it.** The bridge may redraw a changed frame only under T-014's edit-protection rules. It never uses the in-place update operation here.
- Use English names for pages, sections, frames and layers: `<batch>/<screen>/<edition>/<width>/<state>`, for example `1/Chapter opener/ZH/390/default`.
- Put the English reviewer caption below each frame, outside the reader interface.
- Use the real text from the design file. Keep text editable, icons and figures as vectors, and every colour, size and text value tied to the design system's variables where T-014 supports it. List any value that is not. If Figma cannot show an effect exactly, such as the cover's 10° turn in perspective or old-style numerals, draw the closest still version. List the difference for the author, and take the exact behaviour from the design file.
- Where a frame in the design file is shown scaled down, draw it at full size. For example, frames captioned "1440 at 50%" are drawn 1440 px wide.

## Prepare before the plugin is ready

Once the author approves its session, the Visual Designer can do this work while the Developer finishes T-014. It does not open Figma, start the plugin or change its code. All files stay in `.local/figma-bridge/`.

1. Open every reference, and ask the Designer all questions together.
2. List V4's variables, text styles, effects, components and variants. Give each one a stable name and value, taken from the design file. Where the design file and the private design system disagree, keep V4's value and list the difference.
3. List the fonts, weights, icons and images each batch needs, and what is missing or has unclear usage rights. Do not download or install anything.
4. Write the descriptions for batch 0 and batch 1, then for the later batches. Use the format on the T-014 branch and note the commit. Check them with its validator, if it has one. If the format changes, update and check them again.
5. Give the Tech Lead a list of anything the format cannot describe. The Developer fixes what V4 needs as part of T-014.

This is preparation, not drawing. It does not count as tested in Figma. Drawing still starts with a small part of batch 1, and the author still sees batch 1 before the later batches are drawn.

## Batches

| Batch | Frames | Count |
| --- | --- | --- |
| **0 · Foundations** | Variables and text styles. Components: Dock, BookCover, StatusTag, Toast, Popover, SearchPalette and BookmarksSheet | No screens |
| **1 · Reading** | Chapter opener ZH, EN and desktop; code and table; explanatory figure; figure view and after closing; chapter end; report a problem | 9 |
| **2 · Finding your way and settings** | Contents sheet and sidebar; text settings and per-role sizes; search palette and no results; bookmark added and bookmarks sheet | 8 |
| **3 · Home and parts** | Home first visit, returning and desktop; part opener; whole-book map | 5 |
| **4 · Themes and problems** | Paper dark Iris, Mist light Blue and White dark Graphite; failed image, storage denied and 320 px at the largest size; Chinese not found and moved section | 8 |
| **5 · English and wide screens** | English home, contents, adaptation note, search and not found; the language switch on a Chinese chapter; tablet settings, iPad split view, and chapter end with footer | 9 |
| **6 · Motion** | One board for each of the 12 effects. Each board has start, middle and end frames, with the trigger, timing and reduced-motion result beside them ([motion page](motion.md)) | 12 boards |
| **7 · More English, if approved** | The six frames in [fixes.md](fixes.md#b-six-english-frames), drawn after batch 5 | 6 |
| | **Total** | **39 screens and 12 motion boards, or 45 screens if batch 7 is approved** |

After batch 1, show the author the result in Figma before drawing the rest. This catches problems early, but it is not the final acceptance.

## Checks

1. **Each batch, by the Visual Designer:** export it, compare it with the references, and fix what can be fixed. List every remaining difference, and any missing font, image, vector or variable link. This is a self-check, not a review.
2. **Each batch, by the Tech Lead:** check every frame and report against the references for text, size, spacing, colour, type and state. Return problems to the Visual Designer.
3. **Each batch, by the Designer:** after the Tech Lead's check, check the exports, reports and listed differences for style and completeness. Check every frame and all 12 motion boards before the final acceptance.
4. **The whole design, by the author:** accept it in Figma. Nobody else's check replaces this.

Then make one read-only snapshot of the accepted version. It becomes the starting point for T-010. Record its date and hash in T-014. This plan does not change the design; any change needed while drawing goes to the author first.
