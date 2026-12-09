// Groups the lab's pages into a few chapters for the rail: Reading, Exercise, Solution, Project.
export interface Chapter {
  name: string;
  from: number;
  to: number;
}

export function chaptersFrom(titles: string[], readingCount: number): Chapter[] {
  const out: Chapter[] = [];
  titles.forEach((title, i) => {
    let name = "Reading";
    if (i >= readingCount) {
      if (/^exercise/i.test(title)) name = "Exercise";
      else if (/^solution/i.test(title)) name = "Solution";
      else if (/project/i.test(title)) name = "Project";
      else name = out[out.length - 1]?.name ?? "Reading"; // an intro page stays with what came before it
    }
    const last = out[out.length - 1];
    if (last && last.name === name) last.to = i;
    else out.push({ name, from: i, to: i });
  });
  return out;
}
