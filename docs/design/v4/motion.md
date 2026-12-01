# V4 motion

*Designer, 30 November 2026. The author tried 12 effects on the original V4 screens and kept all of them ([PDR-012](../../decisions/pdr-012-v4-motion.md)). **V4's look, colours and layout do not change.** This page replaces the motion table in [`reader-v4-design.html`](reader-v4-design.html) for these effects. Everything else in that table still applies.*

The author tried the effects in a local draft. The values below come from that draft and are starting points. Check them in real browsers and on real phones before the final acceptance. The draft is a reference for how the effects feel. It is not production code. It stays on the author's computer and is not published.

**To open the reference:** in the author's main checkout, open `.local/design-drafts/v4-motion/motion.html` in Chrome. From a worktree, it is at `../../design-drafts/v4-motion/motion.html`. Each effect has its own switch. Do not edit, copy or publish the file. This version's SHA-256 starts with `5223746525ffe71e`. If it differs, or the file is missing, ask the Designer. The draft uses V4's screens, but the [design file](reader-v4-design.html) is the reference for how they look. Do not copy these demo-only parts: the grey tone's temporary values, the arrows added to the enlarged figure, the extra chapter text, and controls that do nothing. The missing arrows are a known V4 problem. Their proposed fix is A3 in [fixes.md](fixes.md). If this page and the draft disagree, follow this page and report the difference.

## Rules for every effect

- **Motion answers the reader.** It starts from a tap, drag, pointer movement or scroll. Nothing plays by itself or loops.
- **The text stays still while it is being read.** Body text moves only when the reader scrolls, opens or leaves a chapter, or opens the sidebar. The one exception is the chapter title, which shrinks and fades as it scrolls away.
- **Motion never blocks a control.** Anything the reader can drag follows the finger one to one. The dock, the sheet and the figure can be reversed while they move. They continue from where they are and at their current speed.
- **At rest, every screen looks exactly like V4.**
- **Search opens at once**, from a tap or ⌘K.
- **Reduced motion:** nothing moves, turns, stretches or bounces. Change at once or use a fade of up to 200 ms. Every action and result stays the same. The 1.5 s passage highlight stays as a still tint.
- **If an effect cannot run, show the final state.** Reading, links and browser Back must still work.

A spring is written as *response / damping ratio*. Response is in seconds, and 1 means no bounce. A spring has no fixed length.

## The 12 effects

| # | Effect | Starts when | Motion | Slice |
| --- | --- | --- | --- | --- |
| 1 | **Cover follows the pointer** | The pointer or finger moves over the home cover | Up to 23° either side of V4's resting angle (10° on phones, 12° on desktop) and 13° up or down, with a 3.5% scale, moving light and visible page edges. Turn 0.38 / 0.8; scale 0.40 / 1. It returns to the resting angle | 6 |
| 2 | **Cover opens into the book** | The reader chooses Start reading or the cover. It runs backwards when they go home | 1,200 ms to open, 760 ms to go back. The cover turns on its spine to 168° during the first 72%. From 34%, the page beneath grows until it becomes the real page | 6 |
| 3 | **Title moves into the header** | The reader scrolls | Follows the scroll. The header's glass appears over the first 56 px. The chapter title shrinks to 66% and fades. The header changes from the book title to the chapter title over 56 px | 2 |
| 4 | **Dock becomes a progress pill** | The reader scrolls down, away from the top and the end. It opens again when they scroll up or tap it | Becomes a 112 × 44 px pill with a ring and a percentage, 0.42 / 0.82. The tap only opens the dock | 2 |
| 5 | **Figure grows from its place** | The reader chooses Enlarge | Opens 0.42 / 0.86 and closes 0.36 / 1. It follows a drag. It closes if the drag, projected 0.14 s ahead, passes 130 px down. Otherwise it returns. Upward drags resist. Closing highlights the passage for 1.5 s, as before | 4 |
| 6 | **Dock becomes the sheet** | The reader chooses Contents, Text or Bookmarks on a phone | The dock's own shape grows into the sheet, 0.44 / 0.82, and returns to the dock, 0.36 / 1. It follows a drag and can be caught while closing. It closes if the drag, projected 0.16 s ahead, passes 36% of its height. Above the top, it moves by at most 60 px | 5 |
| 7 | **Colour spreads from the touch** | The reader changes page tone, appearance or accent | The new colours spread in a circle from the control, 620 ms, `cubic-bezier(.4, 0, .1, 1)`. Up to four can overlap. Any further change happens at once | 5 |
| 8 | **Bookmark drops like a ribbon** | The reader adds a bookmark | The icon fills and bounces once, 460 ms. A ribbon drops, 0.5 / 0.5, and starts to go back after 900 ms, 0.4 / 1. The toast enters 0.4 / 0.78 and stays for 2 s. Removing a bookmark only moves the icon, 200 ms. If saving fails, the icon and ribbon do not move, and the toast says so | 2 |
| 9 | **Next-chapter card becomes the chapter** | The reader chooses the next-chapter card or its button | 620 ms ease-in-out. The card grows to fill the screen, and its title moves to the new opener. The other content fades in during the second half | 3 |
| 10 | **Map opens in layers** | The reader opens the whole-book map | The seven layers start in a tilted stack, separate, pause and settle into V4's list, 1,500 ms, with 16 ms between layers. Choosing a layer moves the highlight to it, 0.38 / 0.78 | 6 |
| 11 | **Text makes room for contents** | The reader opens or closes the desktop sidebar | The sidebar slides in and the column moves 150 px, 0.46 / 0.9. The line length does not change. The margin note fades out, because it no longer fits. While the sidebar is open, show the note in the column | 5 |
| 12 | **Panel grows from its button** | The reader opens text settings from 600 px | Grows from the Aa button, from 40% with an 8 px blur, 0.34 / 0.78, and goes back into the button, 0.24 / 1 | 8 |

## What changes from V4's earlier rules

| Earlier rule | Now |
| --- | --- |
| The phone header and dock hide on scroll down and return on scroll up, 180 ms | The header stays, with the chapter title in it. The dock becomes a progress pill (3 and 4) |
| Every phone sheet slides from the bottom, 500 ms | Contents, Text and Bookmarks grow from the dock (6). Other sheets still slide |
| The cover only turns flat on hover | It follows the pointer or finger and can open (1 and 2). Keyboard focus still turns it flat |
| Opening or closing a figure takes 300 ms | It uses springs and can be dragged (5) |
| No chapter-change animation in Phase 1 | Effects 2 and 9 only, and only after the check below. Every other chapter change is a normal page load |

Pulling past the end of a chapter and swiping between chapters are still frozen.

## Check before building

**The Tech Lead checks effects 2, 7 and 9** against the static site and reports the result before their slices start. No new packages may be used, and the code must not weaken links, browser Back, saved positions, focus or loading speed.

- **2 and 9** move between separate pages. If the real site cannot do this reliably, report it and use a normal page load. The Designer and the author then decide what to do.
- **7:** the first draft used the browser's View Transitions feature. On 30 November, a second colour change during the first one was followed by a page crash in Chrome on this Mac. The cause was not investigated. The replacement used a still copy of the screen with an opening circle. It handled 14 quick changes in the same test. Copying a full chapter may be too slow, so test the longest one. Whatever method is used, repeat the quick-change test.

## Checks for each effect

1. At rest, the screen matches its accepted Figma frame.
2. Use it quickly and repeatedly, and interrupt it. Nothing is left on the screen, and the final state is correct.
3. Use it with touch, a pointer and the keyboard. Focus moves to what opened and returns to what opened it. Escape closes it.
4. Turn on reduced motion and check that every action still works.
5. Scroll the longest chapter and look for dropped frames. Record the device and browser.
6. Check current Safari and Chrome on a real phone. The draft was tested only in Chrome on one Mac, including a phone-sized window.

## In Figma

The V4 file has one motion board for each effect. Each board shows the start, middle and end frames, with the trigger, timing and reduced-motion result beside them. Figma shows these states and how they look. This page gives the exact behaviour. If they disagree, report the difference before building ([PDR-011](../../decisions/pdr-011-figma-first.md)).
