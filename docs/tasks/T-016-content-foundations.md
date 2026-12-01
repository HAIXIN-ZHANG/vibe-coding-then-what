# T-016 · Content foundations for the revised chapters

## Brief

*PM, 1 December 2026. Base: main after T-006. **Proposed. Start only after the author approves it in the execution chat.** Before it starts, the PM checks this brief against main again, and the Tech Lead adds the approach.*

- **Goal.** The site's content code has the data and checks the V4 reader and revised chapters need. Readers see no change, and no existing check becomes weaker.
- **Why.** On 29 November, the Tech Lead confirmed two problems on main `86ac73d`, recorded in T-014's Review:
  - if the Chinese source of a full English adaptation changes, `site/content/load-english.ts` stops the build;
  - `site/content/markdown.ts` rejects images, and the F4 revision has two.
- **Executor.** Developer. **First review.** Tech Lead. **Acceptance.** PM. This is a [checkpoint](../collaboration.md#checkpoints), because it changes content safety checks.
- **Inputs.** [T-010's status and out-of-date rules](T-010-v4-reader.md#status-labels-data-not-hand-typed-text), the [PRD](../product/volume-one-public-edition.md), and PR #68's figure format. Part 2 waits until #68 is merged; the other parts do not.

### Parts

1. **Find out-of-date English adaptations.**
   - Write one function that returns `current` or `out-of-date`. It compares the adaptation's recorded Chinese hash with the current Chinese entry's hash.
   - **Keep the build error for an out-of-date adaptation.** Never replace `chineseSha256` with the new hash just to get past it. Only T-010 slice 8 can replace this error, when its reader notice is ready. A revised chapter with a full English adaptation goes live only once the notice does.
   - Improve the error: name the chapter, say which of the two checks failed, and say why the build stopped.
   - A wrong slug, a changed English file or a missing file always stays an error.
2. **Read and check images, but do not show them yet.**
   - Accept `![description](/figures/<chapter slug>/<name>.svg)` only as a paragraph on its own. This path stands for a file in `site/public/figures/`.
   - Check that the description is not empty, the slug matches the chapter and the file exists in that folder, including after links are resolved. Check the SVG against rules 1–3 of the figure format with a proper parser already installed in the project, not text matching. If no installed package can do this, stop and report it.
   - Keep rejecting HTML, reference images, inline images, titles, outside URLs, `data:` URLs, encoded paths, `..` and every file type except SVG.
   - The page renderer still stops the build for an image, because T-010 slice 4 adds the display. A chapter with images goes live only after that slice. Do not add a temporary display.
3. **Use one chapter-number function.** It returns the manifest order minus one. The preface and closing have no number. English entries use the number of their Chinese chapter. Do not show the number in this task.
4. **Calculate reading time with one function.** Use 300 Chinese characters or 200 English words a minute, leave out code blocks, round up to whole minutes, and never return less than one. Define how to count mixed text, inline code, links, tables and image descriptions in the function's tests. Do not show the result in this task.
5. **Add the status data.** Add `revision: 'revised' | 'first-edition'` to every entry, as T-010 describes, and check its value. Every entry starts as `first-edition`. Do not show it in this task.

When T-010 needs parts 3 to 5, it uses these functions and this field instead of building them again.

### Must not change

- Any published page, URL, anchor, search result, manuscript, adaptation, recorded hash or cover.
- The Chinese source check, the English file check, or the build's refusal of unsafe content.
- Dependencies, CI, or V4 components and styles.

### Acceptance

- **Adaptations:** a changed Chinese hash returns `out-of-date` and still stops the build. A matching hash loads as before. A wrong slug, a changed English file and a missing file each stop the build.
- **Images:** a valid image passes the parser and its checks, but the renderer stops the build with a clear message. Tests cover a missing description, a wrong chapter, a missing file, `..` and an encoded path, a link that leads outside the folder, HTML, reference and inline images, a title, outside and `data:` URLs, a file type other than SVG, and a file that breaks each of SVG rules 1–3.
- **Numbers:** F1 is 1, F4 is 5, F5 is 21, the Part 8 pieces start at 42, and the preface and closing have none. English entries match their Chinese chapters.
- **Reading time:** tests cover Chinese, English, mixed text, code, and text too short for one minute. Every existing entry gets a whole number of at least one.
- **Status:** every entry is `first-edition`. An unknown or missing value is refused.
- **Nothing readers see has changed:** for both base paths, compare the exported pages' text, links, anchors and search results before and after. They must be identical. List any other difference in the exported files, with its cause.
- `npm run check`, `npm run build:pages`, `npm run verify:export` and the existing browser tests for both base paths pass. Never remove, skip or weaken a test. Record anything that was not run.

## Handoff

## Review

## Integration
