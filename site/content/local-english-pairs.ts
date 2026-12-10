import type { LocalEnglishPair } from './local-english-intake.ts';
export const localEnglishPairs: readonly LocalEnglishPair[] = [
  {
    "id": "opening",
    "slug": "before-we-start",
    "source": "book/adaptations/en/volume-one-revised-20261207/00-before-we-start.md",
    "sha256": "a7c40b1f97cb4c43aed0746e779864043f92abdf4d90680fa24d9d7b62da8c4f",
    "chineseSha256": "8d44e9812f9e3592f0f5e29f2acd0600de4de47f310c741a4385f797f2b50ed6",
    "figures": {}
  },
  {
    "id": "G01",
    "slug": "a-page-and-a-system",
    "source": "book/adaptations/en/volume-one-revised-20261207/01-a-page-and-a-system.md",
    "sha256": "c4d110ce0e97e4150a1bcb213585610be440dec53d81984ca297e4bfdf45ee98",
    "chineseSha256": "870108e1fdedc369abd78fbe4bf43b7fc2277f2f3beedf5259aca8b5b2b56ff6",
    "figures": {
      "./figures/browser-service-database-en.svg": {
        "url": "/figures/a-page-and-a-system/browser-service-database-en.svg",
        "sha256": "52a122fa4f37abdad14ab7d1440aab5630f421b7035a740c3186e376bbd0c981"
      },
      "./figures/enrolment-response-lost-en.svg": {
        "url": "/figures/a-page-and-a-system/enrolment-response-lost-en.svg",
        "sha256": "aa44e5d2c3d16c44b9869cab918a602b666b7ec9728d0a2050bbfe324276fba6"
      },
      "./figures/enrolment-page-states-en.svg": {
        "url": "/figures/a-page-and-a-system/enrolment-page-states-en.svg",
        "sha256": "ea9ceb62b4bb790770fc3086c0b8fb7f78202f4b5318516f4b6c19850fbefbfa"
      }
    }
  },
  {
    "id": "F01",
    "slug": "browser-foundations",
    "source": "book/adaptations/en/volume-one-revised-20261207/02-browser-foundations.md",
    "sha256": "d953baa21d8319c776c3815ec6af30de7aaa2aed51b003c25032a587085e09ae",
    "chineseSha256": "62ceacf5a35671e6bd1c5c9868d1791efb5888115b6dfd48f4dec153ab2f7c83",
    "figures": {
      "./figures/title-to-screen-en.svg": {
        "url": "/figures/browser-foundations/title-to-screen-en.svg",
        "sha256": "62b83af1f01adcdf2a07456e6d615fa9a2973fc2d3ee89a484e4657061d7607b"
      },
      "./figures/resource-execution-screen-en.svg": {
        "url": "/figures/browser-foundations/resource-execution-screen-en.svg",
        "sha256": "951c2bfda174767578fdb07ccbacc6dbacd4c8314377893f28ffb2f5445b3589"
      },
      "./figures/search-feedback-without-a-frame-en.svg": {
        "url": "/figures/browser-foundations/search-feedback-without-a-frame-en.svg",
        "sha256": "384a796383d8039a40827e668195ddfee5a2a5ee5ecbd6c61048529c1d19fce6"
      }
    }
  },
  {
    "id": "p1-course-boundaries",
    "slug": "p1-course-boundaries",
    "source": "book/adaptations/en/volume-one-revised-20261207/p1-course-boundaries.md",
    "sha256": "261c9a9fe86634a3ed7f995db14973c19fc73b76cde242b244b0079512a32505",
    "chineseSha256": "d01bf74674ae8fa5a80d95265e2bd904f7f49281281798247279df02df96a6e7",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p1-course-boundaries/three-architecture-questions-en.svg",
        "sha256": "5ae5e9bccc1660086559c789498a7055e3719dd998d74d34afe7c0e5dd29d54c",
        "line": 25,
        "starts": "For now the worker can run on the same machine as the site.",
        "caption": "Figure 3-1. When the page is made, where the rules live and when the work changes hands are three different questions. Decide how many machines to run after looking at the load.",
        "alt": "The public course description can be generated ahead of time as HTML. My Enrolments looks up the signed-in student’s own record. Courses, enrolments and handouts can have separate modules and ship as one program. For a long handout, the application saves the original and reliably records a preview job. The page gets a job reference and the background worker takes over. The worker can share the site’s machine. How many machines to run depends on actual load."
      }
    ]
  },
  {
    "id": "p2-course-card",
    "slug": "p2-course-card",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-course-card.md",
    "sha256": "b4665271e148278991901915e92303cb3c427a7e5fff482f36c477a8535c872e",
    "chineseSha256": "9b142c0090b67531e19b76d7e7c603f1238f7fefe330a2b1e44ee18d2b492313",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-course-card/course-card-width-budget-en.svg",
        "sha256": "ec411dbb755483b02a8619ca1a2007721eed405fc318dae11e331cf17665673c",
        "line": 13,
        "starts": "You could also make this level of the list text-only.",
        "caption": "Figure 4-1. On a 320 CSS px card, removing the sample image and its gap gives 112 px back to the title and course link.",
        "alt": "The card is 320 CSS px wide, excluding borders from the calculation. With 16 px of padding on each side, the content area is 288 px. In the side-by-side layout the picture takes 96 px and the gap takes 16 px, leaving 176 px for the title and course link. Without the sample image and gap, those two elements can use all 288 px. The title can wrap in full with the link after it, and the card can grow with its contents."
      }
    ]
  },
  {
    "id": "p2-one-less-click",
    "slug": "p2-one-less-click",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-one-less-click.md",
    "sha256": "ca78a825f7482bcd9c15f4da2cb26ed010b788f75ccee0dfcb3665b523a49873",
    "chineseSha256": "62e245a259a5f301c0c58be76ef4d8e7d6603788139d5cc10a2074581b6eee48",
    "figures": {
      "./figures/paper-prototypes-en.svg": {
        "url": "/figures/p2-one-less-click/paper-prototypes-en.svg",
        "sha256": "2ad26eb775d084094b4cf2209e85761429c353871e57602262330118a43226c7"
      },
      "./figures/session-flow-en.svg": {
        "url": "/figures/p2-one-less-click/session-flow-en.svg",
        "sha256": "ca2a5e72221c6cddfbf780da5e2c7db4ba98f344388280b93fc4850598434b65"
      }
    }
  },
  {
    "id": "05-enrolment-controls",
    "slug": "05-enrolment-controls",
    "source": "book/adaptations/en/volume-one-revised-20261207/05-enrolment-controls.md",
    "sha256": "cad483dc1fa809f6b1d81b9e5338f1d3a45519a32ad194cdfb1076ea50a4d6c2",
    "chineseSha256": "f718e6d487b11c18575213f2767a6de578965710bcf70269d6a69a9abd52c7bc",
    "figures": {}
  },
  {
    "id": "06-colour-token-intent",
    "slug": "06-colour-token-intent",
    "source": "book/adaptations/en/volume-one-revised-20261207/06-colour-token-intent.md",
    "sha256": "6505b8fca925f814ddc752265845d5735345f853e5a19cc528271285d8531577",
    "chineseSha256": "00df389588866a7c028a5bb7a620b40a8deb8b8ab69f7fe66750f3e228e75c68",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/06-colour-token-intent/shared-colour-dependencies-en.svg",
        "sha256": "1714a5f66eb4da7143a898c93bf36f570fbf6961a331dad48547ed2d8cdb5474",
        "line": 51,
        "starts": "Use this in place of the first snippet.",
        "caption": "Figure 7-1. Replacing the shared blue reaches more than the enrolment button. School B’s main actions still get purple through their own token.",
        "alt": "Both schools use the same tokens for their main actions, text links and selected filter borders. School A gets the shared blue for all three. School B overrides its main action colour to purple. Changing the shared blue changes all three uses at School A and the links and selected filter borders at School B. School B’s main actions stay purple. At this stage the main action colour covers enrolment and Save profile. Changing just enrolment calls for a separate token."
      }
    ]
  },
  {
    "id": "p2-component-state",
    "slug": "p2-component-state",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-component-state.md",
    "sha256": "0be57bd494d5a8a9ec53fed111a161ce54d2ddb4a53d53893335a0e326317d92",
    "chineseSha256": "bec87ab8a384e422f831b7811aa81de37127c4b1dd4ba96972596f0e27b36ef1",
    "figures": {}
  },
  {
    "id": "p2-form-wait",
    "slug": "p2-form-wait",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-form-wait.md",
    "sha256": "4b5cafa6ae21239ba0ec5fe534b42d105c9f826452979e5a704dc23d4bbb2010",
    "chineseSha256": "d9a830622fadb533eb6cf0cdc6bbf2fda2873e3397d3804271fbabe6e6e5d6d8",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-form-wait/form-recovery-actions-en.svg",
        "sha256": "698b4b79045e35f2da91e96d9f8e7ed9a9c1904e64feef128607411d1cc20325",
        "line": 13,
        "starts": "The email address has been fixed and the request has gone out.",
        "caption": "Figure 9-1. A missing email domain takes focus back to the email field. After a submission gets no reply, keep the form and offer a lookup in the same area.",
        "alt": "Lin omits the email domain. His input stays in the field and focus returns to it. He completes the address and submits, then gets no reply. The form retains his email and Saturday session and offers “Check this enrolment” in the same area. Give the keyboard a route to the lookup if focus is still there. If Lin has moved on to the course description, leave his place alone. No answer to the lookup leaves the enrolment unconfirmed."
      }
    ]
  },
  {
    "id": "p2-two-windows",
    "slug": "p2-two-windows",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-two-windows.md",
    "sha256": "d6312b9aa5bcd3727d1606b026d6ab6e88329f98d58df716ef7bcd2421e89780",
    "chineseSha256": "28dab667d83895adaf4486e61ff2f69f70a32b3366a748489764a7e4a842af3d",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-two-windows/two-windows-facts-and-draft-en.svg",
        "sha256": "c2a196ba1e1ec1a63af22dc5fb2e4c6e98444f7ad7e74805339688dbfaaba424",
        "line": 21,
        "starts": "Run it again. The left window has confirmed Saturday.",
        "caption": "Figure 10-1. The right window reads back the Saturday enrolment and keeps the Sunday draft the student is still considering.",
        "alt": "The same student has a confirmed Saturday enrolment in the left window and an unsubmitted Sunday draft in the right. A notice in the same browser session only says the status may have changed. On returning to the right window, it checks the record for the school, course and current student. Once it has confirmed Saturday, it can show that fact and keep the Sunday draft."
      }
    ]
  },
  {
    "id": "p2-first-screen",
    "slug": "p2-first-screen",
    "source": "book/adaptations/en/volume-one-revised-20261207/p2-first-screen.md",
    "sha256": "31b367053a09abe88a40b6fbd754e9d6c7414072621207eccc2936f11634c4b1",
    "chineseSha256": "0c5b9df533808701951ce62e7ad7b83d3487508ab4901b94889cb33fb15fa3f5",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p2-first-screen/shared-page-personal-data-en.svg",
        "sha256": "a9ffb81291a990889c06a35c2e0129c3e008f2fd252a869eb5d814bf3901672c",
        "line": 29,
        "starts": "Move the private part out of the shared page and request it after checking the reader’s identity.",
        "caption": "Figure 11-1. One course URL can share the public description. Check identity for enrolment data, whether the server reads it first or the browser requests it later.",
        "alt": "Lin and another student open the same course URL. Lin is enrolled and the other student is just looking. The shared public description can come from HTML made ahead of time. Check identity before reading an enrolment and return only what the current student can read. The server can look up the enrolment before generating HTML, or the browser can request it after the document and script arrive. Check the visible heading, usable details and enrolment result separately."
      }
    ]
  },
  {
    "id": "p3-request",
    "slug": "p3-request",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-request.md",
    "sha256": "3e6971dda159e7bc5bda3eab2e969920691f9dcd413e567ef8f0655acf34286f",
    "chineseSha256": "cc02f3c0e6e77b1822e454267fc69348ad9e36cdf14b49299e1789beeb661a87",
    "figures": {}
  },
  {
    "id": "04-api-contract",
    "slug": "04-api-contract",
    "source": "book/adaptations/en/volume-one-revised-20261207/04-api-contract.md",
    "sha256": "cc40a55e9986c6c80250e2156965a900dab86a44168b656d68aaf6bf5465ea68",
    "chineseSha256": "1fc1da2e8c073643c532baa4993d2be5df9ce485a51aee5a83a8ef1d104acb25",
    "figures": {}
  },
  {
    "id": "p3-turn-page",
    "slug": "p3-turn-page",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-turn-page.md",
    "sha256": "f3cfc33450d34ccadc275cba495943b29c1a057728c5615eb882ca02233a5c5c",
    "chineseSha256": "a2d29f2e02b94ee5cab9937c9c880d12a16534e26c8168993d4c7b91cfb1ae69",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-turn-page/cursor-after-insert-en.svg",
        "sha256": "abfcd03d87c46f1329f1328f564d5981a9c9a9889651edb1765dad39492d9d17",
        "line": 9,
        "starts": "Another option is to send a cursor with the first page",
        "caption": "Figure 14-1. After E arrives, skipping two brings B back. Continuing from B gives C and D.",
        "alt": "Page one returns A and B from A, B, C and D. E is published at the front. Offset skips E and A, so page two repeats B and shows C. With the same authorised school, filters and sort order, continuing after B gives C and D. Courses that share a date use the course ID to fix their order. The cursor does not freeze the catalogue. Check access to School B again. Start on page one without the old cursor. If there is another page, follow the new cursor returned for School B."
      }
    ]
  },
  {
    "id": "p3-private-handout",
    "slug": "p3-private-handout",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-private-handout.md",
    "sha256": "c29bdd5228795151fe860cd343f23e78581201ee061894862730fee42cc47cb5",
    "chineseSha256": "f68184dbd0388988190373445f983795c91b8e967ea1a54bb02c7854426c3cb6",
    "figures": {},
    "overlays": [
      {
        "url": "/figures/p3-private-handout/same-title-handouts-en.svg",
        "sha256": "df62cfb4026edc74f423f1e48e323aa5a7c28794c5ed3ad15f79bd9c13c1a7e7",
        "line": 25,
        "starts": "Figure 15-1 puts the two handouts next to the three outcomes for School A’s Ms Wang after the handover.",
        "caption": "Figure 15-1. The handouts belong to different schools. After the handover the course is still on the timetable, a fresh download is refused and the local copy still opens offline.",
        "alt": "Each school has a handout called Lesson One. School A’s first page shows a camera strap and School B’s shows a nine-square grid. Once School A’s substitute teacher hands back the class, she can still see Saturday Photography on the timetable. The course page refuses a fresh download and directs her to the course office. The copy in Files on her tablet still opens offline."
      }
    ]
  },
  {
    "id": "p3-callback",
    "slug": "p3-callback",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-callback.md",
    "sha256": "eca22da9d9c57b7127e9dadf4c7496068003d91c1f58beba839d52757fbf3e26",
    "chineseSha256": "034911ab1f0195b2b0f18069a77338ebe0145ba8d687ee4ea691c201b7fd7a2a",
    "figures": {}
  },
  {
    "id": "p3-new-file",
    "slug": "p3-new-file",
    "source": "book/adaptations/en/volume-one-revised-20261207/p3-new-file.md",
    "sha256": "6e724c82f90dc583cc11191d99338e9fd9ff3f000a1eed02769b9399fb8ac07b",
    "chineseSha256": "d730fa381d4f2c1beaffaf9e4a405ca56e46fc3d2a227fdbce7b27a765a55e66",
    "figures": {}
  },
  {
    "id": "p4-derived",
    "slug": "p4-derived",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-derived.md",
    "sha256": "5fef179b5e547b4aa5385ae4f499118d1edc23a927d03b84f46982e2dea6613a",
    "chineseSha256": "4bc7da84557fa203e7763b58d49313b3c7b4510f76a7f7094d8b202bc5fe8aa3",
    "figures": {}
  },
  {
    "id": "p4-enrolment-events",
    "slug": "p4-enrolment-events",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-enrolment-events.md",
    "sha256": "a436f8378f792f7bb2cdd2576046035a6f9d5b22e5ac030e66c7659eeeb09a95",
    "chineseSha256": "16748703f44c017419e78ae5c24f02f41e7a333daaddb0df00bded14a6f71c86",
    "figures": {}
  },
  {
    "id": "p4-last-seat",
    "slug": "p4-last-seat",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-last-seat.md",
    "sha256": "cbbcfe6d079325b069b14dccff8100909b3c39a6aec90d8fc7f1750e65129c79",
    "chineseSha256": "5a04f8e2321ef28c79d3c08ebc50a03be08c6fecea8a422d963953262905d7aa",
    "figures": {}
  },
  {
    "id": "p4-roll-call",
    "slug": "p4-roll-call",
    "source": "book/adaptations/en/volume-one-revised-20261207/p4-roll-call.md",
    "sha256": "dccf357321fc9f6f20ae21d58de8a1f9937ff36ac68839a357060deb1fea2d48",
    "chineseSha256": "254738d8d46597d2f21d93b4f5b63d62d1ce9b22ff34fabbf2de9f86912b832e",
    "figures": {},
    "chineseLinks": {
      "./p5-receipt.md": "p5-receipt"
    }
  }
];
