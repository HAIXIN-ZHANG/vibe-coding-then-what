# PDR-011 · Figma is the first design source for the V4 reader

Status: **Direction set by the author; details proposed.** On 29 November 2026 the author said that Figma must be finished first, and that it should be Codex's first reference. The PM and Designer wrote the details below. They take effect when the author approves the merge. Decision-maker: author. Recorded against main `86ac73d`. This amends decision 1 of [PDR-010](pdr-010-v4-acceptance-and-edition.md).

## Context

The author accepted V4 as a repository design file, and any Figma copy was only for viewing and editing. The author now wants to update the existing V3.1 design in Figma with the plugin, and have the execution group build from it. The author first suggested V3.2 or an update in place. They then chose to update V3.1 directly, because it was never built. On 29 November the V4 design had not been drawn in Figma. The [T-014](../tasks/T-014-figma-bridge.md) trial could only update one line of text on a small card. [V4 status](../design/v4-status.md) recorded on 28 November that the author's Figma plan and seat cannot use the paid write path. This was checked again on 29 November: the account is still on the Starter plan with a View seat. A read-only check of the existing file worked, but writing through the official connection was not tried.

## Decisions

1. **How it is updated.** The Designer uses the T-014 bridge to update the existing V3.1 page to the accepted V4 design, in place. Before the first change, the bridge saves a named version in Figma and takes a read-only snapshot. Other pages and shared definitions do not change, with one planned exception: the author wants the `Bridge trial` test page removed, and the Designer asks them for a final yes to the exact list just before deleting it. Old frames are deleted only from a list the author has agreed to. The official Figma connection is not used to make changes.
2. **Order.** T-014 comes first, then the V4 drawing in Figma, then [T-010](../tasks/T-010-v4-reader.md). T-010 does not start until the whole drawing is accepted. This does not decide the order of work that does not depend on the design.
3. **The switch.** Until the drawing is accepted, the [repository design file](../design/v4/reader-v4-design.html) stays the design of record, and the Designer draws from it. The switch happens when all of these are done:
   - all 39 frames in the [drawing plan](../design/v4/figma-plan.md) are drawn;
   - the Designer has compared every export with the design file;
   - the Tech Lead has checked the exports independently;
   - the author has accepted the design in Figma.

   The acceptance is recorded in T-014, with its date and its snapshot.
4. **After the switch, Figma is the first source** for layout, appearance and the states it shows. The repository file becomes the backup. It also covers what Figma does not show, such as motion, focus, keyboard use and where data comes from. If the two disagree, Figma wins, and the executor reports the difference before building it. The [PRD](../product/volume-one-public-edition.md), accessibility rules and browser support still apply.
5. **Build from a fixed snapshot.** Each T-010 slice names one read-only export from Figma, with its PNGs, measurement report, date and content hash. Later edits in Figma do not change a slice that has started. The Designer decides whether they go into the brief with a new snapshot.
6. **Protect the author's edits.** The bridge never overwrites a frame that has changed since it last drew it. It stops and reports the difference. The frame is replaced only if the author confirms in the chat, for that frame and that exact version.
7. **Privacy.** Descriptions of real screens and their exports stay in the git-ignored `.local/figma-bridge/` folder.

## Alternatives

- **Copy V3.1 to a V3.2 page.** This keeps the old page beside the new one, but needs a copying feature. V3.1 was never built, so the author chose a direct update.
- **Keep the repository file as the source.** T-010 would not wait for Figma, but the author could not work directly on the design the execution group uses.
- **Use Figma's paid write path.** This needs a plan or seat that the author did not have on 28 November. It is not bought or changed here.

## Consequences

- T-014 also needs read-only exports, fixed snapshots, protection for edits, in-place updates of a single page and recovery from short disconnections.
- T-010 starts later. The author needs to run the plugin for drawing and for new exports.
- Each snapshot is a local copy. If it is lost, it must be exported again, and the new hash must match before it can be used for the same slice.

## Review this if

The bridge cannot draw V4 accurately, the execution group cannot use the snapshots, or the author cannot run the plugin.
