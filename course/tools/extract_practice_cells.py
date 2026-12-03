"""Extract every <PracticeCell> from the frontend readings into course/exercises/practice_cells.json.

The backend grades and hints against this server-side answer key, so the reference code never has
to be trusted from the browser. Re-run after adding or editing a PracticeCell:

    python course/tools/extract_practice_cells.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
READINGS = ROOT / "apps" / "frontend" / "app" / "src" / "data" / "readings"
OUT = ROOT / "course" / "exercises" / "practice_cells.json"

TEMPLATE = r"`((?:[^`\\]|\\.)*)`"
# Props may come in any order; template-literal props (code, expectedOutput, check) are read whole.
PROP = re.compile(
    r'\s*(\w+)(?:=(?:\{' + TEMPLATE + r'\}|\{(\d+)\}|"([^"]*)"))?',
    re.DOTALL,
)
SIMPLE_ESCAPES = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}


def cook(raw: str) -> str:
    """Evaluate JS template-literal escapes the way the browser does."""
    out, i = [], 0
    while i < len(raw):
        ch = raw[i]
        if ch != "\\":
            out.append(ch)
            i += 1
            continue
        nxt = raw[i + 1]
        if nxt in SIMPLE_ESCAPES:
            out.append(SIMPLE_ESCAPES[nxt])
            i += 2
        elif nxt == "u":
            out.append(chr(int(raw[i + 2 : i + 6], 16)))
            i += 6
        elif nxt == "x":
            out.append(chr(int(raw[i + 2 : i + 4], 16)))
            i += 4
        elif nxt == "\n":
            i += 2
        else:
            out.append(nxt)
            i += 2
    return "".join(out)


def parse_cells(text: str, name: str) -> list[dict]:
    found = []
    start = text.find("<PracticeCell")
    while start != -1:
        pos = start + len("<PracticeCell")
        props: dict[str, str | None] = {}
        while True:
            end = re.match(r"\s*/>", text[pos:])
            if end:
                pos += end.end()
                break
            match = PROP.match(text, pos)
            if not match or match.end() == pos:
                raise SystemExit(f"{name}: can't read the PracticeCell props near: {text[pos:pos + 60]!r}")
            key, template, number, string = match.groups()
            props[key] = cook(template) if template is not None else (number or string)
            pos = match.end()
        for required in ("labId", "cellId", "code"):
            if required not in props:
                raise SystemExit(f"{name}: a PracticeCell has no {required}")
        row = {
            "lab_id": int(props["labId"]),
            "cell_id": props["cellId"],
            "code": props["code"],
            "expected_output": props.get("expectedOutput"),
        }
        if props.get("check"):
            row["check"] = props["check"]
        found.append(row)
        start = text.find("<PracticeCell", pos)
    return found


def main() -> None:
    cells = []
    for path in sorted(READINGS.glob("Lab*Reading.tsx")):
        cells += parse_cells(path.read_text(encoding="utf-8"), path.name)
    OUT.write_text(json.dumps(cells, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"wrote {len(cells)} cells to {OUT}")


if __name__ == "__main__":
    main()
