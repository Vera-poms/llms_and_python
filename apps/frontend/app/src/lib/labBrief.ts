// Splits a notebook markdown cell (the exercise text or the project brief) into the pieces the lab page shows
// as cards: Goal, Your mission, What you start with, Takeaway. A cell this does not recognise returns null and is
// rendered as plain markdown, exactly as before, so no lab loses any text.

export interface Brief {
  kind: "exercise" | "project";
  // "Exercise" or the project's own title.
  title: string;
  goal: string;
  // Tickable tasks: the numbered steps of a project's goal, or the checks an exercise runs.
  mission: string[];
  missionTitle: string;
  // Text that belongs to the mission section but is not a task (for example "If all four hold...").
  missionNote: string;
  have: string;
  takeaway: string;
  // Anything else in the cell, rendered as normal markdown below the cards.
  rest: string;
}

interface Section {
  level: number;
  title: string;
  body: string;
}

function sections(markdown: string): Section[] {
  const out: Section[] = [];
  let current: Section | null = null;
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    const m = !inFence ? /^(#{1,6})\s+(.*)$/.exec(line) : null;
    if (m) {
      current = { level: m[1].length, title: m[2].trim(), body: "" };
      out.push(current);
    } else if (current) {
      current.body += `${line}\n`;
    }
  }
  return out;
}

const LIST_ITEM = /^\s*(?:\d+[.)]|[-*])\s+(.*)$/;

// Pulls the list items out of a body; everything else is returned as prose.
function splitList(body: string): { items: string[]; prose: string } {
  const items: string[] = [];
  const prose: string[] = [];
  for (const line of body.split("\n")) {
    const m = LIST_ITEM.exec(line);
    if (m) items.push(m[1].trim());
    else if (items.length > 0 && /^\s{2,}\S/.test(line)) items[items.length - 1] += ` ${line.trim()}`;
    else prose.push(line);
  }
  return { items, prose: prose.join("\n").replace(/\n{3,}/g, "\n\n").trim() };
}

export function parseBrief(markdown: string): Brief | null {
  const all = sections(markdown);
  const goal = all.find((s) => /^goal$/i.test(s.title));
  if (!goal) return null;

  const head = all[0];
  const kind: Brief["kind"] = /^project/i.test(head.title) ? "project" : "exercise";
  const title = /^exercise$/i.test(head.title) ? "Exercise" : head.title;

  let goalText = goal.body.trim();
  let mission: string[] = [];
  let missionTitle = "Your mission";
  let missionNote = "";

  const checks = all.find((s) => /what the asserts/i.test(s.title));
  if (checks) {
    const { items, prose } = splitList(checks.body);
    mission = items;
    missionNote = prose;
    missionTitle = "What your code must do";
  } else {
    const { items, prose } = splitList(goalText);
    mission = items;
    goalText = prose;
  }

  // "Takeaway: ..." is a line inside the goal text in the project briefs.
  let takeaway = "";
  goalText = goalText
    .split("\n")
    .filter((line) => {
      const m = /^Takeaway:\s*(.*)$/i.exec(line.trim());
      if (m) takeaway = m[1];
      return !m;
    })
    .join("\n")
    .trim();

  const have = all.find((s) => /^what you start with$/i.test(s.title))?.body.trim() ?? "";

  const used = new Set([goal, checks, all.find((s) => /^what you start with$/i.test(s.title)), head]);
  const rest = all
    .filter((s) => !used.has(s))
    .map((s) => `${"#".repeat(s.level)} ${s.title}\n${s.body}`)
    .join("\n")
    .trim();
  // Text between the main heading and the first sub-heading belongs to the page too.
  const lead = markdown.split("\n").slice(1).join("\n").split(/\n#{1,6}\s/)[0].trim();

  return { kind, title, goal: goalText, mission, missionTitle, missionNote, have, takeaway, rest: [lead, rest].filter(Boolean).join("\n\n") };
}
