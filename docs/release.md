# Pages release and recovery

The release operator is a maintainer explicitly assigned to the release or recovery. That operator coordinates review, Git integration, setting verification, dispatch and observed public acceptance under the owner's applicable authorization. In the project's existing workflow, Coordinator performs that responsibility. This runbook grants no additional access or publication authorization: preserve the protected public repository, required checks and main-only `github-pages` environment.

Expected URL: <https://haixin-zhang.github.io/vibe-coding-then-what/>. An expected URL or successful build is not evidence that the site is live.

## CI and manual release

CI validates pull requests and pushes to main. Publishing requires a separate
manual run that uses the selected main revision. The release checks whether the
revision is still current main after the build and again immediately before
deployment. If main advances before either check, the release fails. Review and
verify the new main before dispatching it.

### Browser checks while the design evolves

Pull requests and pushes to main run lint, type checks, unit tests, both static builds and export verification. They then run the full browser suite on the Pages prefix. On root, they run the tests tagged `@smoke`, which cover entry, chapter navigation, search, resume, links without JavaScript and split-view reading. Failed tests are marked on the pull request and the run summary.

A pull request skips the browser tests only when every changed file is documentation: `docs/`, `book/planning/` or one of the root guides listed in [`ci-browser-scope.mjs`](../scripts/ci-browser-scope.mjs). Any other file, or a change that cannot be read, runs them. Pushes to main always run the browser checks, including documentation-only changes.

The whole browser suite has eight minutes and each test has 30 seconds. On 28–29 November 2026, two full runs of 90 tests took 3 min 7 s and 4 min 2 s. When runs regularly pass six minutes, split the suite instead of raising the limit again. Splitting by file is uneven (79 and 11 tests), so check that the tests can run fully parallel first. To check a branch on both paths before merging a redesign, run **CI → Run workflow** on that branch. This dispatch does not publish the site.

## Release gate and manual dispatch

1. Review the actual implementation and resolve findings with its original owner. Merge only after the reviewed PR head passes `Quality`, `Static export (root)` and `Static export (pages)`. Wait for all three checks to succeed on the exact integrated `main` SHA before dispatching the release. Record that SHA and the check-run links in Coordinator's release review.
2. Confirm Pages Source is GitHub Actions, the default HTTPS domain has no unexpected custom domain, and the `github-pages` environment still allows only `main`, with no tags. These are operator preconditions; this workflow does not change settings or protections.
3. In **Actions → Pages release → Run workflow**, select **main** and click **Run workflow**. There are no inputs. Verify the resulting run's event is `workflow_dispatch`, ref is `refs/heads/main` and full head SHA is the reviewed integrated SHA. If main moved to an unreviewed revision, stop before dispatch; if an incorrect run was already dispatched, do not accept it as the intended release. Repeat review/checks for the new main before release.
4. Follow the build and deploy jobs to completion. The run checks out the immutable event SHA, installs the locked dependencies, runs the source checks, builds and verifies the Pages export, and runs the full browser suite. It then writes `release.json`, checks the ordinary-file export boundary, uploads only `site/out` and deploys that artifact. Build has only `contents:read`; the separate environment-gated deploy job has `contents:read` for the latest-main check and `pages:write`/`id-token:write`, and no checkout/npm step. Failed browser evidence is limited to the existing public-test artifact directory with seven-day retention.
5. Record run URL/attempt, exact SHA, actual successful steps, deploy URL and timestamp. A deploy-job success still requires the public acceptance below. Keep current and previous known-good run IDs and their source SHAs for recovery.

Workflow concurrency uses `pages-production`, `cancel-in-progress:false` and `queue:max`; a new run does not cancel a running deployment. GitHub allows up to 100 pending runs, but ordering of starts is not guaranteed. Observe the latest release and never manually cancel an active deploy as a routine release technique.

## Exact public identity and HTTP checks

Use the reviewed source checkout matching the expected release SHA and its existing locked tooling. This matters because the smoke helper compares the public chapter set/hashes against that checkout's canonical reviewed manifest. Do not alter a shared dirty workspace to prepare it; the release operator can use a separate verified checkout.

```sh
npm run release:smoke -- https://haixin-zhang.github.io/vibe-coding-then-what/ FULL_40_CHARACTER_RELEASE_SHA
```

Replace the placeholder with the actual reviewed SHA from the run. The helper
uses cache-busting GET requests, a ten-second timeout per request, and a
90-second deadline for the run. Its request budget is 70 plus the number of
Chinese and English routes in the release metadata. It accepts the official
Pages origin or explicit IPv4 loopback on the exact Pages prefix and rejects
credentials, redirects and other prefixes. Its default target is IPv4 loopback.
It checks:

- `release.json`: exact full commit, project prefix, version, Chinese source
  hashes and English edition identities, including the distinction between
  full text and overviews.
- Both language homes and directories, the companion pages and all admitted
  reading routes: HTTP 200, document language, edition and source identity
  where applicable, and same-origin assets under the Pages prefix. English
  overviews link to the corresponding Chinese chapters.
- Both search indexes: entries and heading anchors match the published
  full-text sources for that language.
- An unknown prefixed route: HTTP 404 with bilingual recovery text and noindex.

The helper does not submit issues, follow external correction links, execute JavaScript or prove browser behavior. If propagation gives a mismatch, record the actual result and retry after a short bounded interval; never change the expected SHA merely to match stale public output.

## Public browser acceptance

After HTTP identity checks pass, the release operator uses the actual public site in a browser. Record the observed URL/SHA, viewport, actions/results and relevant evidence separately from local and CI results. Check the chapter set and interface belonging to the expected release SHA; a feature merged on newer main is not automatically part of an older deployment or recovery target.

- Open both directories from their home pages. Follow the preface → Chapter 1 → Chapter 2 and back, switch languages on a paired chapter, and confirm an English overview leads to the full Chinese chapter. Check these paths against the edition range of the dispatched revision.
- Search in each language and open a result at its actual heading. Verify English search covers the published full-text editions for that revision.
- System/Light/Dark preference works and survives refresh when storage is available. Search/share/correction UI renders correctly; inspect the correction preview without submitting an external issue.
- At 320px and a normal desktop width, keyboard focus remains visible, navigation remains usable and the page has no horizontal overflow; code blocks and tables stay within their intended containers. Verify an overflowing code block scrolls locally. Ordinary tables may fit and are not required to overflow.
- An unknown URL renders the bilingual 404 and links back under the project prefix. Check the browser for unexpected console/page errors and failed site asset requests.

The maintained Playwright suite stays loopback-only. A local/CI pass does not replace these observations of actual hosting/CDN behavior. The release operator records acceptance and requests any factual public-status documentation update afterward.

## Recovery and return to the intended release

1. Identify a previously observed known-good release, its source SHA and public acceptance evidence. Diagnose the current failure and preserve the failing run and its logs.
2. Restore the desired source with a narrowly reviewed revert or fix PR. Preserve protected main and required checks; do not force-push, weaken protections or rerun an old release expecting it to pass the latest-main guard.
3. After the replacement reaches main, wait for the same three CI checks on that exact SHA. Dispatch **Pages release** from **main** using the steps above, then verify `release.json` against the new SHA and perform the public HTTP and browser checks.
4. Record the recovery, including the prior known-good evidence, replacement revision, actual release run and public checks. A reviewed revert preserves historical commits; it does not reproduce an earlier artifact byte-for-byte.

Production release concurrency can hold up to 100 pending runs, but start order is not guaranteed. The latest-main checks reject queued releases once main has advanced. A successful action does not replace public smoke checks.

## Local reproduction and output boundary

After the installed runtime/browser prerequisites in the [developer guide](../site/DEVELOPMENT.md):

```sh
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run check
npm run build:pages
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run verify:export
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run test:e2e
RELEASE_SHA=FULL_40_CHARACTER_RELEASE_SHA NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what npm run release:metadata
NEXT_PUBLIC_BASE_PATH=/vibe-coding-then-what node scripts/static-preview.ts
# In a second terminal:
npm run release:smoke -- http://127.0.0.1:4179/vibe-coding-then-what/ FULL_40_CHARACTER_RELEASE_SHA
```

For a local uncommitted implementation check, explicitly label metadata's SHA as the baseline/test identity; it does not make uncommitted files that published revision. Production identity comes from the immutable, manually dispatched checkout. Stamping requires a fresh export with no existing `release.json`, verifies the actual reviewed manuscript hashes and refuses symlinks, hardlinks, unusual files or hidden content (except an ordinary root `.nojekyll`). Do not upload repository directories, traces, env files, caches or dependencies as Pages content. No source/review file paths, private credentials or machine paths are included in metadata.

## Official action pins and limits

Verified against the official GitHub release/tag API and commit-specific `action.yml` on 2026-11-17:

| Action | Release | Full commit |
| --- | --- | --- |
| upload-pages-artifact | [v5.0.0](https://github.com/actions/upload-pages-artifact/releases/tag/v5.0.0) | `fc324d3547104276b827a68afc52ff2a11cc49c9` |
| deploy-pages | [v5.0.1](https://github.com/actions/deploy-pages/releases/tag/v5.0.1) | `368f82528645a54fb793d4d04e342629a3f51346` |

The uploader is composite and pins its nested upload-artifact to `bbbca2ddaa5d8feaa63e36b76fdaad77386f024f` (v7.0.0); deploy-pages runs Node24. Existing checkout/setup-node/diagnostic uploader pins remain those documented in the developer guide. This workflow follows [GitHub's separate Pages build/deploy requirements](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages); it does not invoke configure-pages or mutate settings. Official top-level pins do not freeze hosted runner images or the runtime patch. Dependency maintenance remains a separate disposition; this pipeline does not resolve or silently accept advisory findings.

## 10 December 2026 · Volume I first release and A5 correction

Volume I was published on 10 December 2026 from
`db8185888bdfa5b16c500a72c3cf7c41e7111c26`. The release includes 49 revised
Chinese chapters, the preface, the closing, eight part introductions and the
book map. The existing Chinese addresses open the current texts. Version
notes link to archived first editions and preserve links to their original
sections. English includes the preface and Chapters 1–21 in full, with Chapter
48 available as an overview.

The corrected 293-page Chinese A5 was verified locally for the existing
`/downloads/volume-one-zh-revised-a5.pdf` address. It uses the published
manuscripts and restores seven subheadings omitted during print conversion.
All 222 headings were checked in order against the corresponding reader
articles. The cover, 35 illustrations and 60 table-of-contents entries were
verified in the corrected PDF. After deploying a revision that includes this correction,
confirm its `release.json` and compare the downloaded PDF with the size and
SHA-256 in [the download metadata](../site/content/volume-one-revised-a5.json).

The 209-page first edition remains at `/downloads/volume-one-zh-a5.pdf`. Its
existing builder and checksum still apply.
