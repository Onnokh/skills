// Injected into a page next to probe.js. Measures vertical rhythm the way
// Gridlover and Richard Rutter's "Compose to a vertical rhythm" set it up:
// the rhythm is the body line height (16, 20, 24 … on a 4px grid), every
// line height and every space between blocks is a whole number of rows, and
// each line of text fills one row. It draws the rows as clear lines, the
// 4px grid faint under them, the spaces between blocks as bands with their
// size, and outlines every line height, text line, space and box that
// misses.
//
//   window.__rhythm({ containers: 'main, aside', draw: true, panel: false })
//
// grid       the spacing grid. Default: --grid on :root, else 4. Off the grid
//            is an error (red).
// unit       the rhythm. Default: --rhythm on :root, else the body line
//            height, found on the page. On the grid but off the rhythm is a
//            rhythm miss (amber).
// text       "row" (default when the rhythm is the body line height, or the
//            grid itself for dense product UI: RHYTHM=4): each line box starts
//            on a row. "baseline": for a small unit (8) with every baseline on
//            a line.
// control    the step for control heights (buttons, fields, tags), which sit
//            inside a bar or row. Default: the grid (24, 28, 32, 36, 40).
// containers CSS selectors; each one is measured from its own top edge.
// panel      true adds a small live panel (grid and rhythm sliders, layer
//            toggles, the counts) that measures again on every change.
//
// Returns one entry per container: grid, unit, the text mode, the type
// pairs in use, the spaces in use, and the misses with their level ("grid"
// or "rhythm"). A miss is 2px or more off (the same 1px allowance as
// probe.js).
window.__rhythm = function (opts = {}) {
  const TOL = 1;
  const root = getComputedStyle(document.documentElement);
  const grid = +opts.grid || parseFloat(root.getPropertyValue("--grid")) || 4;
  const bodyLH = parseFloat(getComputedStyle(document.body).lineHeight);
  const unit = +opts.unit || parseFloat(root.getPropertyValue("--rhythm")) || (Number.isFinite(bodyLH) ? bodyLH : grid * 4);
  // How text is checked. "row" (Gridlover, Rutter's 24 ways article): the
  // rhythm is the body line height and every line box fills whole rows.
  // "baseline": a small unit (8) with every baseline on a line. Default:
  // "row" when the rhythm is the body line height or more, and when the
  // rhythm is the grid (dense product UI with mixed pairs such as 14/20 and
  // 12/16: every line box on the grid).
  const textMode = opts.text || (unit <= grid || (Number.isFinite(bodyLH) && unit >= bodyLH - TOL) ? "row" : "baseline");
  // Controls (buttons, fields, tags) sit inside a bar or a row and are
  // placed by it; their own height only keeps to the grid (36 is fine).
  const ctlStep = +opts.control || grid;
  // Padding inside a component may be half a row (Rutter's half-line), so a
  // list row is 12 + 24 + 24 + 12 = 72: its edges stay on whole rows, its
  // text sits on half rows. Spaces between blocks stay whole rows.
  // On a rhythm that is the grid itself, there is no half row.
  const half = opts.half === false || unit / 2 < grid ? unit : unit / 2;
  const draw = opts.draw !== false;
  const layers = Object.assign({ rhythm: true, grid: true, baselines: true, bands: true, misses: true }, opts.layers || {});

  document.querySelectorAll("[data-rhythm]").forEach((n) => n.remove());

  const sel =
    opts.containers ||
    'main, aside, [role="dialog"], [role="menu"], [data-slot="sheet-content"], [data-slot="dialog-content"]';
  let containers = [...new Set(document.querySelectorAll(sel))].filter((c) => {
    const r = c.getBoundingClientRect();
    return r.width > 120 && r.height > 24;
  });
  if (!containers.length) containers = [document.body];

  // Out of flow (a count badge on an icon button): not part of the rhythm.
  const floating = (el, c) => {
    for (let a = el; a && a !== c; a = a.parentElement) if (/absolute|fixed/.test(getComputedStyle(a).position)) return a;
    return null;
  };
  const ours = (el) => el.closest("[data-rhythm], [data-rhythm-panel], [data-gridline]");
  const shown = (el) => {
    const cs = getComputedStyle(el);
    return cs.display !== "none" && cs.visibility !== "hidden" && parseFloat(cs.opacity) > 0;
  };
  const clear = (c) => !c || /rgba\(0, 0, 0, 0\)|transparent/.test(c);
  const isBox = (el) => {
    const cs = getComputedStyle(el);
    const fill = !clear(cs.backgroundColor);
    const border = ["Left", "Right", "Top", "Bottom"].every(
      (s) => parseFloat(cs[`border${s}Width`]) > 0 && !clear(cs[`border${s}Color`]),
    );
    return fill || border || (cs.boxShadow && cs.boxShadow !== "none");
  };
  // Distance from v to the nearest rhythm line, and to the nearest grid line.
  const dist = (v, step) => {
    const m = ((v % step) + step) % step;
    return Math.min(m, step - m);
  };
  const off = (v) => dist(v, unit);
  const level = (v) => (dist(v, grid) > TOL ? "grid" : "rhythm");
  const r1 = (v) => Math.round(v * 10) / 10;
  // Identify elements by position only; never export labels or page text.
  const locator = (el) => {
    const parts = [];
    for (let node = el; node.parentElement; node = node.parentElement) {
      let index = 1;
      for (let sibling = node.previousElementSibling; sibling; sibling = sibling.previousElementSibling) index++;
      parts.push(`:nth-child(${index})`);
    }
    return [":root", ...parts.reverse()].join(" > ");
  };

  // Text inside a small box (a button, tag, field, badge) is centred in that
  // box, not set on the page's lines. Check the box instead of the text.
  const CONTROL = 'button, a, input, select, textarea, label, kbd, [role="button"], [role="tab"], [role="menuitem"], [role="option"]';
  const inControl = (el, c) => {
    for (let a = el; a && a !== c; a = a.parentElement) {
      const r = a.getBoundingClientRect();
      if (r.height <= 48 && (isBox(a) || a.matches(CONTROL))) return a;
    }
    return null;
  };
  // Text centred in a fixed bar (a top bar, a toolbar, a dock header) is
  // placed by the bar and shares its centre line with the bar's controls,
  // not by the lines. Only the text's own box or its parent can be the bar:
  // a list row with a title and a meta line is not one. 20px text in a 64px bar sits at 22.
  // Check the bar's height instead.
  const inBar = (el, c) => {
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 0;
    for (let a = el, i = 0; a && a !== c && i < 2; a = a.parentElement, i++) {
      const cs = getComputedStyle(a);
      const r = a.getBoundingClientRect();
      if (/flex|grid/.test(cs.display) && cs.alignItems === "center" && r.height <= 64 && r.height > lh + TOL && cs.flexDirection !== "column") return a;
    }
    return null;
  };

  // A block's rect where the layout put it: without a baseline shift
  // (position: relative; top: …), which moves the ink, not the space.
  const layoutRect = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const dy = cs.position === "relative" ? parseFloat(cs.top) || -parseFloat(cs.bottom) || 0 : 0;
    return { top: r.top - dy, bottom: r.bottom - dy, height: r.height };
  };

  const out = [];
  // Type sizes of text blocks (not controls), for the scale check.
  const sizes = new Map();
  for (const c of containers) {
    const cr = c.getBoundingClientRect();
    const origin = cr.top;
    const misses = [];
    const pairs = {};
    const spaces = {};
    const bands = [];
    const baselines = [];
    const miss = (kind, el, px, note) => misses.push({ kind, level: level(px), y: Math.round(el.getBoundingClientRect().top - origin), px: r1(px), off: r1(off(px)), item: locator(el), note, el });

    // 1. Type: every element that holds its own text.
    const seenControl = new Set();
    for (const el of c.querySelectorAll("*")) {
      if (ours(el) || !shown(el)) continue;
      const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own.length) continue;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const lh = cs.lineHeight === "normal" ? null : parseFloat(cs.lineHeight);
      const key = `${r1(fs)}/${lh === null ? "normal" : r1(lh)}`;
      pairs[key] = (pairs[key] || 0) + 1;
      if (lh === null) miss("line-height", el, 0, "normal: set a line height on the grid");
      else if (inControl(el, c) || floating(el, c)) {
        // Text in a control or a badge is placed by its box: its line
        // height only keeps to the grid.
        if (dist(lh, grid) > 0.01) miss("line-height", el, lh, `${r1(fs)}/${r1(lh)}`);
      } else if (off(lh) > 0.01) miss("line-height", el, lh, `${r1(fs)}/${r1(lh)}`);
      // An inline run (a bold word) shares its parent's line boxes.
      if (cs.display === "inline") continue;

      // Text blocks are checked by their baseline: that is what the eye
      // reads, not the line box. A 12/16 and a 14/24 line box can both start
      // on the rhythm while their baselines land 4px apart. Text in a control
      // or a bar is drawn (faint) but checked through the box height below.
      // A zero-size inline-block's top edge is the baseline of its line; the
      // next lines follow at the line height.
      const mark = document.createElement("rhythm-mark");
      mark.dataset.rhythm = "";
      mark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline;overflow:hidden";
      // A second mark aligned to the top of the line box gives the row.
      const topMark = document.createElement("rhythm-mark");
      topMark.style.cssText = "display:inline-block;width:0;height:0;vertical-align:top;overflow:hidden";
      // Wrap the text first, in an element no page selector matches: in a
      // flex or grid box a bare mark would be an item of its own.
      const wrap = document.createElement("rhythm-text");
      own[0].before(wrap);
      wrap.append(mark, topMark, own[0]);
      const base = mark.getBoundingClientRect().top - origin;
      const lineTop = topMark.getBoundingClientRect().top - origin;
      wrap.before(own[0]);
      wrap.remove();
      const tr = document.createRange();
      tr.selectNodeContents(el);
      const er = [...tr.getClientRects()].filter((q) => q.width > 0);
      const left = er.length ? Math.min(...er.map((q) => q.left)) : el.getBoundingClientRect().left;
      const right = er.length ? Math.max(...er.map((q) => q.right)) : el.getBoundingClientRect().right;
      const inner = el.getBoundingClientRect().height - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - parseFloat(cs.borderTopWidth) - parseFloat(cs.borderBottomWidth);
      const lines = lh ? Math.max(1, Math.round(inner / lh)) : 1;
      const placed = !!(inControl(el, c) || inBar(el, c) || floating(el, c));
      if (!inControl(el, c) && !floating(el, c) && !sizes.has(r1(fs))) sizes.set(r1(fs), el);
      if (textMode === "row") {
        if (!placed && dist(lineTop, half) > TOL) miss("text-row", el, lineTop, `${r1(fs)}/${lh === null ? "normal" : r1(lh)} line starts mid-row`);
      } else {
        for (let i = 0; i < lines; i++) baselines.push({ y: base + i * (lh || 0), left, width: right - left, on: off(base) <= TOL, placed, level: level(base) });
        if (!placed && off(base) > TOL) miss("baseline", el, base, `${r1(fs)}/${lh === null ? "normal" : r1(lh)} baseline ${r1(base)}`);
      }
      if (floating(el, c)) continue;

      const control = inControl(el, c);
      if (control) {
        if (!seenControl.has(control)) {
          seenControl.add(control);
          const h = control.getBoundingClientRect().height;
          if (dist(h, ctlStep) > TOL)
            misses.push({ kind: "control-height", level: level(h), y: Math.round(control.getBoundingClientRect().top - origin), px: r1(h), off: r1(dist(h, ctlStep)), item: locator(control), note: `height off the ${ctlStep}px control step`, el: control });
        }
        continue;
      }
      const bar = inBar(el, c);
      if (bar) {
        if (!seenControl.has(bar)) {
          seenControl.add(bar);
          const h = bar.getBoundingClientRect().height;
          if (off(h) > TOL) miss("bar-height", bar, h, "bar height off the rhythm");
        }
        continue;
      }
    }

    // 2. Spaces: the vertical gaps between stacked blocks, and the padding
    //    above the first and below the last block (Gridlover's blue bands).
    const band = (top, bottom, parent, padding) => {
      const h = bottom - top;
      if (h < 0.5) return;
      const px = r1(h);
      spaces[px] = (spaces[px] || 0) + 1;
      const pr = parent.getBoundingClientRect();
      const step = padding ? half : unit;
      const on = dist(h, step) <= TOL;
      bands.push({ top: top - origin, h, left: pr.left, width: pr.width, on, level: level(h) });
      if (!on) misses.push({ kind: padding ? "padding" : "space", level: level(h), y: Math.round(top - origin), px, off: r1(off(h)), item: locator(parent), note: "space off the rhythm", el: parent });
    };
    for (const p of [c, ...c.querySelectorAll("*")]) {
      if (ours(p) || !shown(p)) continue;
      const pr = p.getBoundingClientRect();
      if (pr.width < 120 || pr.height < 8) continue;
      const kids = [...p.children].filter((k) => {
        if (ours(k) || !shown(k) || k.getBoundingClientRect().height <= 0) return false;
        const ks = getComputedStyle(k);
        // Inline runs and line breaks are part of a line, not blocks.
        return ks.position !== "absolute" && ks.position !== "fixed" && ks.display !== "inline" && k.tagName !== "BR";
      });
      if (kids.length < 1) continue;
      const rects = kids.map(layoutRect);
      // Only a vertical stack: each block starts at or below the previous one's end.
      const stacked = rects.every((r, i) => i === 0 || r.top >= rects[i - 1].bottom - 0.5);
      if (!stacked) continue;
      const cs = getComputedStyle(p);
      const innerTop = pr.top + parseFloat(cs.borderTopWidth);
      const innerBottom = pr.bottom - parseFloat(cs.borderBottomWidth);
      if (parseFloat(cs.paddingTop) > 0) band(innerTop, rects[0].top, p, true);
      for (let i = 1; i < rects.length; i++) band(rects[i - 1].bottom, rects[i].top, p);
      if (parseFloat(cs.paddingBottom) > 0) band(rects[rects.length - 1].bottom, innerBottom, p, true);
    }

    // 3. Blocks: wide boxes (panels, cards, rows) start and end on the grid.
    for (const el of c.querySelectorAll("*")) {
      if (ours(el) || !shown(el) || !isBox(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < cr.width * 0.4 || r.height <= 48) continue;
      if (off(r.top - origin) > TOL) miss("block-edge", el, r.top - origin, "top off the rhythm");
      else if (off(r.height) > TOL) miss("block-edge", el, r.height, "height off the rhythm");
    }

    // One miss per element and kind.
    const seen = new Set();
    const uniq = misses.filter((m) => {
      const k = `${m.kind}|${m.y}|${m.item}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });

    const name = locator(c);
    const sortCount = (o) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k}×${n}`);
    out.push({
      container: name,
      top: Math.round(origin),
      h: Math.round(cr.height),
      grid,
      unit,
      text: textMode,
      pairs: sortCount(pairs),
      spaces: sortCount(spaces),
      misses: uniq.map(({ el, ...m }) => m),
    });

    if (!draw) continue;
    const add = (style) => {
      const d = document.createElement("div");
      d.dataset.rhythm = "";
      Object.assign(d.style, { position: "fixed", pointerEvents: "none", zIndex: 2147483645, ...style });
      document.body.appendChild(d);
      return d;
    };
    // The rhythm the way Gridlover shows it: a clear line on every rhythm
    // row. The spacing grid underneath is barely visible, so the rhythm
    // reads first.
    const lines = [];
    if (layers.rhythm)
      lines.push(`repeating-linear-gradient(to bottom, rgba(90,170,255,.75) 0 1px, transparent 1px ${unit}px)`);
    // Half rows, faint: where padded text (12 + 24 + 24 + 12) sits.
    if (layers.rhythm && half < unit)
      lines.push(`repeating-linear-gradient(to bottom, transparent 0 ${half}px, rgba(90,170,255,.28) ${half}px ${half + 1}px, transparent ${half + 1}px ${unit}px)`);
    if (layers.grid && grid !== unit)
      lines.push(`repeating-linear-gradient(to bottom, rgba(255,255,255,.05) 0 1px, transparent 1px ${grid}px)`);
    if (lines.length)
      add({
        left: `${cr.left}px`,
        top: `${cr.top}px`,
        width: `${cr.width}px`,
        height: `${cr.height}px`,
        backgroundImage: lines.join(","),
      });
    if (layers.baselines)
      for (const b of baselines)
        add({
          left: `${b.left}px`,
          top: `${origin + b.y - 1}px`,
          width: `${b.width}px`,
          height: "1px",
          background: b.placed ? "rgba(255,255,255,.35)" : b.on ? "rgba(80,230,150,.95)" : b.level === "grid" ? "rgba(255,80,80,.95)" : "rgba(255,190,60,.95)",
        });
    if (layers.bands)
      for (const b of bands) {
        const d = add({
          left: `${b.left}px`,
          top: `${origin + b.top}px`,
          width: `${b.width}px`,
          height: `${b.h}px`,
          background: b.on ? "rgba(90,160,255,.22)" : b.level === "grid" ? "rgba(255,80,80,.3)" : "rgba(255,190,60,.28)",
          font: "500 10px/12px ui-monospace, monospace",
          color: b.on ? "rgb(150,200,255)" : b.level === "grid" ? "rgb(255,140,140)" : "rgb(255,210,120)",
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-end",
          paddingRight: "4px",
          overflow: "hidden",
        });
        if (b.h >= 10) d.textContent = r1(b.h);
      }
    if (layers.misses)
      for (const m of uniq) {
        if (m.kind === "space") continue;
        const r = m.el.getBoundingClientRect();
        add({ left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, outline: m.level === "grid" ? "1px dashed rgba(255,80,80,.95)" : "1px dashed rgba(255,190,60,.9)" });
      }
  }

  // Type scale (Gridlover, Tim Brown's "More meaningful typography"): every
  // size is the body size times one ratio, rounded. Find the ratio that
  // fits the sizes in use best and report the sizes off it.
  const body = parseFloat(getComputedStyle(document.body).fontSize);
  const RATIOS = { "minor second": 1.067, "major second": 1.125, "minor third": 1.2, "major third": 1.25, "perfect fourth": 1.333, "augmented fourth": 1.414, "perfect fifth": 1.5, "golden": 1.618 };
  const fit = (ratio) =>
    [...sizes.keys()].sort((a, b) => a - b).map((size) => {
      const step = Math.round(Math.log(size / body) / Math.log(ratio));
      const expected = body * ratio ** step;
      return { size, step, expected: r1(expected), off: r1(Math.abs(size - expected)) };
    });
  const forced = opts.scale && (RATIOS[opts.scale] || +opts.scale);
  // A scale fits when no two sizes share a step, no size skips more than
  // one step (a small ratio has a step near any size), and every size is
  // within 0.6px of its step. Prefer the largest ratio that fits; else the
  // one with the fewest sizes off it.
  const tried = Object.entries(forced ? { chosen: forced } : RATIOS).map(([name, ratio]) => {
    const steps = fit(ratio);
    const gapsOk = steps.every((x, i) => i === 0 || (x.step > steps[i - 1].step && x.step - steps[i - 1].step <= 2));
    const offCount = steps.filter((x) => x.off > 0.6).length;
    const worst = Math.max(0, ...steps.map((x) => x.off));
    return { name, ratio, steps, gapsOk, offCount, worst };
  });
  const fitting = tried.filter((t) => t.gapsOk && t.offCount === 0).sort((a, b) => b.ratio - a.ratio);
  const best = fitting[0] || tried.sort((a, b) => b.gapsOk - a.gapsOk || a.offCount - b.offCount || a.worst - b.worst)[0];
  const scale = best && { body, name: best.name, ratio: best.ratio, steps: best.steps, off: best.steps.filter((x) => x.off > 0.6) };
  for (const o of out) {
    o.scale = scale;
    for (const x of scale?.off || []) {
      const el = sizes.get(x.size);
      if (el && o.container && el.isConnected) o.misses.push({ kind: "scale", level: "rhythm", y: 0, px: x.size, off: x.off, item: locator(el), note: `${x.size}px is off the ${scale.name} scale (${x.expected}px)` });
    }
    break;
  }
  if (opts.panel) panel({ grid, unit, layers, containers: opts.containers }, out);
  return out;

  // A small live panel, like Gridlover's top bar: change the grid or the
  // rhythm and the page is measured again.
  function panel(state, result) {
    let p = document.querySelector("[data-rhythm-panel]");
    if (!p) {
      p = document.createElement("div");
      p.dataset.rhythmPanel = "";
      Object.assign(p.style, {
        position: "fixed", right: "12px", bottom: "12px", zIndex: 2147483647, width: "240px",
        padding: "12px", background: "rgba(10,14,22,.94)", color: "#dfe8f5", border: "1px solid rgba(90,170,255,.5)",
        font: "12px/16px ui-sans-serif, system-ui, sans-serif", display: "grid", gap: "8px",
      });
      document.body.appendChild(p);
    }
    const all = result.flatMap((c) => c.misses);
    const nGrid = all.filter((m) => m.level === "grid").length;
    const nRhythm = all.length - nGrid;
    const pairs = [...new Set(result.flatMap((c) => c.pairs.map((s) => s.split("×")[0])))];
    const spaces = [...new Set(result.flatMap((c) => c.spaces.map((s) => s.split("×")[0])))].sort((a, b) => a - b);
    const row = (lab, name, min, max, val) =>
      `<label style="display:grid;grid-template-columns:56px 1fr 28px;align-items:center;gap:8px">${lab}<input type="range" data-k="${name}" min="${min}" max="${max}" step="${name === "unit" ? 4 : 1}" value="${val}"><b>${val}</b></label>`;
    const tog = (k) => `<label style="display:flex;gap:4px;align-items:center"><input type="checkbox" data-t="${k}" ${state.layers[k] ? "checked" : ""}>${k}</label>`;
    p.innerHTML =
      `<b style="font-weight:600">Vertical rhythm</b>` +
      row("Grid", "grid", 2, 16, state.grid) +
      row("Rhythm", "unit", 8, 48, state.unit) +
      `<div style="display:flex;gap:12px">${tog("rhythm")}${tog("grid")}${tog("baselines")}${tog("bands")}${tog("misses")}</div>` +
      `<div style="color:${nGrid ? "#ff9a9a" : "#9fe0b0"}">${nGrid} off the grid</div>` +
      `<div style="color:${nRhythm ? "#ffd27a" : "#9fe0b0"}">${nRhythm} off the rhythm</div>` +
      `<div style="opacity:.75">Type: ${pairs.join(", ")}</div>` +
      `<div style="opacity:.75">Spaces: ${spaces.join(", ")}</div>`;
    const again = () => {
      const grid = +p.querySelector('[data-k="grid"]').value;
      const unit = +p.querySelector('[data-k="unit"]').value;
      const layers = {};
      p.querySelectorAll("[data-t]").forEach((i) => (layers[i.dataset.t] = i.checked));
      window.__rhythm({ grid, unit, layers, containers: state.containers, panel: true });
    };
    p.querySelectorAll("input").forEach((i) => i.addEventListener("input", again));
  }
};
