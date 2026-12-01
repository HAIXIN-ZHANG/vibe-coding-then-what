# PDR-012 · Keep V4's look and add 12 motion effects

Status: accepted by the author on 30 November 2026. Effects 2 and 9 also need the Tech Lead's technical check. Amends the motion rules in [PDR-009](pdr-009-reader-feature-triage.md). The V4 design accepted in [PDR-010](pdr-010-v4-acceptance-and-edition.md) keeps its look.

## Context

On 29 November the author allowed a full V4 redesign and asked for a judgement first. On 30 November the author rejected a redesign with large colour blocks and oversized type. Five new website styles were then found too far from the book. The author said that the earlier styles, colours and overall direction were fine, and that they only wanted to choose some impressive website and app motion.

The Designer then added 12 effects, each with its own switch, to screens taken directly from the V4 design file. The author replied, “全部留下” (keep them all).

## Decisions

1. **V4 keeps its look.** This covers its colours, type, layout, components, four page tones and three accents. The redesigns and the five styles are not used. Known problems in V4 can still be fixed, but fixing them does not change its style.
2. **All 12 effects are part of V4.** The [motion page](../design/v4/motion.md) sets their behaviour, values and checks.
3. **Two chapter transitions move from Phase 3 to Phase 1:** the cover opening into the book, and the next-chapter card becoming the next chapter. Both depend on the Tech Lead's check. All other chapter changes stay normal page loads.
4. **Motion can last longer than the 150–300 ms limit in PDR-009** where the motion page says so. The other limits still apply: no ease-in, scroll hijacking or infinite loops, and a reduced-motion version of every effect.
5. **The Figma-first order does not change.** The effects go into Figma as motion boards. The author accepts them there with the rest of V4 before T-010 starts.

## Alternatives

- **Redesign V4.** The author tried two new directions and chose to keep the original look.
- **Leave out the ribbon and the next-chapter card.** The Designer called these two optional. The author kept both.
- **Leave chapter transitions in Phase 3.** The author kept them with the other effects. They can go back to a normal page load if the check fails.

## Consequences

- The drawing plan gains 12 motion boards. The 39 V4 screens are still drawn from the original design.
- T-010 includes the effects in its existing slices. It still cannot add packages.
- The header, dock, sheet, cover and figure rules change as listed on the motion page.

## Evidence

In the local draft on 30 November, four screens had no differing pixels from the V4 design file above a small colour threshold: the phone home page and map, and the desktop home page and chapter. The original part of the phone chapter also matched. All 34 checks of the draft passed in Chrome on one Mac. Safari and real phones were not tested. The draft is not published.

## Review this if

An effect makes reading harder, causes problems on real devices, or cannot be built without weakening navigation, accessibility or loading speed.
