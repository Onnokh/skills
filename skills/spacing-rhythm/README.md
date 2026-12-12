# Spacing rhythm

Keep form labels close to their fields.

```sh
npx skills add Onnokh/skills -s spacing-rhythm
```

## Illustrated example

| Before | After |
| --- | --- |
| ![The gap below Street is larger than the gap between the first field and City. It is hard to tell which field belongs to City.](before.svg) | ![Use 8 px from each label to its field and 16 px between groups. Give labels a 20 px line height and fields a minimum height of 40 px.](after.svg) |

Use 8 px from each label to its field and 16 px between groups. Give labels a 20 px line height and fields a minimum height of 40 px.

## Try it

> Build a delivery address form with Street and City fields. Use 17 Alder Street and Portland as sample values.

Then ask for a revision.

> Use the spacing-rhythm skill. Use a 4 px spacing scale. Keep labels closer to their own fields than to the previous input. Show the CSS for both gaps.

Double the label length and zoom in. A wrapped label should push its own field down while the group gap stays the same.

[Read the skill](SKILL.md) · [Install all three](../../README.md#three-design-skills) · [Compare with real references in Conjure](https://conjure.design/guides/spacing-rhythm?utm_source=github&utm_medium=readme&utm_campaign=spacing-rhythm)
