import {
  Alert,
  AlertIcon,
  Badge,
  Box,
  Button,
  Code,
  HStack,
  Input,
  Spinner,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react";
import { ChevronDown, ChevronRight, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { api } from "../api/client";
import { useCodeDraft } from "../hooks/useCodeDraft";
import { CodeEditor } from "./CodeEditor";
import { WRITEFILE } from "./codeLanguage";
import { editorHintsFor } from "./exerciseHints";
import { HintLegend } from "./HintLegend";
import { DraftStatus } from "./DraftStatus";
import { emphasizeNumbers } from "./prose";
import { HintButton } from "./HintButton";
import { BriefCards, Takeaway } from "./lab/BriefCards";
import { parseBrief } from "../lib/labBrief";
import { useLabPages } from "./labPager";
import { Markdown } from "./Markdown";
import { SolutionReveal } from "./SolutionReveal";

interface NotebookCell {
  index: number;
  cell_type: "markdown" | "code";
  // "check": Python that tests the graded cell just above it; it runs automatically after that cell.
  role: "reading" | "setup" | "exercise" | "solution" | "project" | "check";
  source: string;
  // Present on the scored exercise and project cells.
  graded_cell_id?: string | null;
  points?: number | null;
}

export interface OutputItem {
  type: "stream" | "image" | "error" | "html";
  name?: string;
  text?: string;
  data?: string;
  ename?: string;
  evalue?: string;
  traceback?: string[];
  line?: number | null;
  code?: string | null;
  culprit?: string | null;
}

export interface RunResult {
  outputs: OutputItem[];
  ok: boolean;
}

const ROLE_COLORS: Record<string, string> = {
  exercise: "red",
  solution: "blackAlpha",
  project: "red",
  setup: "gray",
  check: "gray",
};

// The check cell for a graded cell: the next code cell after it (skipping the hidden solution
// placeholder), if that cell's role is "check".
function checkFor(cells: NotebookCell[], graded: NotebookCell): string | undefined {
  const at = cells.indexOf(graded);
  const next = cells.slice(at + 1).find((c) => !(c.role === "solution" && c.cell_type === "code"));
  return next && next.cell_type === "code" && next.role === "check" ? next.source : undefined;
}

// Card background per role. Kept neutral to stay within the site's red / black / white theme.
export const CARD_TINT: Record<string, { light: string; dark: string }> = {
  exercise: { light: "gray.50", dark: "gray.900" },
  project: { light: "gray.50", dark: "gray.900" },
};

// A web page shown in a small browser window: an address bar naming the file, then the page itself.
// Drag the bottom edge to make it taller.
function PagePreview({ html, fileName }: { html: string; fileName?: string }) {
  const isApp = fileName?.endsWith(".py") ?? false;
  const address = isApp ? `localhost:8501  (streamlit run ${fileName})` : fileName ? `localhost / ${fileName}` : "page preview";
  return (
    <Box borderWidth="1px" borderRadius="md" overflow="hidden" bg="white" _dark={{ borderColor: "gray.500" }}>
      <HStack spacing={2} px={3} py={1.5} bg="gray.100" borderBottomWidth="1px" _dark={{ bg: "gray.600", borderColor: "gray.500" }}>
        <HStack spacing={1}>
          {["red.400", "yellow.400", "green.400"].map((color) => (
            <Box key={color} w="10px" h="10px" borderRadius="full" bg={color} />
          ))}
        </HStack>
        <Box flex="1" px={3} py={0.5} borderRadius="full" bg="white" fontSize="xs" fontFamily="mono" color="gray.600" _dark={{ bg: "gray.700", color: "gray.200" }} noOfLines={1}>
          {address}
        </Box>
      </HStack>
      <Box resize="vertical" overflow="hidden" h={isApp ? "520px" : "380px"} minH="120px">
        <iframe
          title={fileName ? `preview of ${fileName}` : "page preview"}
          sandbox="allow-scripts allow-forms"
          srcDoc={html}
          style={{ width: "100%", height: "100%", border: 0, display: "block", background: "white" }}
        />
      </Box>
    </Box>
  );
}

export function CellOutput({ result }: { result: RunResult }) {
  // Remembers which result was hidden, not just "hidden", so running the cell again shows the new output.
  const [hiddenResult, setHiddenResult] = useState<RunResult | null>(null);
  const open = hiddenResult !== result;

  if (result.outputs.length === 0) return null;

  return (
    <Box mt={2} minW={0}>
      <Button
        size="xs"
        variant="ghost"
        leftIcon={open ? <ChevronDown size={14} aria-hidden /> : <ChevronRight size={14} aria-hidden />}
        onClick={() => setHiddenResult(open ? result : null)}
        aria-expanded={open}
      >
        Output
      </Button>
      {/* Hidden rather than removed, so a page preview or Streamlit app does not restart when reopened. */}
      <VStack align="stretch" spacing={2} mt={1} display={open ? "flex" : "none"}>
      {result.outputs.map((output, i) => {
        if (output.type === "image") {
          return <img key={i} src={`data:image/png;base64,${output.data}`} alt="plot output" style={{ maxWidth: "100%" }} />;
        }
        if (output.type === "html") {
          // A page the student wrote (display(HTML(...))). sandbox without allow-same-origin gives it an
          // opaque origin: its scripts run, but it cannot read this site's cookies, storage or DOM.
          return <PagePreview key={i} html={output.data ?? ""} fileName={output.name} />;
        }
        if (output.type === "error") {
          return (
            <Code
              key={i}
              as="pre"
              whiteSpace="pre-wrap"
              wordBreak="break-word"
              overflowX="auto"
              maxW="100%"
              bg="red.50"
              color="red.700"
              _dark={{ bg: "red.900", color: "red.100" }}
              p={2}
              borderRadius="md"
            >
              {output.ename}
              {output.evalue ? `: ${output.evalue}` : ""}
              {output.line != null && `\n\nFailed at line ${output.line}${output.code ? `:  ${output.code}` : ""}`}
              {output.culprit && `\nThe real problem: ${output.culprit.replace(/`/g, "")}`}
              {output.traceback && output.traceback.length > 0 && (
                <details style={{ marginTop: 8 }}>
                  <summary style={{ cursor: "pointer" }}>Full traceback</summary>
                  {output.traceback.join("\n")}
                </details>
              )}
            </Code>
          );
        }
        return (
          <Code key={i} as="pre" colorScheme="gray" whiteSpace="pre-wrap" wordBreak="break-word" overflowX="auto" maxW="100%" p={2} borderRadius="md">
            {output.text}
          </Code>
        );
      })}
      </VStack>
    </Box>
  );
}

// IPython's reply to a %%writefile cell. It says "Overwriting" on every run after the first, so it is
// dropped once a check or a page preview has run: they show far better whether the file is right.
const WRITEFILE_MESSAGE = /^(Writing|Overwriting) \S+\s*$/;

// The .html file a %%writefile cell writes, if any.
function htmlFileOf(source: string): string | null {
  const name = WRITEFILE.exec(source)?.[1];
  return name && /\.html?$/i.test(name) ? name : null;
}

// The Streamlit app a %%writefile cell writes, if any: a .py file that imports streamlit.
function streamlitFileOf(source: string): string | null {
  const name = WRITEFILE.exec(source)?.[1];
  return name && /\.py$/i.test(name) && /^\s*(import|from)\s+streamlit\b/m.test(source) ? name : null;
}

// Streamlit running inside the browser (stlite: Python compiled to WebAssembly), so the app is never run
// by the course's Python kernel. The first start downloads Python and Streamlit, about half a minute.
const STLITE = "https://cdn.jsdelivr.net/npm/@stlite/browser@1.13.0/build";

function buildStreamlitPage(labId: number, entrypoint: string): string {
  const files: Record<string, string> = {};
  for (const [name, text] of writtenFiles.get(labId) ?? []) files[name] = text;
  const requirements = /^\s*(import|from)\s+requests\b/m.test(files[entrypoint] ?? "") ? ["requests"] : [];
  const options = { entrypoint, files, requirements, streamlitConfig: { "client.toolbarMode": "minimal" } };
  // "</" is escaped so text in the app can never close this <script> tag early.
  const json = JSON.stringify(options).replace(/<\//g, "<\\/");
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<link rel="stylesheet" href="${STLITE}/stlite.css">
</head>
<body>
<div id="root"><p style="font-family: sans-serif; color: #555; padding: 16px">Starting your Streamlit app in the browser... The first time takes about 30 seconds.</p></div>
<script type="module">
import { mount } from "${STLITE}/stlite.js";
mount(${json}, document.getElementById("root"));
</script>
</body>
</html>`;
}

// The files this browser tab has written with %%writefile, per lab: a page's linked style.css or
// script.js comes from here, so the preview is built in the browser and never by Python.
const writtenFiles = new Map<number, Map<string, string>>();

function rememberFile(labId: number, source: string): void {
  const match = WRITEFILE.exec(source);
  if (!match) return;
  const body = source.slice(source.indexOf("\n") + 1);
  const files = writtenFiles.get(labId) ?? new Map<string, string>();
  const append = /^%%writefile\s+-a\b/.test(source);
  files.set(match[1], append ? (files.get(match[1]) ?? "") + body : body);
  writtenFiles.set(labId, files);
}

// The page as a browser shows it: local stylesheets and scripts it links to are put inline, since the
// preview frame has no folder to load them from. Links to the web are left alone.
function buildPage(labId: number, html: string): string {
  const files = writtenFiles.get(labId);
  const local = (href: string) => (/^([a-z]+:|\/\/)/i.test(href) ? undefined : files?.get(href.replace(/^\.\//, "")));
  // A "</script>" inside inlined code would end the tag early, so it is escaped the usual way.
  return html
    .replace(/<link\b[^>]*?href=["']([^"']+)["'][^>]*>/gi, (tag, href: string) => {
      const css = /stylesheet/i.test(tag) ? local(href) : undefined;
      return css === undefined ? tag : `<style>\n${css}\n</style>`;
    })
    .replace(/<script\b[^>]*?src=["']([^"']+)["'][^>]*>\s*<\/script>/gi, (tag, src: string) => {
      const js = local(src);
      return js === undefined ? tag : `<script>\n${js.replace(/<\/script/gi, "<\\/script")}\n</script>`;
    });
}
async function runSource(labId: number, source: string, apiKey?: string): Promise<RunResult> {
  return (await api.post(`/notebooks/${labId}/run`, { source, api_key: apiKey || undefined })).data;
}

// Runs a cell, then (if it worked) its check code in the same kernel, and returns both outputs as one
// result. Lessons in other languages use this: the student writes a file with %%writefile, and a short
// Python check reads that file back and prints what it found.
// An .html cell is shown by the browser itself: the page appears in a preview frame built here from the
// cell's text. The kernel only saves the file, so check cells and later Python cells can still read it.
export async function runWithCheck(labId: number, source: string, check?: string, apiKey?: string): Promise<RunResult> {
  const first = await runSource(labId, source, apiKey);
  if (first.ok) rememberFile(labId, source);
  const htmlFile = htmlFileOf(source);
  const appFile = streamlitFileOf(source);
  if (!first.ok || (!check && !htmlFile && !appFile)) return first;

  let outputs = first.outputs.filter((o) => !(o.type === "stream" && WRITEFILE_MESSAGE.test(o.text ?? "")));
  let ok = true;
  if (check) {
    const second = await runSource(labId, check, apiKey);
    outputs = [...outputs, ...second.outputs];
    ok = second.ok;
  }
  if (htmlFile) {
    const page = writtenFiles.get(labId)?.get(htmlFile) ?? "";
    outputs = [...outputs, { type: "html", name: htmlFile, data: buildPage(labId, page) }];
  }
  if (appFile) {
    outputs = [...outputs, { type: "html", name: appFile, data: buildStreamlitPage(labId, appFile) }];
  }
  return { ok, outputs };
}

function stdoutOf(result: RunResult): string {
  return result.outputs
    .filter((o) => o.type === "stream")
    .map((o) => o.text ?? "")
    .join("");
}

// A scored notebook cell (the lab exercise or the project): run it, get it judged against the server's
// reference, and ask for free hints. The solution is only released piece by piece, at a point cost (SolutionReveal).
function GradedCell({
  labId,
  cell,
  apiKey,
  onLabDone,
  onJudged,
  onSourceChange,
  check,
}: {
  labId: number;
  cell: NotebookCell;
  apiKey: string;
  // The check cell right after this one (role "check"), run automatically after the student's code.
  check?: string;
  onLabDone: () => void;
  onJudged?: () => void;
  onSourceChange: (gradedId: string, source: string) => void;
}) {
  const gradedId = cell.graded_cell_id as string;
  const [source, setSource] = useState(cell.source);
  // Fixed from the starter code: the editor reads its hints once, and they match by text anyway.
  const [hints] = useState(() => (cell.role === "exercise" || cell.role === "project" ? editorHintsFor(cell.source) : undefined));
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState<"idle" | "pass" | "fail" | "skipped">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const draft = useCodeDraft(labId, gradedId, source);

  function edit(next: string) {
    draft.markEdited();
    setSource(next);
  }

  useEffect(() => onSourceChange(gradedId, source), [gradedId, source]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api
      .get(`/labs/${labId}/cells/${gradedId}/code`)
      .then((response) => {
        // Don't clobber code the student started typing while this was loading.
        if (!draft.hasUnsavedEdit()) setSource(response.data.source);
      })
      .catch(() => {
        // nothing saved yet - keep the starter source
      });
    api
      .get(`/labs/${labId}/cells/results`)
      .then((response) => {
        const saved = (response.data as { cell_id: string; passed: boolean; jumped?: boolean; feedback: string | null }[]).find(
          (r) => r.cell_id === gradedId,
        );
        if (saved?.passed && saved.jumped) {
          setStatus("skipped");
        } else if (saved?.passed) {
          setStatus("pass");
          setFeedback(saved.feedback);
        }
      })
      .catch(() => {
        // no recorded result
      });
  }, [labId, gradedId]);

  async function execute(): Promise<RunResult | null> {
    setRunning(true);
    setErrorMessage(null);
    try {
      const runResult = await runWithCheck(labId, source, check, apiKey);
      setResult(runResult);
      return runResult;
    } catch {
      setErrorMessage("Couldn't run your code - check your connection and try again.");
      return null;
    } finally {
      setRunning(false);
    }
  }

  // Run only tries the code and shows its output; nothing is graded or saved.
  async function run() {
    if (running || checking) return;
    await execute();
  }

  // Ctrl+Enter follows the same rule as the Submit button: you must Run something first.
  function submitFromKeyboard() {
    if (!running && !checking && result && result.outputs.length > 0) void submit();
  }

  async function submit() {
    const runResult = await execute();
    if (!runResult) return;
    if (!runResult.ok) {
      setStatus("idle");
      setFeedback(null);
      return;
    }
    setChecking(true);
    try {
      const judged = await api.post(`/labs/${labId}/cells/${gradedId}/judge`, {
        source,
        output: stdoutOf(runResult),
      });
      setStatus(judged.data.correct ? "pass" : "fail");
      setFeedback(judged.data.feedback ?? null);
      if (judged.data.lab_done) onLabDone();
      onJudged?.();
      if (judged.data.correct) {
        try {
          await api.put(`/labs/${labId}/cells/${gradedId}/code`, { source });
        } catch {
          setErrorMessage("Couldn't save your code - check your connection and submit it again.");
        }
      }
    } catch {
      setStatus("idle");
      setErrorMessage("Couldn't check your code - check your connection and submit it again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <Box data-nav={cell.role} data-reveal-block="" borderWidth="2px" borderRadius="18px" overflow="hidden" minW={0} bg="card-bg">
      <CellHeader>
        <HStack wrap="wrap" spacing={2} minW={0}>
          <Badge colorScheme={ROLE_COLORS[cell.role] ?? "gray"}>{cell.role}</Badge>
          <Badge colorScheme="teal">{cell.points} XP</Badge>
          {status === "pass" && <Badge colorScheme="green">passed</Badge>}
          {status === "skipped" && <Badge>skipped</Badge>}
        </HStack>
      </CellHeader>
      <VStack align="stretch" spacing={3} p={{ base: 3, md: 4 }}>
        <HintLegend hints={hints} />
        <CodeEditor value={source} onChange={edit} onRun={run} onSubmit={submitFromKeyboard} hints={hints} />
        {result && <CellOutput result={result} />}
        {status === "skipped" && (
          <Alert status="info" borderRadius="md" py={2}>
            <AlertIcon />
            Skipped with the jump test, so you have not practised this yet. Run it and press Submit to practise.
          </Alert>
        )}
        {status === "pass" && (
          <Alert status="success" borderRadius="md" py={2}>
            <AlertIcon />
            {feedback ? emphasizeNumbers(feedback) : "Correct!"}
          </Alert>
        )}
        {status === "fail" && (
          <Alert status="warning" borderRadius="md" py={2} flexDirection="column" alignItems="start">
            <HStack>
              <AlertIcon />
              <Text fontWeight="bold">Not quite right yet</Text>
            </HStack>
            {feedback && (
              <Text fontSize="sm" mt={1}>
                {emphasizeNumbers(feedback)}
              </Text>
            )}
          </Alert>
        )}
        {errorMessage && (
          <Alert status="error" borderRadius="md" py={2}>
            <AlertIcon />
            {errorMessage}
          </Alert>
        )}
      </VStack>
      <CellFooter>
        <Button size="sm" colorScheme="red" leftIcon={<Play size={14} aria-hidden />} onClick={run} isLoading={running} isDisabled={checking} textTransform="uppercase">
          Run
        </Button>
        <Button size="sm" variant="outline" onClick={submit} isLoading={checking} isDisabled={running || !result || result.outputs.length === 0}>
          Submit
        </Button>
        <HintButton
          labId={labId}
          cellId={gradedId}
          getSource={() => source}
          getOutput={() => (result ? stdoutOf(result) : "")}
        />
        <RestartButton />
        <DraftStatus status={draft.status} />
      </CellFooter>
    </Box>
  );
}

// Strip above a notebook cell: three window dots, the cell's badges, and the language.
function CellHeader({ children }: { children?: React.ReactNode }) {
  return (
    <HStack justify="space-between" px={4} py={2.5} borderBottomWidth="2px" color="muted-text" fontSize="sm" spacing={3}>
      <HStack spacing={3} minW={0}>
        <HStack spacing={1.5} aria-hidden>
          {[0, 1, 2].map((i) => (
            <Box key={i} boxSize="10px" borderRadius="full" bg="gray.600" />
          ))}
        </HStack>
        {children}
      </HStack>
      <Text flexShrink={0}>Python</Text>
    </HStack>
  );
}

// Strip under a cell: Run, Submit, hint, restart.
function CellFooter({ children }: { children: React.ReactNode }) {
  return (
    <HStack wrap="wrap" spacing={2.5} rowGap={2} px={4} py={3} borderTopWidth="2px" bg="blackAlpha.50" _dark={{ bg: "whiteAlpha.50" }}>
      {children}
    </HStack>
  );
}

// Asks the lab's NotebookRunner to restart its kernel (the top bar menu uses the same event).
export const RESTART_KERNEL_EVENT = "lab-restart-kernel";
function RestartButton() {
  return (
    <Button size="sm" variant="ghost" onClick={() => window.dispatchEvent(new CustomEvent(RESTART_KERNEL_EVENT))}>
      Restart kernel
    </Button>
  );
}

// Splits the notebook into pages at each top-level heading (intro, exercise, solution, project...).
function splitIntoPages(cells: NotebookCell[]): { title: string; cells: NotebookCell[] }[] {
  const groups: { title: string; cells: NotebookCell[] }[] = [];
  for (const cell of cells) {
    const firstLine = cell.source.trimStart().split("\n")[0];
    const heading = cell.cell_type === "markdown" ? /^#{1,2}\s+(.+)$/.exec(firstLine) : null;
    if (heading || groups.length === 0) {
      groups.push({ title: heading ? heading[1].trim() : "Notebook", cells: [] });
    }
    groups[groups.length - 1].cells.push(cell);
  }
  return groups;
}

export function NotebookRunner({
  labId,
  needsApiKey,
  onProgress,
  jump = false,
}: {
  labId: number;
  needsApiKey?: boolean;
  onProgress?: () => void;
  // Jump-test mode: only the setup and the exercise are shown (nothing from the solution on, so no project).
  jump?: boolean;
}) {
  const [cells, setCells] = useState<NotebookCell[] | null>(null);
  const [sources, setSources] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, RunResult>>({});
  const [running, setRunning] = useState<Record<number, boolean>>({});
  const [apiKey, setApiKey] = useState("");
  const [justCompleted, setJustCompleted] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const gradedSources = useRef<Record<string, string>>({});

  useEffect(() => {
    api.get(`/notebooks/${labId}`).then((response) => {
      let fetchedCells: NotebookCell[] = response.data.cells;
      if (jump) {
        const solutionAt = fetchedCells.findIndex((c) => c.role === "solution");
        if (solutionAt >= 0) fetchedCells = fetchedCells.slice(0, solutionAt);
      }
      setCells(fetchedCells);
      const initialSources: Record<number, string> = {};
      for (const cell of fetchedCells) {
        initialSources[cell.index] = cell.source;
      }
      setSources(initialSources);
    });
  }, [labId, jump]);

  async function runCell(cell: NotebookCell) {
    if (running[cell.index]) return;
    setRunning((prev) => ({ ...prev, [cell.index]: true }));
    try {
      const result = await runWithCheck(labId, sources[cell.index], undefined, apiKey);
      setResults((prev) => ({ ...prev, [cell.index]: result }));
    } finally {
      setRunning((prev) => ({ ...prev, [cell.index]: false }));
    }
  }

  useEffect(() => {
    const onRestart = () => void restartKernel();
    window.addEventListener(RESTART_KERNEL_EVENT, onRestart);
    return () => window.removeEventListener(RESTART_KERNEL_EVENT, onRestart);
  }); // re-bound each render so it always calls the latest restartKernel

  async function restartKernel() {
    setRestarting(true);
    try {
      await api.post(`/notebooks/${labId}/restart`);
      setResults({});
    } finally {
      setRestarting(false);
    }
  }

  const groups = splitIntoPages(cells ?? []);
  const pager = useLabPages(
    "notebook",
    groups.map((g) => g.title),
  );

  if (!cells) {
    return <Spinner />;
  }

  return (
    <VStack align="stretch" spacing={4}>
      <VStack align="stretch" spacing={4} display={pager.anyActive ? "flex" : "none"}>
      <Stack direction={{ base: "column", sm: "row" }} justify="space-between" align={{ base: "stretch", sm: "center" }} spacing={2}>
        <Text fontSize="sm" color="gray.500">
          Notebook - edit any cell, then Run it. Cells share state, just like a real notebook.
        </Text>
        <Button size="xs" variant="outline" onClick={restartKernel} isLoading={restarting}>
          Restart kernel
        </Button>
      </Stack>

      {needsApiKey && (
        <Box>
          <Text fontSize="sm" mb={1}>
            Enter your Groq API key here before running the Setup cell (get a free one at console.groq.com/keys - only kept in memory here)
          </Text>
          <Input
            type="password"
            size="sm"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="gsk_..."
          />
        </Box>
      )}

      {justCompleted && (
        <Alert status="success" borderRadius="md">
          <AlertIcon />
          All exercises and the project passed - lab complete.
        </Alert>
      )}

      </VStack>

      {groups.map((group, gi) => (
      <Box
        key={gi}
        data-page-index={pager.offset + gi}
        data-active={pager.isActive(gi) ? "true" : "false"}
        display={pager.isActive(gi) ? "block" : "none"}
      >
      <VStack align="stretch" spacing={4}>
      {group.cells.map((cell) => {
        if (cell.cell_type === "markdown") {
          const brief = parseBrief(cell.source);
          if (brief) {
            // The XP of the graded cell this brief introduces: the next one after it.
            const points = cells.slice(cells.indexOf(cell) + 1).find((c) => c.graded_cell_id && c.points)?.points;
            return (
              <Box key={cell.index}>
                <BriefCards brief={brief} labId={labId} points={points ?? undefined} />
              </Box>
            );
          }
          return (
            <Box key={cell.index}>
              <Markdown>{cell.source}</Markdown>
            </Box>
          );
        }

        if (cell.role === "solution" && cell.graded_cell_id) {
          const solutionFor = cell.graded_cell_id;
          return (
            <SolutionReveal
              key={cell.index}
              labId={labId}
              cellId={solutionFor}
              activityRole={cells.find((c) => c.role !== "solution" && c.graded_cell_id === solutionFor)?.role}
              getSource={() => gradedSources.current[solutionFor] ?? ""}
              onChanged={onProgress}
              apiKey={apiKey}
            />
          );
        }

        if (cell.graded_cell_id) {
          return (
            <GradedCell
              key={cell.index}
              labId={labId}
              cell={cell}
              apiKey={apiKey}
              check={checkFor(cells, cell)}
              onLabDone={() => setJustCompleted(true)}
              onJudged={onProgress}
              onSourceChange={(id, value) => {
                gradedSources.current[id] = value;
              }}
            />
          );
        }

        const result = results[cell.index];
        const cellBody = (
          <Box borderWidth="2px" borderRadius="18px" overflow="hidden" bg="card-bg">
            <CellHeader>
              <Badge colorScheme={ROLE_COLORS[cell.role] ?? "gray"}>{cell.role}</Badge>
              {cell.role === "check" && (
                <Text fontSize="xs">Runs by itself after the cell above when you press Run or Submit there.</Text>
              )}
            </CellHeader>
            <Box p={{ base: 3, md: 4 }}>
              <CodeEditor
                value={sources[cell.index] ?? ""}
                onChange={(value) => setSources((prev) => ({ ...prev, [cell.index]: value }))}
                onRun={() => runCell(cell)}
              />
              {result && <CellOutput result={result} />}
            </Box>
            <CellFooter>
              <Button size="sm" colorScheme="red" leftIcon={<Play size={14} aria-hidden />} onClick={() => runCell(cell)} isLoading={running[cell.index]} textTransform="uppercase">
                Run
              </Button>
              <RestartButton />
            </CellFooter>
          </Box>
        );

        return (
          <Box key={cell.index} data-nav={cell.role} data-reveal-block="">
            {cellBody}
          </Box>
        );
      })}
      </VStack>
      {takeawayOf(group.cells) && (
        <Box mt={4}>
          <Takeaway text={takeawayOf(group.cells)} />
        </Box>
      )}
      </Box>
      ))}
    </VStack>
  );
}

function takeawayOf(cells: NotebookCell[]): string {
  for (const c of cells) {
    if (c.cell_type !== "markdown") continue;
    const text = parseBrief(c.source)?.takeaway;
    if (text) return text;
  }
  return "";
}
