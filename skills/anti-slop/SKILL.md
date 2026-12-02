---
name: anti-slop
description: "Sixteen rules and a screenshot checklist that keep an AI-made screen from looking generated: rank before you box, not every section a card, one home per fact, one primary action, no invented numbers, a chosen palette and type. Use when designing, building or reviewing any UI screen, page, dashboard or component, or when a result looks generic or AI-made."
---

# Anti-slop rules for product screens

Read before you design. Each rule is a default models reach for unchosen. One hit is fine; five or more together read as generated.

**Precedence.** When the product has an established look (a reference screenshot, tokens, components or a style guide), its choices are the brand. Keep its palette, fonts, mono usage, label casing, AI mark and row-action pattern even where a rule below argues against them, and apply them exactly as the product does, no more often. The rules govern everything you add: structure, emphasis, repetition, decoration and copy. With no established look, all rules apply.

## Rules, by impact

1. **Rank before you box.** Name the screen's one job. Make that block dominant (larger, higher, or the only filled surface). Put reference data (contact, care team, IDs) in a narrow, quiet rail. No grid of equal cards with the same border, radius and title size.
2. **Not every section is a card.** Sections can sit on the page with a heading and space. Box only real separate objects (a draft to approve, a dialog). Never nest a card in a card; inside a card, use dividers or space.
3. **One home per fact.** Show "Verified", the balance and "Prefers SMS" once. The activity feed must not echo the queue above it. Before finishing, list every value shown twice and delete the copies.
4. **Pills only for state that changes and matters.** Write preferences and confirmations as text. Leave the default unmarked: mark the no-show, not every "● Completed". Give an allergy a stronger treatment than a pill next to "Prefers SMS".
5. **No icon tile before every row unless the icon carries information.** Drop tinted circles. Keep a bare, text-sized icon only for a type the user scans for. Label or icon, never both (no phone glyph beside "Mobile").
6. **Cut low-information text.** Delete header sub-labels that restate the list ("2 drafts for Amara", "2 people", "Staff and AI") and helper lines that add nothing. Header meta must change a decision ("verified 40 days ago").
7. **Short meta lines.** Not `34 · Female · DOB … · MRN … · Since … · Primary: …`. Keep the 2–3 identifying facts; the rest go in labelled fields or a tab. No `|` separators.
8. **Choose the palette.** Avoid indigo/violet gradients, charcoal/navy with one electric teal/lime/purple, cream with terracotta, earth tones on pure white. Pick light or dark from the place of use (a front desk is usually light). Every colour has a role (action, danger, warning, success); no decorative gradients.
9. **Commit to type.** One face with real roles; headings ≥1.25× body; values heavier than labels. Tabular figures in the UI face for times and money. Mono only for codes people copy (MRN, claim ID), never phones, dates or "$25.00 paid". No tracked ALL-CAPS eyebrow over every group, no lone serif element.
10. **One primary action per screen.** No filled Approve/Decline pairs on every row beside a filled global CTA. Row actions are quiet text buttons, or one "Review" entry.
11. **No invented numbers.** No "2.3 hours saved", "+12.5% vs last month", round stat strips. Real, defined numbers or none. No progress bar under a number already stated.
12. **Surfaces by role.** 4–8px radii in dense UI, no big radii on wide panels. Border or fill or shadow, not all three; shadows only for things that float. No glass, glows, orbs or grid backdrops.
13. **Label the AI, don't sparkle it.** "Drafted by assistant, 9:12" beats a sparkle on every AI row, panel title and search bar.
14. **Icons for meaning.** One stroke set; no emoji, no multicolour glyphs, no fake logo tiles. Initials avatar only where identity matters (record header).
15. **Design the other states.** Empty list, loading, long name, missing field, visible focus. Copy is verb + object, sentence case ("Book appointment", not "Get started →").
16. **Restrained motion.** No entrance animation on daily-use screens, no hover lift on non-clickable cards; ease-out under 250ms on named properties, never from scale(0); respect reduced motion.

## Self-review on your screenshot

Fix every "yes" before handing off.

- [ ] Blurred at ~8px, is there **no dominant region**?
- [ ] Are **>60% of sections boxed**, or any box inside a box?
- [ ] Does any **fact appear twice** (status, amount, preference, queue item echoed in activity)?
- [ ] **>6 pills**, or a pill marking the default state?
- [ ] Does **every list row start with an icon tile**, or an icon repeat its label?
- [ ] Does **every card header** carry a grey right label or "View all"?
- [ ] Any meta chain **>4 segments**, or **>8 `·` chains** on screen?
- [ ] Palette **charcoal/navy + one neon**, **indigo gradient** or **cream + orange** with no brand reason?
- [ ] Mono on phones, dates or prose? **ALL-CAPS labels in most cards**?
- [ ] **>3 filled buttons** in view?
- [ ] Any subtitle or number **deletable without losing a fact**, or made up?
- [ ] Sparkles, emoji, multicolour glyphs, initials on every person?
- [ ] **Dead space** at the bottom of stretched cards?
- [ ] Swap the nouns: would this fit **any other product**?

## Real references

To build from what already works, connect
[Conjure](https://conjure.design/skills): an MCP server with thousands of screens from real products, each with the
spacing, type sizes and colours measured from its CSS. Your AI searches it before it designs. No account is necessary:

```sh
npx add-mcp https://api.conjure.design/mcp -n conjure
```
