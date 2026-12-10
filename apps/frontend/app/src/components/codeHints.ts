import { EditorState, Range, StateEffect, StateField, Text } from "@codemirror/state";
import {
  closeHoverTooltips,
  Decoration,
  DecorationSet,
  EditorView,
  hoverTooltip,
  showTooltip,
  Tooltip,
  ViewPlugin,
  ViewUpdate,
  WidgetType,
} from "@codemirror/view";

// Something in the code to explain on hover. In `text`, wrap code in backticks and key
// words in **double stars** to style them.
//
// - Plain hint: every place `code` appears gets a dotted underline; hovering it shows `text`.
// - Block hint (`block` set): the line that contains `code` plus all the lines indented under
//   it (a function body, a loop body, ...) get a bar down the left side, and the first line
//   gets a small label such as "ⓘ function". Hovering the label, or any part of the block
//   that has no plain hint of its own, shows `text`.
// - Body hint (`body: true`): how to write the code that replaces `code` (a placeholder line such
//   as `raise NotImplementedError(...)`). It gets no underline; its text is added to the hint of
//   the block it sits in (the function), so it stays there after the student deletes that line.
//   With no block around it, it acts as a plain hint.
export type CodeHint = { code: string; text: string; block?: string; body?: boolean };

type HintRange = { from: number; to: number; text: string };
type BlockRange = HintRange & {
  hint: CodeHint;
  label: string;
  firstLine: number;
  lastLine: number;
  headerEnd: number;
};

function findTokenHints(doc: string, hints: CodeHint[]): HintRange[] {
  const ranges: HintRange[] = [];
  for (const hint of hints) {
    if (!hint.code || hint.block) continue;
    let at = doc.indexOf(hint.code);
    while (at !== -1) {
      ranges.push({ from: at, to: at + hint.code.length, text: hint.text });
      at = doc.indexOf(hint.code, at + hint.code.length);
    }
  }
  // Marks must not overlap; drop any range that overlaps an earlier one.
  ranges.sort((a, b) => a.from - b.from || b.to - a.to);
  const kept: HintRange[] = [];
  for (const range of ranges) {
    if (kept.length === 0 || range.from >= kept[kept.length - 1].to) kept.push(range);
  }
  return kept;
}

function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

function findBlockHints(doc: Text, hints: CodeHint[]): BlockRange[] {
  const text = doc.toString();
  const blocks: BlockRange[] = [];
  for (const hint of hints) {
    if (!hint.code || !hint.block) continue;
    let at = text.indexOf(hint.code);
    while (at !== -1) {
      const first = doc.lineAt(at);
      const indent = indentOf(first.text);
      // The block runs on while lines are indented deeper than its first line; blank lines
      // inside it count, blank lines after it don't.
      let last = first.number;
      for (let n = first.number + 1; n <= doc.lines; n++) {
        const line = doc.line(n).text;
        if (line.trim() === "") continue;
        if (indentOf(line) <= indent) break;
        last = n;
      }
      blocks.push({
        hint,
        from: first.from,
        to: doc.line(last).to,
        text: hint.text,
        label: hint.block,
        firstLine: first.number,
        lastLine: last,
        headerEnd: first.to,
      });
      at = text.indexOf(hint.code, first.to);
    }
  }
  return blocks;
}

// Folds each body hint into the block hint around it, using the STARTER code (the editor may
// already hold the student's own code, with the placeholder line gone). Returns hints with no
// body hints left: each one is merged into its block, or kept as a plain hint if no block is
// around it in the starter code.
export function placeBodyHints(starter: string, hints: CodeHint[]): CodeHint[] {
  const doc = Text.of(starter.split(/\r?\n/));
  const text = doc.toString();
  const blocks = findBlockHints(doc, hints);
  const extra = new Map<CodeHint, string[]>();
  const loose: CodeHint[] = [];
  for (const hint of hints) {
    if (!hint.body || hint.block) continue;
    const at = text.indexOf(hint.code);
    const owner =
      at === -1
        ? undefined
        : blocks.filter((b) => at >= b.from && at <= b.to).sort((a, b) => a.to - a.from - (b.to - b.from))[0];
    if (owner) extra.set(owner.hint, [...(extra.get(owner.hint) ?? []), hint.text]);
    else loose.push({ code: hint.code, text: hint.text });
  }
  return [
    ...hints
      .filter((hint) => !hint.body)
      .map((hint) => {
        const more = extra.get(hint);
        return more ? { ...hint, text: [hint.text, ...more].join("\n\n") } : hint;
      }),
    ...loose,
  ];
}

class BlockBadge extends WidgetType {
  constructor(readonly label: string) {
    super();
  }

  eq(other: BlockBadge) {
    return other.label === this.label;
  }

  toDOM() {
    const badge = document.createElement("span");
    badge.className = "cm-codeBlockBadge";
    badge.textContent = `ⓘ ${this.label}`;
    return badge;
  }
}

const hintMark = Decoration.mark({ class: "cm-codeHint" });
const depthLine = [1, 2, 3].map((depth) => Decoration.line({ class: `cm-codeBlockDepth${depth}` }));

// Hint text may wrap code in `backticks` and key words in **double stars**; those parts are
// styled. Built with DOM nodes (not innerHTML) so the text is never parsed as HTML.
function renderHintText(dom: HTMLElement, text: string) {
  for (const part of text.split(/(`[^`]+`|\*\*[^*]+\*\*)/)) {
    if (!part) continue;
    if (part.startsWith("`") && part.endsWith("`") && part.length > 1) {
      const code = document.createElement("code");
      code.className = "cm-codeHintCode";
      code.textContent = part.slice(1, -1);
      dom.appendChild(code);
    } else if (part.startsWith("**") && part.endsWith("**") && part.length > 3) {
      const strong = document.createElement("strong");
      strong.className = "cm-codeHintTerm";
      strong.textContent = part.slice(2, -2);
      dom.appendChild(strong);
    } else {
      dom.appendChild(document.createTextNode(part));
    }
  }
}

type PinnedHint = { pos: number; end: number; key: string; title?: string; text: string };

// Builds the popup box. A pinned popup (phones) also gets a close button.
function buildHintDom(title: string | undefined, text: string, onClose?: () => void) {
  const dom = document.createElement("div");
  dom.className = "cm-codeHintTooltip";
  if (onClose) {
    dom.classList.add("cm-codeHintTooltipPinned");
    const close = document.createElement("button");
    close.type = "button";
    close.className = "cm-codeHintClose";
    close.setAttribute("aria-label", "Close hint");
    close.textContent = "×";
    close.addEventListener("click", onClose);
    dom.appendChild(close);
    // Tapping the popup must not take focus from the editor, or the phone keyboard would close.
    dom.addEventListener("mousedown", (event) => event.preventDefault());
  }
  if (title) {
    const heading = document.createElement("div");
    heading.className = "cm-codeHintTitle";
    heading.textContent = title;
    dom.appendChild(heading);
  }
  renderHintText(dom, text);
  return dom;
}

// A hint opens where the mouse is. Only when the blinking cursor is in the same area as the hint (the same lines as
// the hovered word, or inside the hovered block) is it moved to just below the cursor's line, and shrunk to fit the
// space left on screen, so it never sits on the code being written. Anywhere else it stays by the mouse.
// The cursor's position is measured in the editor's own measure step (layout cannot be read while a tooltip is being
// placed), kept here, and applied whenever a hint is placed or the cursor moves.
type HintArea = { from: number; to: number };
// The part of the code each open popup explains. A pinned popup has none: it always follows the cursor.
const hintAreas = new WeakMap<HTMLElement, HintArea>();

function cursorInArea(state: EditorState, area: HintArea | undefined, head: number): boolean {
  if (!area) return true;
  const doc = state.doc;
  const from = doc.lineAt(Math.min(area.from, doc.length)).from;
  const to = doc.lineAt(Math.min(area.to, doc.length)).to;
  return head >= from && head <= to;
}

const cursorTracker = ViewPlugin.fromClass(
  class {
    bottom: number | null = null;
    head = 0;
    // Scrolling the page moves the code under a popup that is placed in screen coordinates, so a hover popup
    // closes and a pinned one is measured again and follows the code.
    onScroll = () => {
      this.view.dispatch({ effects: closeHoverTooltips });
      this.measure();
    };
    constructor(readonly view: EditorView) {
      window.addEventListener("scroll", this.onScroll, { passive: true });
    }
    destroy() {
      window.removeEventListener("scroll", this.onScroll);
    }
    update(update: ViewUpdate) {
      if (update.docChanged) {
        // Typing shifts the code, so the areas the open popups explain shift with it.
        this.view.dom.querySelectorAll<HTMLElement>(".cm-codeHintTooltip").forEach((dom) => {
          const area = hintAreas.get(dom);
          if (area) hintAreas.set(dom, { from: update.changes.mapPos(area.from), to: update.changes.mapPos(area.to, 1) });
        });
      }
      if (!(update.docChanged || update.selectionSet || update.focusChanged || update.geometryChanged || update.viewportChanged)) return;
      this.measure();
    }
    measure() {
      this.view.requestMeasure({
        key: this,
        read: (view) => {
          this.head = view.state.selection.main.head;
          const rect = view.hasFocus ? view.coordsAtPos(this.head) : null;
          // A cursor scrolled off screen must not drag the popup to the edge of the page.
          const bottom = rect && rect.bottom > 0 && rect.bottom < window.innerHeight ? rect.bottom : null;
          // Stored while reading, so a popup placed in this same cycle already sees the fresh value.
          this.bottom = bottom;
          return bottom;
        },
        write: (bottom) => {
          this.view.dom.querySelectorAll<HTMLElement>(".cm-codeHintWrap").forEach((wrap) => {
            const dom = wrap.querySelector<HTMLElement>(".cm-codeHintTooltip");
            if (dom) applyBelowCursor(cursorInArea(this.view.state, hintAreas.get(dom), this.head) ? bottom : null, wrap, dom);
          });
        },
      });
    }
  },
);

// A popup that scrolls must take the mouse (so it can be scrolled and the hover stays on it); one that does not
// must let clicks through. This depends on the popup's final height, so it is re-checked after every resize.
function syncScrollable(wrap: HTMLElement, dom: HTMLElement): void {
  wrap.classList.toggle("cm-codeHintScrollable", dom.scrollHeight > dom.clientHeight + 1);
}

function applyBelowCursor(bottom: number | null, wrap: HTMLElement, dom: HTMLElement): void {
  if (bottom !== null) {
    const top = bottom + 6;
    const room = window.innerHeight - top - 12;
    // Too little room under the cursor: leave the hint where the editor put it rather than squash it.
    if (room >= 120) {
      wrap.style.top = `${top}px`;
      dom.style.maxHeight = `${Math.min(room, window.innerHeight * 0.4)}px`;
    }
  }
  syncScrollable(wrap, dom);
}

function placeBelowCursor(view: EditorView, dom: HTMLElement): void {
  const wrap = dom.parentElement;
  if (!wrap) return;
  const tracker = view.plugin(cursorTracker);
  const near = tracker ? cursorInArea(view.state, hintAreas.get(dom), tracker.head) : false;
  applyBelowCursor(near ? (tracker?.bottom ?? null) : null, wrap, dom);
}

const pinHint = StateEffect.define<PinnedHint | null>();

// A hint the student tapped on a touch screen. It stays until they close it or tap another hint,
// and it follows the code as they type.
const pinnedField = StateField.define<PinnedHint | null>({
  create: () => null,
  update(value, tr) {
    for (const effect of tr.effects) if (effect.is(pinHint)) value = effect.value;
    if (value && tr.docChanged) {
      value = { ...value, pos: tr.changes.mapPos(value.pos), end: tr.changes.mapPos(value.end) };
    }
    return value;
  },
  provide: (field) =>
    showTooltip.compute([field], (state) => {
      const pinned = state.field(field);
      if (!pinned) return null;
      return {
        pos: pinned.pos,
        end: pinned.end,
        above: true,
        create: (view) => {
          const dom = buildHintDom(pinned.title, pinned.text, () => view.dispatch({ effects: pinHint.of(null) }));
          return {
            dom,
            mount: () => dom.parentElement?.classList.add("cm-codeHintWrap", "cm-codeHintPinned"),
            positioned: () => placeBelowCursor(view, dom),
          };
        },
      };
    }),
});

export function codeHints(hints: CodeHint[]) {
  const marks = ViewPlugin.fromClass(
    class {
      tokens: HintRange[] = [];
      blocks: BlockRange[] = [];
      decorations: DecorationSet = Decoration.none;

      constructor(view: EditorView) {
        this.compute(view.state.doc);
      }

      update(update: ViewUpdate) {
        if (update.docChanged) this.compute(update.state.doc);
      }

      compute(doc: Text) {
        // Body hints should already be folded in by placeBodyHints; any left over are skipped.
        const plain = hints.filter((hint) => !hint.body);
        this.tokens = findTokenHints(doc.toString(), plain);
        this.blocks = findBlockHints(doc, plain);

        const decorations: Range<Decoration>[] = [];
        // One bar per block a line sits in, so a loop inside a function shows two bars.
        const depth = new Map<number, number>();
        for (const block of this.blocks) {
          for (let n = block.firstLine; n <= block.lastLine; n++) depth.set(n, (depth.get(n) ?? 0) + 1);
          decorations.push(Decoration.widget({ widget: new BlockBadge(block.label), side: 1 }).range(block.headerEnd));
        }
        for (const [n, d] of depth) {
          decorations.push(depthLine[Math.min(d, depthLine.length) - 1].range(doc.line(n).from));
        }
        for (const token of this.tokens) decorations.push(hintMark.range(token.from, token.to));
        this.decorations = Decoration.set(decorations, true);
      }
    },
    { decorations: (plugin) => plugin.decorations },
  );

  // The popup closes as soon as the student types or moves the cursor, so it never sits on top
  // of the code they are writing.
  // A click hides the popup and keeps it hidden until the mouse moves to another line or word,
  // so students can click and select freely.
  let suppressedKey: string | null = null;
  let lastKey: string | null = null;
  // The popup sits below the line being edited, which can be far from the hovered word. On the way to it the mouse
  // crosses lines that have no hint, and the popup would close under the mouse. So the open popup is remembered, and
  // while the mouse is between the hovered spot and the popup it is kept open.
  let mouse = { x: 0, y: 0 };
  let open: { key: string; result: Tooltip; dom: HTMLElement; x: number; y: number } | null = null;
  const clicks = EditorView.domEventHandlers({
    mousemove: (event) => {
      mouse = { x: event.clientX, y: event.clientY };
      return false;
    },
    mousedown: (_event, view) => {
      suppressedKey = lastKey;
      view.dispatch({ effects: closeHoverTooltips });
      return false;
    },
    mouseleave: () => {
      suppressedKey = null;
      lastKey = null;
      return false;
    },
  });

  // Phones have no hover. A quick tap on an underlined word or an ⓘ label pins its hint, and
  // the hint stays while the student types (the keyboard being open does not close it).
  let lastPointerType = "mouse";
  let touchStart: { x: number; y: number; time: number } | null = null;

  const tapTarget = (view: EditorView, event: PointerEvent): PinnedHint | null => {
    const plugin = view.plugin(marks);
    if (!plugin) return null;
    const badge = (event.target as HTMLElement | null)?.closest?.(".cm-codeBlockBadge");
    if (badge) {
      const line = view.state.doc.lineAt(view.posAtDOM(badge));
      const block = plugin.blocks.find((b) => b.firstLine === line.number);
      return block
        ? { pos: line.from, end: line.to, key: `l${line.number}`, title: `This ${block.label}`, text: block.text }
        : null;
    }
    const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
    if (pos == null) return null;
    const token = plugin.tokens.find((r) => pos >= r.from && pos <= r.to);
    return token ? { pos: token.from, end: token.to, key: `t${token.from}`, text: token.text } : null;
  };

  const taps = EditorView.domEventHandlers({
    pointerdown: (event) => {
      lastPointerType = event.pointerType;
      touchStart =
        event.pointerType === "touch" ? { x: event.clientX, y: event.clientY, time: Date.now() } : null;
      return false;
    },
    pointermove: (event) => {
      lastPointerType = event.pointerType;
      return false;
    },
    pointerup: (event, view) => {
      const start = touchStart;
      touchStart = null;
      if (event.pointerType !== "touch" || !start) return false;
      const isTap =
        Date.now() - start.time < 500 && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 10;
      if (!isTap) return false;
      const target = tapTarget(view, event);
      if (!target) return false; // tapping other code keeps the open hint
      const open = view.state.field(pinnedField);
      view.dispatch({ effects: pinHint.of(open?.key === target.key ? null : target) });
      return false; // the tap still places the cursor as usual
    },
  });

  const tooltip = hoverTooltip((view, pos) => {
    // Touch screens send fake mouse events after a tap; those must not open a hover popup.
    if (lastPointerType === "touch") return null;
    const plugin = view.plugin(marks);
    if (!plugin) return null;
    // A plain hint wins; otherwise use the smallest block around the mouse.
    const token = plugin.tokens.find((r) => pos >= r.from && pos <= r.to);
    const block = plugin.blocks
      .filter((b) => pos >= b.from && pos <= b.to)
      .sort((a, b) => a.to - a.from - (b.to - b.from))[0];
    const hit = token ?? block;
    const line = view.state.doc.lineAt(pos);
    // The popup stays open only while the mouse is on this word (plain hint) or this line (block
    // hint), so moving down a function swaps to the loop or block under the mouse.
    const key = token ? `t${token.from}` : `l${line.number}`;
    lastKey = hit ? key : null;
    if (open && !open.dom.isConnected) open = null;
    if (open && (!hit || key === suppressedKey)) {
      // Between the hovered spot and the popup (and a little to each side): keep the popup open.
      const rect = open.dom.getBoundingClientRect();
      const inBand =
        mouse.y >= Math.min(open.y, rect.top) - 4 &&
        mouse.y <= Math.max(open.y, rect.bottom) + 4 &&
        mouse.x >= Math.min(open.x, rect.left) - 24 &&
        mouse.x <= Math.max(open.x, rect.right) + 24;
      if (!hit && inBand) return open.result;
    }
    if (!hit || key === suppressedKey) return null;
    if (open?.key === key) return open.result;
    suppressedKey = null;
    const result: Tooltip = {
      pos: token ? token.from : line.from,
      end: token ? token.to : line.to,
      above: true,
      create: (tooltipView) => {
        const dom = buildHintDom(!token && block ? `This ${block.label}` : undefined, hit.text);
        hintAreas.set(dom, token ? { from: token.from, to: token.to } : { from: block.from, to: block.to });
        open ={ key, result, dom, x: mouse.x, y: mouse.y };
        return {
          dom,
          mount: () => {
            const wrap = dom.parentElement;
            if (!wrap) return;
            wrap.classList.add("cm-codeHintWrap");
            syncScrollable(wrap, dom);
          },
          // The box only has its final size once it is placed and shrunk to fit, so check after that.
          positioned: () => placeBelowCursor(tooltipView, dom),
        };
      },
    };
    return result;
  });

  const theme = EditorView.baseTheme({
    ".cm-codeHint": {
      textDecoration: "underline dotted",
      textUnderlineOffset: "3px",
      textDecorationColor: "#3182ce",
      cursor: "help",
    },
    ".cm-codeBlockDepth1": { boxShadow: "inset 3px 0 0 #90cdf4" },
    ".cm-codeBlockDepth2": { boxShadow: "inset 3px 0 0 #90cdf4, inset 7px 0 0 transparent, inset 9px 0 0 #3182ce" },
    ".cm-codeBlockDepth3": {
      boxShadow:
        "inset 3px 0 0 #90cdf4, inset 7px 0 0 transparent, inset 9px 0 0 #3182ce, " +
        "inset 13px 0 0 transparent, inset 15px 0 0 #2c5282",
    },
    ".cm-codeBlockBadge": {
      marginLeft: "10px",
      padding: "0 6px",
      borderRadius: "999px",
      fontFamily: "system-ui, sans-serif",
      fontSize: "0.72rem",
      cursor: "help",
      userSelect: "none",
    },
    "&light .cm-codeBlockBadge": { backgroundColor: "#ebf4ff", color: "#2b6cb0" },
    "&dark .cm-codeBlockBadge": { backgroundColor: "#1a365d", color: "#90cdf4" },
    ".cm-tooltip.cm-codeHintWrap": {
      borderRadius: "10px",
      overflow: "hidden",
      // Never block clicks on the code underneath the popup.
      pointerEvents: "none",
      boxShadow: "0 6px 16px rgba(0, 0, 0, 0.18)",
    },
    ".cm-tooltip.cm-codeHintWrap.cm-codeHintScrollable": { pointerEvents: "auto" },
    // A tapped (pinned) popup takes touches so it can scroll and be closed.
    ".cm-tooltip.cm-codeHintWrap.cm-codeHintPinned": { pointerEvents: "auto" },
    ".cm-codeHintTooltipPinned": { maxHeight: "40vh", maxWidth: "min(440px, 92vw)" },
    ".cm-codeHintClose": {
      float: "right",
      position: "sticky",
      top: "0",
      margin: "-4px -6px 0 8px",
      width: "28px",
      height: "28px",
      border: "none",
      borderRadius: "999px",
      background: "rgba(128, 128, 128, 0.25)",
      color: "inherit",
      fontSize: "1.1rem",
      lineHeight: "1",
      cursor: "pointer",
    },
    "&light .cm-tooltip.cm-codeHintWrap": { border: "1px solid #e2e8f0", backgroundColor: "#ffffff" },
    "&dark .cm-tooltip.cm-codeHintWrap": { border: "1px solid #4a5568", backgroundColor: "#2d3748" },
    ".cm-codeHintTooltip": {
      maxWidth: "440px",
      borderRadius: "10px",
      padding: "8px 12px",
      fontFamily: "system-ui, sans-serif",
      fontSize: "0.85rem",
      lineHeight: "1.5",
      // A line break in hint text stays a line break (steps go one per line).
      whiteSpace: "pre-line",
      overflowWrap: "anywhere",
      // Long hints scroll inside the popup instead of running off the screen.
      maxHeight: "60vh",
      overflowY: "auto",
    },
    ".cm-codeHintTitle": {
      fontSize: "0.7rem",
      fontWeight: "700",
      textTransform: "uppercase",
      letterSpacing: "0.05em",
      marginBottom: "2px",
      opacity: "0.7",
    },
    ".cm-codeHintCode": {
      fontFamily: "SFMono-Regular, Menlo, Consolas, monospace",
      fontSize: "0.8rem",
      padding: "1px 5px",
      borderRadius: "4px",
      // Keep indentation, but let long code wrap inside the popup instead of being cut off.
      whiteSpace: "pre-wrap",
      overflowWrap: "anywhere",
      boxDecorationBreak: "clone",
      WebkitBoxDecorationBreak: "clone",
    },
    ".cm-codeHintTerm": { fontWeight: "600" },
    "&light .cm-codeHintTooltip": { backgroundColor: "#ffffff", color: "#1a202c" },
    "&dark .cm-codeHintTooltip": { backgroundColor: "#2d3748", color: "#f7fafc" },
    "&light .cm-codeHintCode": { backgroundColor: "#ebf4ff", color: "#2b6cb0" },
    "&dark .cm-codeHintCode": { backgroundColor: "#1a365d", color: "#90cdf4" },
    "&light .cm-codeHintTerm": { color: "#2c5282" },
    "&dark .cm-codeHintTerm": { color: "#bee3f8" },
    "&dark .cm-codeHint": { textDecorationColor: "#63b3ed" },
  });

  return [marks, pinnedField, cursorTracker, clicks, taps, tooltip, theme];
}
