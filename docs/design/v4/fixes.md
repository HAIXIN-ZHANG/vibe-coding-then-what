# V4 fixes and English frames

*Designer, 1 December 2026. **Proposed. Use parts A and B only after the author approves them in the execution chat.** Part C needs no change. The Tech Lead then records that approval and its date in T-014's Handoff. V4's look does not change ([PDR-012](../../decisions/pdr-012-v4-motion.md)). Apply approved fixes directly in Figma. Do not edit the [design file](reader-v4-design.html), which keeps the original for comparison. An approved fix is an expected difference: list it by number in the batch report. Anything not listed here still goes to the Designer first.*

## A. Fixes

| # | What is wrong now | Fix |
| --- | --- | --- |
| **A1 · Home title** | At 390 px, the title breaks inside “能跑” and between “It” and “Runs” (checked in Chrome, 1 December) | If the title does not fit on one line, use three: “AI 写完了，／能跑，／然后呢？” and “AI Wrote It. ／ It Runs. ／ Then What?” Keep the size. Make this one text layer with line breaks. Desktop Chinese still fits on one line |
| **A2 · English chapter opener** | It uses a rewritten lead and body, not the text of the published adaptation | Use the first two paragraphs of `book/adaptations/en/02-browser-foundations.md` word for word. The first is the lead, beginning “You can see the course title.” and ending “The list of courses hasn’t budged.” The second is the first body paragraph. Let it run past the bottom of the frame; do not shorten it |
| **A3 · Enlarged figure** | It has no arrowheads, although its caption explains the arrows | Use the same arrowheads, size and direction as V4's inline 图 2-1, as editable vectors |
| **A4 · Grey placeholders** | The iPad split view and the “After closing” frame show a grey box, not the figure | Use V4's inline 图 2-1 in its own proportions, scaled to fit. If that makes the frame taller, keep its top and width, and list the change |
| **A5 · Two bookmark buttons on phones** | The header and dock each have one. The list opens only with a long press, which is hard to find | **The header button adds or removes a bookmark. The dock button opens the list**, with the label 书签 / Bookmarks. Remove the long press from captions and notes. Only the header icon fills in. From 600 px, there is still no dock. The header icon still adds or removes, and the list still opens from contents |
| **A6 · Chapter numbers in contents** | The Chinese list has no numbers, but figures use chapter numbers | Put the reader's chapter number before each title in the phone and desktop lists, in both languages. Use Spectral at the row's size, in the secondary text colour. Align all titles in a fixed number column. The preface and closing have no number, but keep the same title alignment. An English entry uses its Chinese chapter's number |
| **A7 · Desktop cover and shelf** | Padding makes the cover 504 px tall. The shelf is only 9 px below it (measured), although its caption says it is below 900 px | Keep the cover as it is. Leave 80 px between it and the shelf, so the shelf starts at 704 px, not 640 px. Correct the caption: the shelf starts at 704 px |
| **A8 · Chapter end** | The button is only 4 px above the divider below it (measured). The design system's end mark is missing | Leave 24 px between the button and the divider. Add the end mark 24 px after the last paragraph: a centred 32 × 2 px line in the separator colour, with 2 px corners. Do not add text. It is decorative, so hide it from screen readers |
| **A9 · Brand icon** | Some desktop headers show a plain blue square, without the book inside | Use one icon component, with the book, everywhere. Use the drawing in the first desktop home frame |

### Keep these as they are

Both differ from the design system's general guidance. Changing them would change V4's look, so record them as accepted differences:

- the accent colour on chapter, part and 404 numbers;
- the white page behind the home screen, not the pale blue one.

## B. Six English frames

V4's main English screens already have English frames, but several everyday ones do not. Add the six below. Each is an English partner for an existing Chinese frame, with the same layout, components and states. They are **batch 7**, drawn after batch 5. The total becomes **45 screens and 12 motion boards**, and the author's final acceptance covers all of them. Batch 6 can be drawn before batch 7.

| # | Frame | Chinese partner |
| --- | --- | --- |
| **B1** | Home · returning · 390 | Home · returning · ZH · 390 |
| **B2** | Home · first visit · 1440 | Home · first visit · ZH · 1440 |
| **B3** | Chapter · 1440, with the published English text and no margin note | Chapter · ZH · 1440 |
| **B4** | Contents · desktop sidebar pinned · 1440 | Contents sidebar · ZH |
| **B5** | Text settings · phone sheet · 390 | Text settings · ZH |
| **B6** | Bookmarks sheet · 390 | Bookmarks sheet · ZH |

For book text, use only the published adaptations. **B2** uses the English text from V4's phone home page: title, subtitle, language note, button and link. Put the language note where the Chinese quote sits. **B3** starts with A2's opener. **B4** uses V4's English contents entries, their Full or Overview labels, and the Chinese-only row. Number them under A6. Expand *How the Browser Builds a Page* to show its first two section headings from the adaptation. The current section is *Three ways a search can keep you waiting*. Body text behind B4, B5 and B6 comes from this chapter. Do not draw English versions of the chapter end, search results, part opener, map, figure or margin note yet. They need English content that does not exist or has not been approved.

### Interface text · draft for the author's approval

This text is new unless it matches existing V4 text. Use it exactly as written, and do not add any more.

| Where | Chinese | English |
| --- | --- | --- |
| Home and bookmarks | 上次读到 | Last read |
| Home | 只保存在这台设备上 | Saved only on this device |
| Home | 继续阅读 / 从头开始 | Continue reading / Start from the beginning |
| Home | 三本书 | Three books |
| Home | 中文 51 篇 · 2 篇英文 | 51 pieces in Chinese · 2 in English |
| Home | 在开发中 | In development |
| Home | VOL. I | VOL. I |
| Contents | 目录 / 固定 | Contents / Pin |
| Settings | 阅读设置 / 完成 | Text settings / Done |
| Settings | 字号 | Text size |
| Settings | 纸张：白 / 纸色 / 雾蓝 / 浅灰 | Page tone: White / Paper / Mist / Grey |
| Settings | 外观：浅色 / 深色 / 跟随系统 | Appearance: Light / Dark / System |
| Settings | 强调色 | Accent |
| Settings | 分别调整标题、代码和注释 | Adjust headings, code and notes separately |
| Settings | 只保存在这台设备上 / 恢复默认 | Saved only on this device / Reset sizes |
| Dock | 目录 / 搜索 / 字号 / 书签 | Contents / Search / Text / Bookmarks |
| Bookmarks | 书签 / 编辑 | Bookmarks / Edit |
| Bookmarks | 第 2 章 · 自动记录，和书签分开 | Chapter 2 · Saved automatically, separate from bookmarks |
| Bookmarks | 继续 | Continue |
| Bookmarks | 书签只保存在这台设备上。清除浏览器数据会一起清掉。 | Bookmarks are saved only on this device. Clearing your browser data will remove them. |

- **B1:** Continue shows *How the Browser Builds a Page*, then the section *Three ways a search can keep you waiting*.
- **B5:** use “A” for the small and large size marks on the slider.
- **B6:** show one bookmark, *Three ways a search can keep you waiting* · *Chapter 2 · How the Browser Builds a Page*. The last-read item is the second section heading in the adaptation.
- **Shelf titles:** *AI Wrote It. It Runs. Then What?*, *Where Does the Saved Time Go?* and *Leave It to the Agents. I'm Going Fishing.*

## C. Figures

The proposed figure format in PR #68 was checked against V4 on 1 December. Its colours, fonts, 1.3 px strokes, 9 px corners and 380 px limit match V4, so its style rules stay the same. In Figma, the screens use V4's own 图 2-1. The figures made later for the site use PR #68's narrower drawing area, so their arrangement can differ. T-010 checks their style, not the arrangement of V4's example.
