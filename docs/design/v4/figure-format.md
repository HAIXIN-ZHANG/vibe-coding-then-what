# Figure numbers and SVG format

*PM and Designer, 29 November 2026. This page fills in the details of the [V4 style guide](reader-v4-design.html#content) for figures, tables and code. It applies to every revised piece. Pieces marked 初版 stay as they are.*

**Checked again on 1 December 2026, after the author kept V4's look.** The colours, fonts, strokes, corners and 380 px limit still match V4, so the rules below did not change. V4's screens keep their own 图 2-1 as an example of the style. Site figures follow the rules below, and their arrangement can differ from that example. T-010 checks their style, not the example's arrangement. The same SVG must stay sharp and complete when it grows or is dragged in the figure view. T-010 slice 4 tests this.

## Numbers

1. **Use the chapter number the reader sees, not the part number.** It is the entry's `order` in `site/content/manifest.ts`, minus one, because the preface has no number. The preface and the closing carry no numbered items.
2. **Figures, tables and code each count from 1 in every chapter:** 图 5-1, 图 5-2, 表 5-1, 代码 5-1. English uses Figure 5-1, Table 5-1 and Code 5-1 for the same items.
3. **Every figure, table and code block has a number and a caption, below it.** In the manuscript, the caption is the next paragraph: `*图 5-1　Caption text.*`, with a full-width space after the number. The text refers to an item by its number.
4. **File names have no number,** so renumbering never moves a file: `site/public/figures/<chapter slug>/<name>.svg`.

| Piece | `order` | Chapter | Its items start at |
| --- | --- | --- | --- |
| F1 | 2 | 1 | 图 1-1 |
| F2 | 3 | 2 | 图 2-1, 表 2-1 |
| F4 | 6 | 5 | 图 5-1, 表 5-1 |
| F5 | 22 | 21 | 图 21-1 |
| Part 8, pieces 43–50 in the plans | 43–50 | 42–49 | 图 42-1 to 图 49-1 |
| F3, piece 47 in the plans | 47 | 46 | 图 46-1, 表 46-1 |

This replaces the placeholders 图 2-x, 图 4-x, 图 8-x, 表 2-x and 表 8-x in earlier plans and reviews. If the order of the chapters changes, the captions and references change with it.

## SVG files

Start from [figure-sample.svg](figure-sample.svg). It is 图 2-1 from the design, redrawn to fit the rules below.

1. **Colours.** Use only `none` and these values, always with the fallback, so that the file also works on its own and in print:

   | Use | Value | Reader token |
   | --- | --- | --- |
   | Box fill | `var(--fig-box, #ffffff)` | `bg-elevated` |
   | Lines and text | `var(--fig-ink, #222326)` | `ink-reading` |
   | The step under discussion | `var(--fig-accent, #1958cf)` | `accent` |

   Text uses `font-family="var(--fig-font, 'Songti SC', 'Noto Serif SC', serif)"`, where `--fig-font` is the reader's serif for that edition. Write all of these as SVG attributes.
2. **Nothing that can affect the rest of the page.** No `<style>`, `class`, `id`, `<defs>`, scripts, event attributes, links, `<image>`, `<foreignObject>` or outside files. Draw arrowheads as paths, not markers.
3. **Size.** The `viewBox` is 264 wide and as tall as needed, with no `width` or `height`. 264 px is the space inside the well on a 320 px screen. Labels are 12.5 to 13 units, so they are never smaller than 12.5 px there. If a drawing does not fit, stack it or split it. Do not shrink the text.
4. **Drawing.** Boxes have radius 9 and 1.3 strokes. The step under discussion has an accent outline 2 wide and a bold label. Colour never carries meaning alone, so use labels, line weight or dashes as well.
5. **Frame.** Do not draw the background or the well, because the reader adds them. Keep the top-right corner clear for the expand button: nothing where x is over 230 and y is under 30.
6. **Text description.** It lives in one place, the manuscript's image text (`![…](…)`). It gives the same information as the drawing without giving away an exercise. Leave `<title>` and `<desc>` out of the file.

## In the reader (T-010, slice 4)

- The figure must inherit the four `--fig-*` values. An `<img>` cannot do that. The expected method is to insert the SVG at build time; the Tech Lead may choose another that meets these rules.
- The build fails with the file name if a figure breaks rule 1, 2 or 3 above, or if its manuscript image text is empty.
- The container has `role="img"` and takes its `aria-label` from the manuscript's image text. The SVG has `aria-hidden="true"`. The expand button sits outside that container, so that assistive technology can still reach it.
- The well is as wide as the text column. The drawing fills it up to 380 px and is centred beyond that, so labels are never larger than the 19 px desktop body text. The figure view can enlarge it further.
- The chapter number comes from one shared function. A test checks that the captions in each revised piece use that number, and that each kind counts from 1 without gaps.
- The failed-figure state still applies to any image that loads separately.
- Print uses the fallback colours.

## What was checked

`figure-sample.svg` on 29 November 2026, on macOS, in headless Chrome and in the system WebKit view:

- **Themes:** all 24 combinations (four tones, light and dark, three accents), inserted together on one page. Each copy took its own colours.
- **Contrast,** calculated from the design system's values: at least 10.87:1 for lines and text, and 4.90:1 for the accent, against both the box and the well.
- **Widths,** in both browsers' renders and inspected in WebKit: a 288 px well (264 px drawing) and a 640 px well (380 px drawing). The file was also inspected on its own in WebKit, using the fallback colours. No clipping or overlap.

**Not checked:** Firefox, a real iPhone or iPad, screen readers, print, and the reader itself, which does not support this yet.
