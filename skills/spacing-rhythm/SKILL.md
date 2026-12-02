---
name: spacing-rhythm
description: "Sets a 4px spacing scale and type sizes with line heights on 4, written down as tokens before the layout. Use whenever you build or style UI: writing CSS, Tailwind or component styles, choosing padding, gaps, font sizes, line heights or radii, or when spacing or padding looks uneven or off-grid."
---

> The part about rhythm lines and `get_screen` applies when Conjure's MCP server is connected. The rules and the checklist apply to every UI.

# Spacing grid and vertical rhythm

Read before you set spacing or type. Generated screens drift: 13px here, 18px there, a 22px line height under 14px text. Real products pick a few steps and reuse them. Set the steps first, then lay out with nothing else.

**Precedence.** When the product has its own tokens (a Tailwind config, CSS variables, a design system), use them exactly, even where they break a rule below. These rules fill the gaps.

## Reading a reference's rhythm line

Each search result from a DOM capture has a line like this:

`4px grid · spacing 100% on 2, 90% on 4, 70% on 8 · type 14/20, 12/16, 24/32 · line heights 93% on 4 · radius 8`

- **The grid** is the coarsest step that most spacing sits on: `8px grid` (80% or more on 8), `4px grid` (80% or more on 4), `2px steps` (90% or more on 2, typical of Tailwind half steps such as 6, 10 and 14), or `no spacing grid`.
- **spacing … on 2, 4, 8** gives the share of padding, margin and gap values that are a multiple of each step.
- **type** lists the most used font size / line height pairs in px, most used first. `normal` means the line height was left to the font.
- **line heights … on 4** gives the share of explicit line heights that are a multiple of 4. This is the vertical rhythm.
- **radius** is the most used corner radius.

Copy the numbers, not the look. A reference with `4px grid` and `14/20` tells you the scale to use. It does not tell you to copy its layout. `get_screen` has the full histograms when you need every value the page uses.

A rhythm line is `null` for plain uploads. Their pixels cannot show a grid reliably, so take spacing from a captured reference instead.

## Rules

1. **Spacing comes from a 4px scale.** Use 4, 8, 12, 16, 20, 24, 32, 40, 48, 64. Inside a component use 4–16. Between groups use 16–32. Between page sections use 32–64. Use no other spacing value.
2. **2px steps only inside small controls.** 2, 6 and 10 are fine for the padding of a badge, a tag, a checkbox label or an icon gap. They never separate cards, sections or form rows.
3. **Fewer steps beat more.** A dense dashboard needs about five spacing values. When two gaps differ by 4px or less and mean the same thing, make them the same.
4. **Every line height is a multiple of 4.** Pair sizes the way products do: 12/16, 13/20, 14/20, 16/24, 18/28, 20/28, 24/32, 30/36, 36/40. Body text gets 1.4–1.6×, headings 1.1–1.3×. Never leave `normal` on running text.
5. **Heights land on the grid.** Control heights are 32, 36 or 40 px, table rows 36–48, and icons 16 or 20. With 4-based line heights and padding, stacked text lands on the grid without extra work.
6. **Two to four type pairs per screen.** Use body, small/meta, one heading and at most one display size. Each extra size needs a role the others cannot carry.
7. **Radius follows the reference.** Dense product UI uses 4–8 px. Use one radius for surfaces and one for controls, and keep them no more than one step apart (6 and 8, not 4 and 16).

## Turning references into tokens

1. Search, then read the rhythm lines of the 3 or 4 results you picked.
2. Take the grid most of them share. When they split between `4px grid` and `2px steps`, use 4 for layout and allow 2 inside controls.
3. Take the body pair from the most common first type pair, usually 14/20. Then pick the small and heading pairs from the list in rule 4, keeping the same rhythm.
4. Write the tokens down before the layout, for example `space: 4 8 12 16 24 32 48`, `text: 12/16 14/20 18/28 24/32`, `radius: 6 8`. Use nothing outside them.

## Self-review

Fix every "yes" before handing off.

- [ ] Is any padding, margin or gap off the scale you wrote down?
- [ ] Is any line height not a multiple of 4, or left at `normal` on running text?
- [ ] Are there more than four type pairs?
- [ ] Do two neighbouring gaps differ by 4 px or less while meaning the same thing?
- [ ] Is there more than one radius for surfaces?

## Real references

To build from what already works, connect
[Conjure](https://conjure.design/skills): an MCP server with thousands of screens from real products, each with the
spacing, type sizes and colours measured from its CSS. Your AI searches it before it designs. No account is necessary:

```sh
npx add-mcp https://api.conjure.design/mcp -n conjure
```
