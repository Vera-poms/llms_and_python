import { Alert, AlertIcon, Badge, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useEffect, useState } from "react";

import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useCodeDraft } from "../hooks/useCodeDraft";
import { CodeEditor } from "./CodeEditor";
import { DraftStatus } from "./DraftStatus";
import { HintButton } from "./HintButton";
import { emphasizeNumbers } from "./prose";
import { CellOutput, RunResult, runWithCheck } from "./NotebookRunner";

function actualStdout(result: RunResult): string {
  return result.outputs
    .filter((o) => o.type === "stream")
    .map((o) => o.text ?? "")
    .join("");
}

function draftKey(userId: string, labId: number, cellId: string): string {
  return `practice-cell:${userId}:${labId}:${cellId}`;
}

function readDraft(userId: string | null, labId: number, cellId: string): string | null {
  if (!userId) return null;
  try {
    return sessionStorage.getItem(draftKey(userId, labId, cellId));
  } catch {
    return null;
  }
}

function writeDraft(userId: string | null, labId: number, cellId: string, source: string): void {
  if (!userId) return;
  try {
    sessionStorage.setItem(draftKey(userId, labId, cellId), source);
  } catch {
    // ignore (e.g. private browsing storage restrictions)
  }
}

export function PracticeCell({
  labId,
  cellId,
  expectedOutput,
  withHint = false,
  check,
}: {
  labId: number;
  cellId: string;
  // Python run right after the student's code (same kernel), for cells written in another language
  // with %%writefile: it reads the file back and prints what it found, and that output is graded.
  check?: string;
  // Shows the same "Get a hint" button the exercises use. Off by default so other labs are unchanged.
  withHint?: boolean;
  // Still passed by the readings, but grading uses the server's copy (course/exercises/practice_cells.json).
  code?: string;
  expectedOutput?: string;
}) {
  const { userId } = useAuth();
  const [source, setSource] = useState(() => readDraft(userId, labId, cellId) ?? "# write your code here");
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkStatus, setCheckStatus] = useState<"idle" | "pass" | "fail" | "skipped">("idle");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const draft = useCodeDraft(labId, cellId, source);

  useEffect(() => {
    const hadDraft = readDraft(userId, labId, cellId) !== null;
    api
      .get(`/labs/${labId}/cells/${cellId}/code`)
      .then((response) => {
        if (!hadDraft && !draft.hasUnsavedEdit()) {
          setSource(response.data.source);
        }
      })
      .catch(() => {
        // no saved code yet - leave the textarea as-is
      });

    api
      .get(`/labs/${labId}/cells/results`)
      .then((response) => {
        const saved = (response.data as { cell_id: string; passed: boolean; jumped?: boolean; feedback: string | null }[]).find(
          (r) => r.cell_id === cellId,
        );
        if (saved?.passed && saved.jumped) {
          setCheckStatus("skipped");
        } else if (saved?.passed) {
          setCheckStatus("pass");
          setFeedback(saved.feedback);
        }
      })
      .catch(() => {
        // no recorded result - leave status idle
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [labId, cellId]);

  function updateSource(next: string) {
    draft.markEdited();
    setSource(next);
    writeDraft(userId, labId, cellId, next);
  }

  async function execute(): Promise<RunResult | null> {
    setRunning(true);
    setErrorMessage(null);
    try {
      const runResult = await runWithCheck(labId, source, check);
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
      setCheckStatus("idle");
      setFeedback(null);
      return;
    }

    setChecking(true);
    try {
      // The answer key lives on the server; only the student's code and its output are sent.
      const judgeResponse = await api.post(`/labs/${labId}/cells/${cellId}/judge`, {
        source,
        output: actualStdout(runResult),
      });
      const { correct, feedback: judgeFeedback } = judgeResponse.data;
      setCheckStatus(correct ? "pass" : "fail");
      setFeedback(judgeFeedback ?? null);
      // These cells are scattered through the reading, so the lab page listens for this instead
      // of threading a callback through every <PracticeCell>.
      window.dispatchEvent(new CustomEvent("lab-progress"));

      if (correct) {
        try {
          await api.put(`/labs/${labId}/cells/${cellId}/code`, { source });
        } catch {
          setErrorMessage("Couldn't save your code - check your connection and try submitting again.");
        }
      }
    } catch {
      setCheckStatus("idle");
      setErrorMessage("Couldn't check your code - check your connection and try submitting again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <Box data-nav="try-it" data-reveal-block="" borderWidth="1px" borderRadius="md" p={3} bg="blue.50" _dark={{ bg: "blue.900" }}>
      <VStack align="stretch" spacing={2}>
        <HStack justify="space-between">
          <Badge colorScheme="blue">Try it live</Badge>
          <Button size="xs" colorScheme="blue" onClick={run} isLoading={running} isDisabled={checking}>
            Run
          </Button>
        </HStack>
        <CodeEditor value={source} onChange={updateSource} minHeight="60px" onRun={run} onSubmit={submitFromKeyboard} />
        <HStack>
          <Button size="sm" colorScheme="green" onClick={submit} isLoading={checking} isDisabled={running || !result || result.outputs.length === 0}>
            Submit
          </Button>
          <DraftStatus status={draft.status} />
        </HStack>
        {result && <CellOutput result={result} />}
        {checkStatus === "skipped" && (
          <Alert status="info" borderRadius="md" py={2}>
            <AlertIcon />
            Skipped with the jump test, so you have not practised this yet. Run it and press Submit to practise.
          </Alert>
        )}
        {checkStatus === "pass" && (
          <Alert status="success" borderRadius="md" py={2}>
            <AlertIcon />
            {feedback ? emphasizeNumbers(feedback) : "Correct!"}
          </Alert>
        )}
        {checkStatus === "fail" && (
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
            {expectedOutput && (
              <>
                <Text fontSize="sm" mt={1}>
                  Expected output:
                </Text>
                <Text as="pre" fontFamily="mono" fontSize="xs" whiteSpace="pre-wrap" mt={1}>
                  {expectedOutput}
                </Text>
              </>
            )}
          </Alert>
        )}
        {errorMessage && (
          <Alert status="error" borderRadius="md" py={2}>
            <AlertIcon />
            {errorMessage}
          </Alert>
        )}
        {withHint && (
          <HintButton
            labId={labId}
            cellId={cellId}
            getSource={() => source}
            getOutput={() => (result ? actualStdout(result) : "")}
          />
        )}
        <Text fontSize="xs" color="gray.500">
          Worth 5 points.
        </Text>
      </VStack>
    </Box>
  );
}
