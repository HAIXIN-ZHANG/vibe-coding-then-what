# PDR-011 · Figma is always the first design source for the frontend

Status: **Direction set by the author; details proposed.** On 29 November 2026 the author said that Figma must be finished first, and that it should be Codex's first reference. Later that day, they added that Figma is always the frontend's first source of truth, and that V4 can be drawn directly. The PM and Designer wrote the details below. They take effect when the author approves the merge. Decision-maker: author. Recorded against main `86ac73d`. This amends decision 1 of [PDR-010](pdr-010-v4-acceptance-and-edition.md). On 30 November, [PDR-013](pdr-013-design-split.md) changed who draws and checks V4. The decisions below use the new roles.

**V4 update, 3 December 2026.** Figma remains first for frontend design, and implementation still requires the accepted snapshot. The separate-file and Bridge instructions, original frame count and intermediate V4 stops below record the earlier drawing plan. See the [current route and acceptance entry](../design/v4/figma-plan.md#current-route) for the author’s later execution decision.

## Context

The author accepted V4 as a repository design file, and any Figma copy was only for viewing and editing. The author now wants the design finished in Figma with the plugin, and the execution group to build from it. The author first suggested V3.2 or an update of V3.1 in place, then chose to update V3.1 in place. After that, they asked for either that update or a direct V4 drawing. The Designer chose to draw V4 directly, because it does not touch existing Figma work. On 29 November the V4 design had not been drawn in Figma. The [T-014](../tasks/T-014-figma-bridge.md) trial could only update one line of text on a small card. [V4 status](../design/v4-status.md) recorded on 28 November that the author's Figma plan and seat cannot use the paid write path. This was checked again on 29 November: the account is still on the Starter plan with a View seat. A read-only check of the existing file worked, but writing through the official connection was not tried.

## Decisions

1. **Draw V4 directly.** The author creates a new Figma file for V4, and the Visual Designer draws the accepted design there with the T-014 bridge. The V3.1 file stays as it is. The official Figma connection is not used to make changes. On 29 November the author had the file that holds V3.1 renamed `Editorial Reader Archive · V1–V3.1`. Its `Bridge trial` test page was already gone, and nothing was deleted. The bridge and the execution group, including the Visual Designer, never use this file.
2. **Order.** T-014 comes first, then the V4 drawing in Figma, then [T-010](../tasks/T-010-v4-reader.md). T-014's live check is the first V4 drawing (author, 29 November; the Visual Designer draws it under PDR-013). T-010 does not start until the whole drawing is accepted. This does not decide the order of work that does not depend on the design.
3. **Figma is always the first source for the frontend's look.** Design changes go into Figma first, then into code. No frontend design work starts without an accepted Figma design for it, and T-010 waits for all of V4. The [repository design file](../design/v4/reader-v4-design.html) is the reference for drawing V4. The Developer does not build from it. V4 is ready to build from when all of these are done:
   - all 39 frames and the 12 motion boards in the [drawing plan](../design/v4/figma-plan.md) are drawn, and also its six extra English frames if the author approves them;
   - the Tech Lead has checked every export and report against the references;
   - the Designer has then compared them with the design file and the motion page;
   - the author has accepted the design in Figma.

   The acceptance is recorded in T-014, with its date and its snapshot.
4. **What each source covers.** Figma covers layout, appearance and the states it shows. The repository file is the backup once V4 is accepted. It also covers what Figma does not show, such as focus, keyboard use and where data comes from. Exact motion behaviour is on the [motion page](../design/v4/motion.md) ([PDR-012](pdr-012-v4-motion.md)). If the two disagree, Figma wins, and the executor reports the difference before building it. The [PRD](../product/volume-one-public-edition.md), accessibility rules and browser support still apply.
5. **Build from a fixed snapshot.** Each T-010 slice names one read-only export from Figma, with its PNGs, measurement report, date and content hash. Later edits in Figma do not change a slice that has started. The Designer decides whether they go into the brief with a new snapshot.
6. **Protect the author's edits.** The bridge never overwrites a frame that has changed since it last drew it. It stops and reports the difference. The frame is replaced only if the author confirms in the chat, for that frame and that exact version.
7. **Privacy.** Descriptions of real screens and their exports stay in the git-ignored `.local/figma-bridge/` folder.

## Alternatives

- **Update V3.1 in place, or copy it to V3.2.** Both start from work that already exists. An update in place risks other pages and shared styles, and needs its own live acceptance first. A copy needs a feature that has not been built. V4 is a full redesign, so little would be reused.
- **Keep the repository file as the source.** T-010 would not wait for Figma, but the author could not work directly on the design the execution group uses.
- **Use Figma's paid write path.** This needs a plan or seat that the author did not have on 28 November. It is not bought or changed here.

## Consequences

- T-014 also needs read-only exports, fixed snapshots, protection for edits, recovery from short disconnections, a safe way to draw in the V4 file, and the styles V4 uses. Updating existing pages is no longer needed for V4, and does not hold up its drawing.
- T-010 starts later. The author needs to run the plugin for drawing and for new exports.
- Each snapshot is a local copy. If it is lost, it must be exported again, and the new hash must match before it can be used for the same slice.

## Review this if

The bridge cannot draw V4 accurately, the execution group cannot use the snapshots, or the author cannot run the plugin.
