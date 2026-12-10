# Roadmap

Updated 30 November 2026 (Australia/Perth). This page sets the order of work and the conditions for changing it. Decisions live in the [decision records](decisions/README.md); individual tasks live in the [task queue](tasks/README.md). The roadmap used until 27 November, including Delivery Milestones 1–6, is [archived unchanged](archive/roadmap-2026-11-27.md).

## Why the project exists

AI now does the work and it runs, but the person who asked often cannot say what it did. These books follow that gap, each in its own register:

- Volume I covers the system behind AI-built software.
- The guide covers working with AI to make things.
- Volume II covers everyday life with AI.

All three keep the same light, story-like voice. The project is the author's personal synthesis and public portfolio, maintained over the long term ([PDR-005](decisions/pdr-005-project-purpose.md), [PDR-007](decisions/pdr-007-titles-and-positioning.md)).

| Work | Role | Where it stands |
| --- | --- | --- |
| **《AI 写完了，能跑，然后呢？》 / *AI Wrote It. It Runs. Then What?*** | Flagship: the system behind code AI wrote | 51 Chinese pieces and a 209-page A5 edition published; selective revision under way. English: preface and browser chapter |
| **《活交给 AI，我去钓会儿鱼》 / *Leave It to the Agents. I'm Going Fishing.*** | Half-length guide, from vibe coding to agentic coding, using this project as the case | Concept and trial narrative exist; to be restructured into three stages |
| **《省下来的时间，去哪儿了？》 / *Where Does the Saved Time Go?*** | Conversational serial on living with AI | 20-chapter outline and two voice samples; serial not started |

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

**Phase 1 is the current phase.** The execution group and its configuration are recorded in [Current setup](team.md#current-setup). Assignments and task status live in the [queue](tasks/README.md). Each [milestone](#phase-1-milestones) has stages, and the direction group checks each stage before work moves on. Prepared so far:

- **Per-chapter revision plans** for the five flagship pieces and for Part 8: done on 28 November ([plans](../book/planning/phase-one-chapter-plans.md), [T-011](tasks/T-011-volume-one-flagship-revision.md)). The PostgreSQL example was desk-traced instead of run ([T-012](tasks/T-012-postgresql-example.md)) and the reader trial is [T-013](audience/reader-trial-plan.md).
- **Audience-panel rehearsals:** not started; optional before each revision.
- **Figma, without a paid plan:** [T-014](tasks/T-014-figma-bridge.md) builds a start-once plugin. The Visual Designer then draws V4 directly in a new Figma file with it ([drawing plan](design/v4/figma-plan.md)), from the Designer's references ([PDR-013](decisions/pdr-013-design-split.md)). Figma is always the first source for frontend design, so T-010 waits until the author accepts all of V4 there ([PDR-011](decisions/pdr-011-figma-first.md)).
- **The V4 reader design:** done on 28 November. The [design of record](design/v4/reader-v4-design.html) covers every Phase 1 screen, and the [T-010 brief](tasks/T-010-v4-reader.md) splits it into eight slices. The author accepted it on 28 November ([PDR-010](decisions/pdr-010-v4-acceptance-and-edition.md)), together with the edition label, supported browsers and English adaptation note.

## Phase 1 · Volume I v1: the book settles and the design stops changing

**Work.**

- **Tidy the documents as the work goes on:** [T-015](tasks/T-015-consolidate-history.md) tidies one group of old documents after each milestone and includes the remaining T-004 work. T-002 settles the old branches and worktrees.
- **Rename** to the new titles (T-006).
- **Admit** the revised preface, the trimmed Part 8 chapter, the retitled closing, the part openers and the whole-book map (T-007).
- **Revise the five flagship pieces** (T-011). The Writer's standard-sample r1 drafts are the starting point for the Part 2 and Part 4 pieces. The Part 4 piece also gains a short same-database transfer example ([classic cases](../book/planning/volume-one-revision-plan.md#classic-cases--added-30-november)).
- **Deepen Part 8**, the thinnest part and the one closest to the title. Handling personal information (PII) comes first among the added cases, in its opening piece.
- **Run the Part 4 PostgreSQL example** where the facilities allow it.
- **Build the V4 reader** (T-010):
  - typography, the single-column skeleton, and chapter openers and ends;
  - the phone bottom sheet, and text settings (size, paper tone, accent);
  - one style guide for figures, tables and code blocks;
  - part openers and the whole-book map;
  - version status labels;
  - reporting a problem through GitHub;
  - the 12 [motion effects](design/v4/motion.md). V4's look does not change ([PDR-012](decisions/pdr-012-v4-motion.md)). Two of them, between the cover and the book and into the next chapter, depend on the Tech Lead's check.
- **A reading with three to five target readers,** to check whether the writing works. This is not promotion.

### Phase 1 milestones

The author asked for these on 1 December, and changed how they are checked on 2 December. **Stages say what the direction group checks. Work does not stop at each stage.** It follows the [working rhythm](../AGENTS.md#working-rhythm): the Tech Lead reviews each step and the work continues. At the end of each segment, the direction group checks every stage the segment completed. A stage marked **Stop** waits for that check, and for any author step shown, before the work that depends on it starts. No reply is not a pass. A pass does not approve a push, pull request, merge or publication. If the same blocking problem returns after two fixes, find the cause before continuing. If the direction group is out of allowance, safety checks and checks that other work is waiting for come first.

**M1 · The plugin is ready for Figma**
- **1.1** Plugin code, tests, batch 0 list and data for the five sample frames. **Stop:** this comes before the author creates the V4 file or starts the plugin.

**M2 · V4 is drawn in Figma** ([drawing checks](design/v4/figma-plan.md#early-checks))
- **2.1** The five sample frames, drawn one after another. The Tech Lead compares each one with V4.
- **2.2** A rough framework for every section, batches 1 to 7. **Stop:** the direction group checks 2.1 and 2.2 together, then T-014's final acceptance follows. **The author looks at the samples and frameworks.**
- **2.3** Details and the motion boards, section by section. The Tech Lead checks each section, and the direction group checks at the end of the segment.
- **2.4** All screens and motion boards. **Stop: the author accepts V4 in Figma.**

**M3 · The revised writing is ready**
- **3.1** F4's figures and F5's figures, checked separately.
- **3.2** The evidence for F5's timing, before its text changes.
- **3.3** The outline and opening scene of each new piece or case, once the author has approved writing it.
- **3.4** Each full draft. Any audience panel follows, then **the author's voice pass**.

**M4 · The site is ready for the new content**
- **4.1** T-006. **Stop** before it is merged.
- **4.2** T-016's approach, before any code.
- **4.3** T-016. **Stop** before it is merged. Its image part may be checked later.
- **4.4** Each T-007 content change. **Stop** before it is merged.

**M5 · The V4 reader is built**
- **5.1** The technical check of motion effects 2, 7 and 9, before slice 3.
- **5.2** The first working screen of T-010 slices 1, 5 and 6: the chapter, the sheet and the home page with its cover.
- **5.3** Each finished T-010 slice. **Stop** before it is merged.

**M6 · Old work is tidied**
- **6.1** T-002's list. **Stop: the author decides from the exact list.**
- **6.2** Each T-015 batch, at the three steps in its brief. **Stop: the author approves each exact deletion list.**

**M7 · Phase 1 is ready to close**
- **7.1** The live version and its main reader journeys. **Stop: the author decides whether to start the reader trial.**
- **7.2** Evidence for every condition below. **Stop: the author decides whether to close the phase.**

**After M1 to M5, tidy the related old documents** with one T-015 batch, and finish with the M6 batch. T-015 gives the dates, limits and steps.

**Done when:**

- The old project documents have been moved into their four homes, and the T-015 batches are finished.
- The framework is fixed, the five flagship pieces have passed review, and Part 8 is deepened.
- The V4 core interface is live and frozen.
- The reader trial is recorded.
- Other pieces carry honest status labels. They do not all need rewriting.

## Phase 2 · The guide and Volume II

- **The guide,** in three stages (T-008 moves its material first). Stage 3 waits until the roles-and-modes workflow has run on real tasks.
- **The Volume II serial**, published on this site in the same reader. The home page is the landing for all three works: a shelf of three covers, each leading to its own book home. The routes already exist, for example `/books/everyday-life/`.
- **The remaining Volume I revision batches** as ongoing maintenance: Parts 6 and 7, then Part 3's permission chapter, then Parts 2, 4 and 5 ([revision plan](../book/planning/volume-one-revision-plan.md#revision-order-after-the-flagship-pieces)). Part 5 includes the transfer that reports failure although the money arrived.
- **A new A5 edition** once the revisions are stable. The 209-page edition stays available until then.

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
| Store app | Returning readers repeatedly ask for something the web and PDF cannot do |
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

- Decide when to run the [reader trial](audience/reader-trial-plan.md) with three to five readers, after T-011.
- Check the V4 reader on a real iPhone and iPad as slices land.
- Promotion as a whole, later and on its own time: channels, platforms and measurement are to be decided.
- Whether the three works need a shared series name at all, in Phase 3. The author dropped the "…Then What?" pattern on 28 November: each book is about something different, and the name should not be forced.
