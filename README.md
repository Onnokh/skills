# Skills

Personal agent skills.

## Install

```sh
# all skills
npx skills add Onnokh/skills

# a single skill
npx skills add Onnokh/skills --skill <skill-name>
```

## Three design skills

Install the three together in your project.

```sh
npx skills add Onnokh/skills -s anti-slop -s spacing-rhythm -s clean-copy
```

- [Anti-slop](skills/anti-slop/README.md) — Give an invoice list one primary action.
- [Spacing rhythm](skills/spacing-rhythm/README.md) — Keep form labels close to their fields.
- [Clean copy](skills/clean-copy/README.md) — Name the consequence in a confirmation dialog.

Each example includes a before and after illustration, a prompt and a way to check the result. The skills work on their own. [Conjure](https://conjure.design/skills?utm_source=github&utm_medium=readme&utm_campaign=skills) adds optional reference screens and measurements.

## Reference

- **[design](skills/design)** — Design new screens, flows and components, or review existing ones, with the `better-*` skills from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) for accessibility, layout, writing, typography, color and UI polish, set spacing with `spacing-rhythm`, avoid the generated look with `anti-slop`, and align edges and the vertical rhythm with `gridlines`.
- **[animation](skills/animation)** — A router for [Emil Kowalski's animation skills](https://github.com/emilkowalski/skills): build, review, audit, choreograph, gestures, performance and more, on top of his design engineering philosophy.
- **[effect-patterns](skills/effect-patterns)** — Effect-TS conventions for services, layers, schemas, errors, config, retries, caching, streams and HTTP clients.
- **[plan-implementation](skills/plan-implementation)** — Gather the current state from the issue tracker and local repositories, then give an ordered plan and wait for go before any work starts.
- **[rankstas-paradise](skills/rankstas-paradise)** — Query and update SEO plans, keyword demand and Search Console results for Sleevy, Missingmounts, Printfeest and Shadertown via the Ranksta's Paradise MCP.
- **[browse](skills/browse)** — Do browser work (open, read, click, fill in pages) in your own logged-in browser with [browse](https://github.com/anomalyco/browse).
- **[computer](skills/computer)** — Control native desktop apps on macOS or Windows through their accessibility tree with the `agent-desktop` MCP or CLI.
- **[anti-slop](skills/anti-slop)** — Sixteen rules and a screenshot checklist that keep an AI-made screen from looking generated: one dominant block, not every section a card, one primary action, no invented numbers. From [Conjure](https://conjure.design/skills).
- **[spacing-rhythm](skills/spacing-rhythm)** — A 4px spacing scale, type sizes with line heights on 4 (whole rows of the body line height on text-heavy pages), and the edge lines every container keeps, written down as tokens before the layout. From [Conjure](https://conjure.design/skills).
- **[gridlines](skills/gridlines)** — Draw guide lines on an interface and fix every item that misses its line: shared horizontal edges, and (like [Gridlover](https://gridlover.net)) a vertical rhythm with line heights, spaces and heights on one unit. Headless audit with Playwright or a live panel. Forked from [pritamux/gridlines](https://github.com/pritamux/gridlines).
- **[clean-copy](skills/clean-copy)** — Remove interface copy that must not be there: captions that repeat a label, hints about problems the user does not have, and warnings left from bugs that are fixed. From [Conjure](https://conjure.design/skills).

## Design and animation

`design` and `animation` are routers. They load other skills, so install those
too. One command installs all of them, globally, for every detected agent:

```sh
npx skills add jakubkrehel/skills -g -y \
  -s better-accessibility -s better-layout -s better-writing \
  -s better-typography -s better-colors -s better-ui && \
npx skills add emilkowalski/skills -g -y \
  -s animate -s choreograph -s gestures -s animation-performance \
  -s review-animations -s improve-animations \
  -s find-animation-opportunities -s remove-animations \
  -s animation-vocabulary && \
npx skills add Onnokh/skills -g -y -s design -s animation -s clean-copy -s anti-slop -s spacing-rhythm -s gridlines
```

| Router | Based on | Loads |
| --- | --- | --- |
| `design` | `better-interface` from [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | the six `better-*` skills, `clean-copy`, `anti-slop`, `spacing-rhythm` and `gridlines` |
| `animation` | `emil-design-eng` from [emilkowalski/skills](https://github.com/emilkowalski/skills) | the nine animation skills; Emil's full philosophy is in `PHILOSOPHY.md` |

Both are MIT-licensed; each folder keeps the original `LICENSE`.

## Conjure design skills

`anti-slop`, `spacing-rhythm` and `clean-copy` are the three design guides that the
[Conjure](https://conjure.design/skills) MCP server gives an AI tool with its first
search. To install only these three:

```sh
npx skills add Onnokh/skills -s anti-slop -s spacing-rhythm -s clean-copy
```

The skills say what to avoid and which steps to use. Conjure adds real screens to
build from, with their measured spacing, type sizes and colours:
`npx add-mcp https://api.conjure.design/mcp -n conjure`.

