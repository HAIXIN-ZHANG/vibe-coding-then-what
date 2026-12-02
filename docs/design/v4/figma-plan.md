# Drawing V4 in Figma

**Current route, 3 December 2026.** The [current design milestone](../../roadmap.md#phase-1-milestones) supersedes the file, plugin and staged drawing instructions below. Use the original material for design references and historical checks. Independent review and the author’s visual acceptance are pending.


*Designer, 29 November 2026; updated 30 November for the [motion page](motion.md) and the author's changes to live testing and drawing ([PDR-013](../../decisions/pdr-013-design-split.md)). **The Visual Designer draws.** This is the order for drawing the accepted V4 design in Figma ([PDR-011](../../decisions/pdr-011-figma-first.md)). Draw the 39 screens from [`reader-v4-design.html`](reader-v4-design.html), and the 12 motion boards from the [motion page](motion.md) and its reference. Drawing starts as [T-014](../../tasks/T-014-figma-bridge.md)'s live check. This happens after the Tech Lead's first review, once the author has created and confirmed the V4 file. Draw the five sample frames first, one frame and then four ([early checks](#early-checks)). Draw the rest after T-014 passes its final acceptance and the author has seen those five frames. The official Figma connection may be used to read files, but all drawing uses the T-014 bridge.*

**Author decision and evidence.** The author retired the custom Bridge and approved drawing the complete native V4 set through the official Figma MCP in the existing Design History file. The earlier file and plugin instructions and the sample and framework stops below are historical. See the [T-014 task record](../../tasks/T-014-figma-bridge.md#review) for the author-approved route, first review and remaining acceptance.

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

This is preparation, not drawing. It does not count as tested in Figma. Drawing starts with one sample frame, and the [early checks](#early-checks) set each stop.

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

Two sample frames come from batches 4 and 5. Keep them in those batches' areas and draw each one only once. They still count in those batches.

## Early checks

*Added on 1 December, when the author asked the groups to check each other's work early because tools can draw the same design very differently. Changed on 2 December, when the author asked for fewer stops: samples and section frameworks first, then one check.* The numbers are stages in [M1 and M2](../../roadmap.md#phase-1-milestones), which say what must pass before the next step.

1. **Before drawing (1.1).** Check the batch 0 list and the descriptions of the five sample frames. This is only a check of the files, not of how Figma draws them.
2. **Draw the five sample frames (2.1).** Start with *Chapter opener · ZH · 390*, using only the shared resources it needs, then draw the other four. The Tech Lead compares each frame with V4 before the next one is drawn. Fix any blocking difference first. There is no wait for the direction group between frames.

   | Sample frame | What it checks |
   | --- | --- |
   | Chapter opener · EN · 390 | Spectral, English line breaks and the published text (A2) |
   | Chapter · ZH · 1440 | Desktop width, column, margin note and header icons (A9) |
   | Home · first visit · EN · 390 | The cover, shadow, button and title lines (A1) |
   | Chapter opener · ZH · 390 · Paper dark Iris | A second theme, with the same components |

3. **Rough out every section (2.2).** For batches 1 to 7, set up each frame's size, areas, main components, text levels and area labels. Details can stay rough, but V4's look must not change. The Tech Lead checks as the work goes on and records the differences.
4. **One check for both (Stop).** The Tech Lead sends one mailbox request covering the samples and frameworks. The direction group checks them together, then T-014's final acceptance follows. The author then looks at both.
5. **Fill in the details and motion boards (2.3), section by section.** Start the motion boards with effect 6, *Dock becomes the sheet*, as the pattern for the rest. The Tech Lead checks each section. The direction group checks at the end of the segment.
6. **The whole design (2.4, Stop):** the author accepts it in Figma.

Stop early only under the [working rhythm](../../../AGENTS.md#working-rhythm), for example for a blocking difference still there after two fixes, or a change to V4's look, screens or copy. Use what was learned in later descriptions, and record it in the private drawing notes.

### Evidence for every check

- **Side-by-side pictures.** For each frame, put V4 on the left and the Figma export on the right. Use the same width, scale and state, and keep the originals. Render V4 from the fixed design file in Chrome, with the same fonts if available. Name any substitute font. If an approved fix or new English frame has no exact V4 picture, use the closest one and [fixes.md](fixes.md), and mark the expected difference. If a frame is too tall to read, also show close-ups. For motion, also show the matching moments from the motion reference.
- **One overview picture** of all the frames in that check, so that differences between frames are easy to see.
- **One list of differences.** Give each one a number, its frame and position, the V4 and Figma results, the likely cause, and whether it is expected. Mark it **blocking** or **minor**. Wrong text, type, colour, layout, component or state is blocking, and so is any change to V4's look. Small rendering differences that cannot be controlled are minor, but must still be listed.
- **The Figma report:** layer structure, editable text and vectors, variable links, shared-resource versions, fonts and anything unsupported.

Matching numbers do not replace looking at the pictures. Matching pictures do not replace checking the layers and variables. Keep all this evidence in `.local/figma-bridge/`.

### Both groups check each other

- **The Visual Designer also checks the references.** They report anything missing, unclear or contradictory, and any finding they think is wrong, with the V4 evidence. They do not guess or redesign it.
- **The Designer answers from V4 and the approved fixes,** not personal taste, and corrects any mistake in the references or findings. They do not edit the Visual Designer's frames. New choices about style go to the author, with side-by-side pictures and a recommendation.
- **The Tech Lead keeps both sides to the same version and evidence,** and does not choose the style.
- **If the same blocking difference returns after two fixes, drawing stops.** First find out whether the reference, the plugin, Figma or the drawing is the cause. The options include fixing the plugin or making the reference clearer. The Designer may also draw a sample frame for the Visual Designer to complete, if the author agrees. The [PDR-013](../../decisions/pdr-013-design-split.md) review rules apply to that frame.

## Checks

These checks apply to every early check and batch.

1. **The Visual Designer:** export it, compare it with the references, and fix what can be fixed. List every remaining difference, and any missing font, image, vector or variable link. This is a self-check, not a review.
2. **The Tech Lead:** look at every side-by-side picture, and check every frame and report against the references for text, size, spacing, colour, type and state. Return problems to the Visual Designer.
3. **The Designer:** after the Tech Lead's check, look at every side-by-side picture, and check the exports, reports and listed differences for style and completeness. Check every frame and all 12 motion boards before the final acceptance.
4. **The whole design, by the author:** accept it in Figma. Nobody else's check replaces this.

Then make one read-only snapshot of the accepted version. It becomes the starting point for T-010. Record its date and hash in T-014. This plan does not change the design; any change needed while drawing goes to the author first.
