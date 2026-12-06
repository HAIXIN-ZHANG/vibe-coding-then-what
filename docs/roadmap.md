# Roadmap

Updated 6 December 2026 (Australia/Perth). This page sets the order of work and the conditions for changing it. Decisions live in the [decision records](decisions/README.md); individual tasks live in the [task queue](tasks/README.md). The roadmap used until 27 November, including Delivery Milestones 1–6, is [archived unchanged](archive/roadmap-2026-11-27.md).

## Why the project exists

AI now does the work and it runs, but the person who asked often cannot say what it did. These books follow that gap, each in its own register:

- Volume I is technical. Its core readers are programmers working with AI across frontend, backend, full-stack, cloud and operations, data, security and AI engineering. PMs and designers can follow the product decisions. Assume practical experience in one area and explain the unfamiliar layers. A story earns its space by revealing a mechanism, a failure or a trade-off.
- Volume II is a conversation about life, careers and the things people enjoy. A scene may end without a lesson.
- The production guide compares vibe coding, a hybrid of vibe and agentic coding, and agentic coding through this project. Distinguish reconstructed comparisons from actual decisions, mistakes and repairs.

All three should be enjoyable to read, precise in language and substantial in thought. Let humour arise from what someone actually does. Introduce a term when the reader has a reason to want it. Keep the reasoning in the narrative and put optional reference detail beside it. In Volume I, a reader should be able to explain why something happened and judge a changed case. In Volume II, an observation can stay unresolved. In the guide, show the real choice, what went wrong and how the team knew what to change. The project is the author's personal synthesis and public portfolio, maintained over the long term ([PDR-005](decisions/pdr-005-project-purpose.md), [PDR-007](decisions/pdr-007-titles-and-positioning.md)).

| Work | Role | Where it stands |
| --- | --- | --- |
| **《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*** | Flagship: the system behind code AI wrote | 51 Chinese pieces and a 209-page A5 edition published; selective revision under way. English: preface and browser chapter |
| **《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*** | Practical project guide, length open | G1 requires revision of the outline and samples. The three-way comparison remains hypothetical pending approval. |
| **《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*** | Conversational serial on living with AI | The outline now proposes 33 pieces, down from 42 topics. Claude passed the revised outline and two trial drafts at `39552bd`. No further drafting or launch. |

## Order of work · rules for every role and AI

The author, 28 November 2026: the product comes first, and its packaging, including LinkedIn, follows once there is a product. **Version 1 means Volume I is settled and its design is no longer changing.** Recorded in the [PDR-005 amendment](decisions/pdr-005-project-purpose.md#amendment--volume-i-first-promotion-last-28-november-2026).

1. **Do not start a later phase's work until the current phase's completion criteria are met.** There are three exceptions:
   - fixing bugs;
   - noting raw material for the guide (PR links, rework, rejected options), but not drafting its prose;
   - an exception the author explicitly approves.
2. **A new idea outside the current phase goes into the backlog** in the [task queue](tasks/README.md). It is not designed or built.
3. **Promotion work is not proposed before Phase 3.** That covers posts, the résumé, share cards and measurement. It never interrupts writing the book.
4. **The design freezes when Phase 1 ends.** After that, a major change to typography, colour or layout needs a decision record that the author approves.
5. **If it is unclear which phase something belongs to, ask the author.**

## Now

**Phase 1 is the current phase.** The [queue](tasks/README.md) assigns work. Three tracks guide decisions from 6 December. The [review rules](../AGENTS.md#working-rhythm) apply to each deliverable.

## Phase 1 · Volume I v1: the book settles and the design stops changing

### Reader trial

1. **Beta 1.** The author chose GitHub Pages at the project’s `/beta/` path. The [bilingual source edits](product/volume-one-public-edition.md#two-chapter-trial) passed R1 recheck at `98d4e84`. Finish the Figma and generated-page polish and have it reviewed separately before updating draft #78. Follow [R1 and the release gates](tasks/T-010-v4-reader.md#two-chapter-release). Sharing is not yet authorised.
2. **Feedback.** Record which edition each reader saw, what they thought happened, where they stalled and which evidence they would check under a changed condition. Keep author feedback, rehearsals and actual reader observations separate.
3. **Beta 2.** Fix observed barriers first. A lost place may justify a return marker. Difficult reading may justify size controls. Only add a change summary if readers need it. Preserve public [edition labels](decisions/pdr-010-v4-acceptance-and-edition.md#decisions) and dated release notes. The two chapters cannot replace [T-013](audience/reader-trial-plan.md), which includes the AI evaluation chapter.

### Manuscript depth

The author remembered the stories but wanted more technical judgement to carry away. The 6 December outline review (O1, **Fix and recheck**) calls for two **local samples** before any wider expansion. Use the earlier local proofs as starting material. On 7 December the author confirmed work on two Chinese depth pilots only. Current chapter 40 (proposed 46) covers backup and recovery. Proposed chapter 52 examines a handout that asks for the class roster.

Show why a mechanism works, why a plausible shortcut fails, what evidence a reader can use, and how a changed condition alters the decision. Let the explanation take the space it needs. Use primary standards, official documentation and authoritative institutions. Keep prompt injection defensive. The Tech Lead checks both Chinese drafts before Claude reviews them. Hold English until the Chinese text stabilises. Wider expansion needs the author’s decision.

The 57-chapter outline remains a proposal. Hold the other new chapters, the extra opening diagram and any renumbering. Keep current slugs, figure numbers, references and translations stable. Revisit the [five flagship pieces and Part 8](../book/planning/phase-one-chapter-plans.md) after the samples. Preserve the author’s voice pass for each exact revision.

### Platform

Only build what the trial needs or reader evidence justifies. Preserve the private 49-chapter edition, preface and closing. No automatic addition of search, full contents, bookmarks, resume, PDF downloads or further translations to the excerpt.

Keep these checks for future full integration:

- The author allowed local T-010 work. Full integration still requires T-006 completion, final review of the retained T-014 transition evidence and the author’s V4 acceptance in Figma. Use the [official route](design/v4/figma-plan.md#current-route). Never restart the Bridge.
- Review T-006 titles, T-016 content safeguards and each T-007 source admission separately. Keep English pairing checks strict. Check each [reader slice](tasks/T-010-v4-reader.md#slices) against its native design, including the first screens of slices 1, 5 and 6. Retain the technical checks on [motion](design/v4/motion.md) 2, 7 and 9.

### Document consolidation

After Beta 1 has been shared, consolidate the old process documents in one focused effort, including T-004. This replaces the milestone schedule in [T-015](tasks/T-015-consolidate-history.md). Retain its inventory, source tracing and safety checks. Cover one subject and at most 25 old files per PR. Migrate useful content and merge the reviewed changes first. Recheck consumers against current main, then obtain explicit author approval of the exact deletion list. Keep historical evidence and active references. T-002 has a separate inventory and approval.

### Phase 1 milestones

Historical cross-reference only. M1 and M2 were superseded by the official Figma connection. Neither creates a plugin or drawing assignment. Existing M3–M7 references locate earlier checks in the [previous sequence](https://github.com/HAIXIN-ZHANG/vibe-coding-then-what/blob/f72d9a7ff0497ef2899c73c36f49c14ff857b55a/docs/roadmap.md#phase-1-milestones). Use the three tracks above for current work.

**The author decides when to close Phase 1.** The structure must be settled, the five flagship pieces reviewed, Part 8 deepened, the core V4 interface live and frozen, the reader trial recorded and document consolidation complete. Other pieces carry honest edition labels. Check the live reader journeys before closing.

## Phase 2 · The guide and Volume II

- **The guide,** in three stages (T-008 moves its material first). Stage 3 waits until the roles-and-modes workflow has run on real tasks.
- **The Volume II serial**, published on this site in the same reader. The home page is the landing for all three works: a shelf of three covers, each leading to its own book home. The routes already exist, for example `/books/everyday-life/`.
- **The remaining Volume I revision batches** as ongoing maintenance: Parts 6 and 7, then Part 3's permission chapter, then Parts 2, 4 and 5 ([revision plan](../book/planning/volume-one-revision-plan.md#revision-order-after-the-flagship-pieces)).
- **A new A5 edition** once the revisions are stable. Follow the [PDF rules](product/volume-one-public-edition.md#pdf-layout) and preserve the 209-page edition.

## Phase 3 · Promotion and expansion

**Promotion is to be decided (author, 29 November 2026).** The product comes first. The author will set aside separate time to think promotion through once the books and the reader are in good shape. Until then the lists below are candidates, not plans, and no role proposes promotion work.

- **English adaptations** of the flagship pieces and the guide, mainly for LinkedIn readers. The existing English preface and browser chapter stay.
- **Presentation:** the author and works page, share and quote cards, and RSS.
- **Outreach and measurement (to be decided):** candidates include LinkedIn posts, the résumé update, sharing pieces on outside platforms to bring readers back to the site, and Umami measurement.
- **Features designed in V4 but not yet built:** the Part 4 interactive figure, chapter transitions other than the two in [PDR-012](decisions/pdr-012-v4-motion.md), and the ⌘K palette. The 3D shelf is also refined.
- **Later features and formats** ([PDR-009](decisions/pdr-009-reader-feature-triage.md)):
  - email subscription and email feedback;
  - glossary cards, reading routes, paragraph links and an update feed;
  - further English adaptations;
  - collecting Volume II into a book;
  - EPUB editions.

## Frozen, and what would thaw it

| Item | Thaw condition |
| --- | --- |
| Web print-edition viewer (facing pages, page turns) | Readers repeatedly ask to read the typeset layout on the web; the PDF link remains |
| Mobile reader app and related products | Revisit after Phase 4, outside Beta 1 and V4. Keep fixed bars clear of device safe areas, honour the [touch target](product/volume-one-public-edition.md#accessibility), avoid hover dependencies and keep local storage behind one replaceable interface. |
| Listening chapter (script exists) | A voice cleared for distribution and an end-to-end listening review |
| Explanatory video and three-card short reads | Posts or readers show a passage that needs motion |
| Topic filters | Enough reviewed chapters and readers asking to browse by question |
| End-of-chapter pull and swipe gestures | Real-device reading shows a need the visible next-chapter control does not meet |
| More AI question cards, side-by-side bilingual reading, a concept map, record import and export, quizzes | Observed reader requests |
| Accounts and sync, hosted AI chat, comments | Paused by the author on 28 November; reconsider only with a clear reader need and a privacy plan |

**Stopped:**

- the offline bookshelf (the PDF covers offline reading) and the live code sandbox;
- the project's own measurement collector (Umami, a third-party service, is planned for later);
- six accent colours, replaced by three accents and four paper tones ([PDR-009](decisions/pdr-009-reader-feature-triage.md));
- standing role chats, replaced by roles as hats bound to tools by mode ([PDR-008](decisions/pdr-008-roles-and-modes.md)).

## Signals to observe

**Phases 1 and 2:** whether target readers can explain a flagship mechanism after reading it, and where they stall. **Phase 3 only:** promotion signals. No targets are set; record what actually happens. Until site measurement starts, use LinkedIn's own post analytics and the replies people actually send.

- chapter visits referred from posts;
- conversations, messages or interviews that mention the work;
- peer shares or citations;
- author-page visits;
- whether target readers can explain a flagship mechanism afterwards.

Visits measure access, not reading or understanding.

## Waiting on the author

- Try the reviewed excerpt on a phone before sharing. Decide separately on merging the trial (#78) and the seven P1 documents (#79) once each proposed head, its checks and the impact on Pages are confirmed.
- Read both depth samples after review and decide what to expand.
- Choose among the revised covers after review. Keep the existing web covers and PDF unchanged meanwhile.
- Decide when to run the [reader trial](audience/reader-trial-plan.md) with three to five readers, after T-011.
- Check the V4 reader on a real iPhone and iPad as slices land.
- Promotion as a whole, later and on its own time: channels, platforms and measurement are to be decided.
- Whether the three works need a shared series name at all, in Phase 3. The author dropped the "…Then What?" pattern on 28 November: each book is about something different, and the name should not be forced.
