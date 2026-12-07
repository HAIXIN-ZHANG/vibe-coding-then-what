# T-014 · Retired Figma Bridge

**Retired by the author.** The [current drawing route](../design/v4/figma-plan.md#current-route) supersedes the instructions below. Keep the Bridge stopped. Only the retained transition evidence awaits final review for full reader integration. Retirement grants no recovery, deletion, unlocking or design acceptance.

## Brief

*Delivery Lead, 28 November 2026; updated by the PM and Designer on 29 November for [PDR-011](../decisions/pdr-011-figma-first.md), starting at step 2. Step 1 is unchanged. Base: main. **First in the queue (author, 28 November).***

- **Goal.** The author starts one plugin in Figma's desktop app once per session. After that, either group's AI can draw and redraw designs in the author's own Figma draft with no further clicks, and check each result from exported images and a measurement report. This replaces the paid Figma MCP write path, which the author's free Starter plan with a View seat cannot use ([v4 status](../design/v4-status.md)).
- **Executor.** Developer. **First review.** Tech Lead. **Acceptance.** PM and Designer, at two [checkpoints](../collaboration.md#checkpoints): after step 1, and at the end.

### How it works

```text
Any AI session ── writes ──▶ description file (JSON)
                                      │
local receiver (Node, 127.0.0.1 only) ◀── polls every few seconds ── Figma plugin (open in the desktop app)
        ▲                                                              │ draws with the Figma Plugin API
        └──────── PNG exports + JSON report ◀──────────────────────────┘
```

1. **Plugin** (`tools/figma-bridge/plugin/`).
   - Contains `manifest.json`, `code.js` and `ui.html`, written in plain JavaScript with no build step and no dependencies.
   - The author imports it once with Plugins → Development → Import plugin from manifest.
   - When run, it opens a small window that stays open. It polls the receiver for a new description, draws it, and posts back the results.
   - Network access is limited to the receiver: `devAllowedDomains` lists `http://localhost:<port>` only.
2. **Receiver** (`tools/figma-bridge/receiver.mjs`).
   - Uses only Node's built-in modules, with no `npm install`.
   - Binds to `127.0.0.1` only. It serves the latest description from a folder and saves what the plugin posts back.
   - Needs a session token: the receiver prints a random token at start, the author pastes it once into the plugin window, and the receiver rejects any request without it.
3. **Description format** (`tools/figma-bridge/SCHEMA.md`, plus a JSON Schema).
   - A generic tree, not a hard-coded screen:
     - frames with auto layout;
     - rectangles, ellipses and lines;
     - text, with family, style, size, line height, letter spacing and alignment;
     - SVG imported as editable vectors;
     - images, named by a path inside the receiver's data folder and served as bytes. The receiver refuses absolute paths, `..` and symbolic links that lead outside that folder;
     - components and instances;
     - **the styles V4 uses** (Designer's check of the draft schema, 29 November). Each item works on frames drawn with `draw`, uses variables wherever Figma can bind them, and is covered by reports, fingerprints and snapshots:
       - one or more drop shadows, and a background blur. Include opacity and spread. Report saturation, which Figma's background blur does not have, as an approximation;
       - linear gradient fills with transparent stops;
       - a separate radius for each corner;
       - different styles within one text node: family, style, size, colour and underline. Report any underline offset, thickness or colour that Figma cannot match;
       - dashed strokes. One-sided borders may be separate lines, but the lines must stay aligned when auto layout changes the size.
   - Every colour, size and type value can refer to a design variable by name instead of a literal.
   - Each draw replaces the nodes it created last time under a named page and frame, but only if they have not changed since (point 6). It never touches other nodes in the file.
4. **Variables.** From the design system's `tokens.json`, create Figma variable collections for colour, spacing, radius and size. Figma's plan page does not list variable modes for the free Starter plan, so do not rely on several modes. First test whether a second mode can be created, and report the result. If it can, use the eight themes as modes. If it cannot, keep one colour mode and let the description name the theme: the plugin updates that mode's values, and every bound node recolours. Represent the three accents so that switching accent re-points the accent aliases, matching the design system's README.
5. **Report.** After each draw, export every top-level frame as PNG at 1× and 2×. Write a JSON report that lists, for every node:
   - its name, type, position and size;
   - its fill and stroke, and whether each is bound to a variable;
   - its font, size, line height and letter spacing;
   - its auto-layout padding and gap.

   The report also lists every missing font and every failed image or SVG.
6. **Protect edits.** After each draw, record a fingerprint of each managed frame and everything in it. Cover every property the schema can set, variable links, layer order, and any layers added or removed. Include the definitions of any variables and components the frame uses. Check it immediately before redrawing. If anything differs, or there is no reliable fingerprint, do not change that frame: report what differs and carry on with the others. A description can replace an edited frame only if it names the frame and its current fingerprint, and only after the author has confirmed this in the chat. **If a redraw fails, the existing frame stays as it was.** This applies only to redrawing a whole frame that the bridge drew: build and check the replacement beside it first, then swap it in. If anything fails before the swap, remove only the unfinished replacement. If the swap itself fails, keep or restore the old frame, check its fingerprint and report the result; if the fingerprint does not match, stop all changes and ask the author what to do. In-place updates follow the failure rule in point 8 instead. Apply the same edit protection to shared variables and components. A theme switch that the description asks for is not an edit.
7. **Read without drawing.** A read-only request exports named frames exactly as they are, including the author's edits and frames the bridge did not draw. It changes nothing in the file, not even plugin data. It writes a new, dated snapshot folder that is never overwritten, with the PNGs, the report, and a SHA-256 hash of every file and of the snapshot as a whole. The report marks any property the bridge cannot read, so that an incomplete snapshot is never treated as complete. An interrupted export is never marked complete.
8. **Update an existing page in place. This is not needed for V4, and not part of the final acceptance that V4 drawing waits for.** Keep the code and its local tests if they are already built, but do not add to them. Refuse this operation, and test-page clean-up, outside a scratch file. Before either is used in an existing file, it needs its own live acceptance and the author's approval. A request names one page by its ID, and the nodes on it by theirs. It can change their text, fills, strokes, size, position, layout, type and variable links. It can also add or move nodes on that page. Node IDs stay the same unless a node has to be replaced; report any that change.
   - Before the first change, save a named version in Figma's version history, and take a read-only snapshot of the page and the shared definitions it uses. If either fails or is incomplete, do not start: say what failed. The snapshot is a record, not a way to restore the file.
   - Each change names the fingerprint it expects for the node, for existing nodes as well as ones the bridge drew. If it does not match, stop and report the difference (point 6).
   - Delete existing nodes only if the request lists their IDs and the author has agreed to that exact list in the chat.
   - Do not change any other page, or a shared variable, style or component. If the page needs a different one, create a new one and link only that page to it. Report any instance that still uses a shared component.
   - **One exception: the bridge's own test page.** Build and test this only on a test page the bridge made in the scratch file. A clean-up in any existing file needs the author's yes in the chat, just before it runs, to an exact list of the page, frame and text names and IDs. The session that will run it asks for that yes. A separate clean-up request names the page, frame and text IDs. Save a named version first. Remove the page only if all three IDs, their ownership records and their parents match, and the page holds nothing but that frame and its text. Otherwise, delete nothing and list what is there. Never find the page by its name.
   - Before and after each request, compare fingerprints of the other pages and the shared definitions. If they differ afterwards, stop and report what changed.
   - **If an in-place update fails,** this rule applies instead of the one for redraws in point 6, because it edits existing nodes one at a time:
     1. **Check everything before changing anything:** every ID, type, parent, fingerprint, value, font, variable, asset and agreed deletion. If any check fails, change nothing and list every problem.
     2. **If a change fails after the first one has been made,** stop at once. Do not undo, retry or continue. Read each affected node and report it as changed, unchanged or unknown, with its fingerprints before and after where they can be read. List every step that was not tried, and give the saved version's name and ID. The batch counts as failed, never as complete or accepted.
     3. **Lock the page against more in-place changes,** including after a reconnection or restart. Read-only requests still work. To unlock it, the author chooses in the chat, after seeing the report: restore the saved version in Figma themselves, or continue from the current state. Either way, take a new complete snapshot. Any further changes need a new request with the current fingerprints. Never replay the failed request.
9. **Draw in the V4 design file.** The session names one exact file and its purpose: `scratch` or `design`. In a `design` file, allow only `draw` and `snapshot`, and refuse every other operation before any change. Edit protection, version saving and the whole-frame failure rule all still apply. Check the file key and purpose on each request and again before each change. A scratch session cannot open the V4 file, or the other way round. Changing the purpose needs a new session and a new token. The author confirms the exact V4 file in the chat before the first `design` session. Never use the V3.1 file for either purpose.
10. **Recover from short disconnections.** Keep retrying at increasing intervals, and show the status in the plugin window. Do not draw the same request twice if only its reply was lost. Stop for a rejected token, an invalid description or an ownership error, and say what to do.

11. **Reuse shared resources across draws.** This replaces creating new variables and components for every draw. On 30 November the Designer approved the Tech Lead's proposal with the changes marked *Added*, then updated the roles for [PDR-013](../decisions/pdr-013-design-split.md). If this point differs from the proposal, this point applies.
   - **Identity.** A registry in the file links each stable key, kind and revision to its Figma ID and fingerprint. It covers variables and aliases, text and effect styles, components, component sets and variants. Names are only labels. Draws, reconnections and restarts reuse the same IDs. If an entry is missing, has been edited by hand or has an unknown owner, stop and report it. Never match by name.
   - **One variable mode.** All themes share the basic values, sizes and type. Each theme and accent combination in use has its own set of meaning-based variables, created once. Changing one screen's theme links only that screen to another set. The Visual Designer supplies the keys and values from the V4 design file, and the Designer checks them. Do not put V4's values in the code.
   - ***Added* · Themes inside components.** Each component uses one default combination. An instance in another combination uses the same component, with its colours linked to that combination's variables as recorded overrides. Reports, fingerprints and snapshots cover these overrides. If a property cannot be linked reliably, report it and leave that instance unchanged. Do not detach instances or add a variant for each theme unless the Designer agrees. Text styles hold no colour and are shared. An effect style has a separate version only for combinations that need different values, such as a shadow colour.
   - **Revisions.** A normal draw never changes a shared definition. A change is an explicit part of a `draw` request. The request gives the expected revision, the resources that change and the exact frames that will use the new revision. Create a new revision only for definitions that change and those that must change with them. Reuse everything else. Move only the listed frames, and only if they have not been edited. Other frames and the old definitions stay as they are.
   - ***Added* · No unplanned mix of revisions at acceptance.** Show the revision number in the name of every new revision after the first. Every report lists the revisions in use and the frames that use each one. Before the author's final acceptance, every V4 frame uses the current revisions. Otherwise, the report lists each exception for the author to accept. Old definitions are removed only as separate work, after the author agrees to the exact list.
   - ***Added* · Undo, restored versions and copied files.** An undo or a restored version in Figma may take the file's registry back without changing the receiver's records. After each successful draw, the receiver keeps a copy of the registry and its hash. Compare them before every write. If they differ, or the file key is different, change nothing and report the difference. Read-only exports still work. Continue only after the Visual Designer has compared the file, the Tech Lead has confirmed the result, and the Visual Designer has sent a new explicit request. Accept the file's registry only if every ID and fingerprint matches. Never rebuild it from names.
   - ***Added* · Limits.** Before making changes, check every limit that can be checked. If the file cannot hold the resources, stop and report it. Never delete anything to make room or buy a plan.
   - **Permission.** Shared resources are part of `draw`, not a new operation. A `design` session still allows only `draw` and `snapshot`. The author's approval of the file and drawing batch covers creating and reusing resources, and moving listed frames that have not been edited. Edited content, a wider scope, deletion, publication and access changes each need the author's separate approval. Replacing edited content still follows point 6.
   - **Failure.** Keep the old resources and frames until the replacements have been checked. Only then update the registry. Record the state of each resource and frame. If any state is unknown, stop all writes and report what changed, what did not and what is unknown. Never repeat a failed draw automatically. Figma may not change several objects as one step, so do not promise that. Check instance overrides after every swap instead of assuming that Figma kept them.
   - **Local tests.** Cover these cases: two draws and a restart reuse the same IDs; a revision moves only the listed frames; an edited definition or instance is refused; a failure keeps the old content and registry and does not draw twice; an instance in a second theme keeps its component and recorded overrides; and a registry that does not match the receiver's copy stops every write.

### Privacy

The plugin, the receiver and the schema are generic and go in the public repository. Descriptions of real screens use the private design system, so they live in `.local/figma-bridge/` in the author's main checkout (git-ignored), next to `.local/design-system/`. From a task worktree these are `../../figma-bridge/` and `../../design-system/`. The receiver takes the data folder as a command-line argument. Example descriptions in the repository use made-up values only.

### Steps

1. **Prove the loop first, then stop for acceptance.** Build the smallest version, with the token and the localhost-only binding: one frame with one text layer, a PNG sent back, and a second description drawn without restarting the plugin. Also test whether a second variable mode can be created. Record the results in the Handoff. After the Tech Lead's first review, wait for acceptance before building the rest. If the plugin cannot reach the receiver, report that and stop.
2. Write the schema, including the read-only request, and the variable import. Build the V4 styles in point 3, edit protection, snapshots, the V4 file rules and recovery (points 6, 7, 9 and 10) before any V4 drawing. Then add shared resources (point 11). Test all of this locally (see Acceptance). Never use the V3.1 file.
3. Write one public example description (`tools/figma-bridge/examples/smoke.json`). It covers:
   - a frame with auto layout;
   - text in Spectral and in Noto Serif SC;
   - one rectangle bound to a variable;
   - one imported SVG;
   - one placed image with editable text on top.
4. Write `tools/figma-bridge/README.md`. It covers how to import the plugin, how to start the receiver (`node tools/figma-bridge/receiver.mjs`), how to paste the token, how to stop, and what the plugin can and cannot touch.
5. After the Tech Lead's first review, wait for the direction group's check at [stage 1.1](../roadmap.md#phase-1-milestones). After it passes, hand the candidate to the Visual Designer for live drawing (see Acceptance). The author starts the plugin. The Developer does not operate the author's Figma.

### Must not change

- The site, its tests and its dependencies.
- No new npm packages.
- No third-party Figma plugins or bridges.
- No Figma REST API tokens.
- Nothing in the author's existing Figma files. After the Tech Lead's first review, the Visual Designer may use the bridge only in the new V4 file that the author has confirmed, under point 9. They test with the five sample frames in the [drawing plan](../design/v4/figma-plan.md#early-checks), at stages 2.1 and 2.2, and draw the rest after the final acceptance. Nothing in the V3.1 file, or any other existing file, changes.

### Acceptance

**Who draws and checks (author, 29 and 30 November; [PDR-013](../decisions/pdr-013-design-split.md)).** There are no separate test files. This replaces the rule that the Designer draws.

- **Developer:** writes the code and local tests, and fixes bugs.
- **Tech Lead:** reviews the full diff of the committed candidate and runs its tests. The handover gives the full head, installation steps, and what was and was not tested.
- **Visual Designer:** draws real V4 screens in the blank V4 file once the author has created and confirmed it, in a session separate from the Developer and Tech Lead. They use `design` mode, shared resources and the reports, and try edit protection on a draft screen. They record what happened and what was not tested. Plugin bugs found while drawing are fixed before other engineering work.
- **Tech Lead, after the drawing:** checks the exports, reports and live-check record.
- **PM and Designer:** check the code, schema, exports, reports and live-check record, then give the verdict. They do not operate the plugin.
- **Author:** starts the plugin and pastes the token into it.

Where an item below uses a scratch file, a second test file or a forced failure, use local tests and record it as not tested live. In the V4 file, never run an operation meant only for scratch files, and never cause a failure on purpose. This replaces the live-test instructions below.

**How much to test.**

- For each feature, test the normal case and the likeliest failure. Do not add pixel comparisons or tests for every theme and size.
- **Always test these safety rules:** edits made by hand are kept; the wrong file is never changed; a failure keeps the existing content; nothing is drawn twice after a disconnection; a wrong token cannot connect; and `design` mode refuses other operations. Also test that a change to a shared resource does not overwrite edits made by hand or affect anything the request did not list.
- When fixing a bug that can be reproduced, add a small test for it.
- Keep running the existing tests. Change one only when the feature it covers changes, and give the reason. Never remove, skip or weaken a test to pass CI.
- Never record something that was not tested as passed.

- **Start once, many draws.** The author runs the plugin once. Without restarting it, three successive descriptions (the smoke test, then two edits to it) are drawn, exported and reported. The receiver log shows each round.
- **Fidelity.** In the smoke test, every colour is bound to a variable, switching the theme from White to Paper · dark recolours the frame, by mode or by updated values, the SVG is an editable vector, and the image sits under editable text. The report's numbers match the description within 1 px.
- **Safety.**
  - Requests without the token are rejected; show the log line.
  - A path outside the data folder is refused; show the log line.
  - The receiver is not reachable from another machine on the network; show that it binds to `127.0.0.1`.
  - Drawing a second time leaves nodes the plugin did not create untouched.
- **Edits are kept.** In a scratch frame, change a text, a colour and a position by hand, add one layer and delete another. Then change a shared variable and a component the frame uses. After each change, a redraw leaves the affected frames and shared definitions as they are and reports the difference. A wrong or old fingerprint cannot replace anything. The current one replaces only the named frame, after the author confirms.
- **Reading changes nothing.** Export an edited frame and one the bridge did not draw. The file's contents and plugin data are the same before and after. Exporting the same frames again makes a new folder, leaves the first unchanged, and gives the same content hash for the design data, apart from dates and paths. Changing one value changes that hash. Anything that cannot be read is listed.
- **V4's styles can be drawn.** In the scratch file, draw one fictional frame that uses every style in point 3: two shadows, a background blur, a transparent gradient, a sheet with only its top corners rounded, mixed and underlined text, dashed strokes, and one-sided borders inside auto layout. Compare the PNG and the report with the request. Hand-edit each of these properties in turn: each edit is found and protected. Read-only exports record every one of them. Anything Figma cannot match is reported, never dropped without saying so.
- **The V4 file is safe.** Use a second test file as a stand-in for a design file; do not use the real V4 file. Both `draw` and `snapshot` work there. Every other operation, a wrong file and a wrong purpose are refused, and the file stays unchanged. A file approved for one purpose cannot be used for the other.
- **Not needed before V4 drawing · Only the named page changes.** In the scratch file, build two pages that share variables, styles and a component. Save a version and a snapshot, then update one page: edit, add and move nodes. The requested changes are made, node IDs stay the same, and the other page and the shared definitions have the same fingerprints before and after. A wrong fingerprint changes nothing. A delete without the agreed list is refused. If saving the version or the snapshot fails, nothing changes. Show the saved version in Figma's history, with the author's help.
- **Each failure follows its own rule.** *Redraw:* force a failure while the replacement is being built, then another during the swap. Both times, the old frame keeps its fingerprint, and no unfinished replacement is left. The in-place check below is not needed before V4 drawing. *In place:* put one invalid value in a batch of several changes, and nothing changes. Then force a failure after the first change. The first change stays, the bridge stops, and nothing is undone or retried. The report lists every node and step correctly, and the page stays locked after a restart. Read-only exports still work. A new request is accepted only after a new snapshot and the author's decision.
- **Not needed before V4 drawing · Only the test page is cleaned up.** In the scratch file, the clean-up request removes a test page that holds only its own frame and text. If the page has one extra node, an ID is wrong, an ownership record is missing, or another page has the same name, nothing is deleted and the reason is reported. All other pages keep the same fingerprints.
- **Recovery.** Stop the receiver briefly, then restart it with the same session token. The plugin reconnects without being restarted. If a draw's reply is lost, it is not drawn twice. A wrong token still stops the plugin. The receiver offers a safe way to keep the token for this restart, without printing or committing it.
- **Failure reporting.** A missing font, a bad SVG and a missing image file each appear in the report, and the draw does not stop at the first error.
- `npm run check` still passes. The new files are linted if the existing lint already covers `tools/`; otherwise say so.

### Review

After the Tech Lead's first review, the PM and Designer check:

- the code, especially the network surface;
- the schema, checking it can express the V4 frames;
- one round-trip run, comparing the PNGs and the report with the description.

The round-trip run is the Visual Designer's live drawing in the V4 file. The Tech Lead checks it first. The direction group then checks it at stages 2.1 and 2.2. If T-014 passes final acceptance and the author has seen the five sample frames, the Visual Designer draws the rest of V4 in that file. They follow the [M2 stages](../roadmap.md#phase-1-milestones).

## Handoff

## Review

## Integration
