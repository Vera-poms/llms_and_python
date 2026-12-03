import { Badge, Box, Button, HStack, VStack } from "@chakra-ui/react";
import { useState } from "react";

import { CodeEditor } from "./CodeEditor";
import { CodeHint } from "./codeHints";
import { HintLegend } from "./HintLegend";
import { CellOutput, RunResult, runWithCheck } from "./NotebookRunner";

type RunFn = (source: string) => Promise<RunResult>;

// `run` overrides the default lab-notebook endpoint, e.g. for weekly resources.
// `hints` underlines pieces of the code and explains each one when the reader hovers it.
export function RunnableExample({
  labId,
  code,
  run,
  hints,
}: {
  labId?: number;
  code: string;
  run?: RunFn;
  hints?: CodeHint[];
}) {
  const [source, setSource] = useState(code);
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);

  async function execute() {
    if (running) return;
    setRunning(true);
    try {
      if (run) {
        setResult(await run(source));
      } else {
        // runWithCheck with no check still shows the page when the cell writes an .html file.
        setResult(await runWithCheck(labId ?? 0, source));
      }
    } finally {
      setRunning(false);
    }
  }

  return (
    <Box data-reveal-block="" borderWidth="1px" borderRadius="md" p={3} bg="gray.50" _dark={{ bg: "gray.700" }}>
      <VStack align="stretch" spacing={2}>
        <HStack justify="space-between">
          <Badge colorScheme="gray">Run it</Badge>
          <Button size="xs" onClick={execute} isLoading={running}>
            Run
          </Button>
        </HStack>
        <HintLegend hints={hints} />
        <CodeEditor value={source} onChange={setSource} minHeight="60px" onRun={execute} hints={hints} />
        {result && <CellOutput result={result} />}
      </VStack>
    </Box>
  );
}
