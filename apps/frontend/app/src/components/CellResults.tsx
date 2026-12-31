import { Alert, AlertIcon, Box, Text, VStack } from "@chakra-ui/react";
import { useState } from "react";

import { CollapseToggle } from "./CollapseToggle";
import type { Hints } from "./HintButton";
import { Markdown } from "./Markdown";
import { CellOutput, RunResult } from "./NotebookRunner";
import { ReadingModeContext } from "./prose";

function Hint({ number, text }: { number: number; text: string }) {
  const [open, setOpen] = useState(true);
  return (
    <VStack align="stretch" spacing={1}>
      <CollapseToggle open={open} onClick={() => setOpen(!open)}>
        Hint {number}
      </CollapseToggle>
      {open && (
        <Alert status="info" borderRadius="md" py={2} alignItems="start">
          <AlertIcon />
          <Box fontSize="sm" minW={0} sx={{ "& > :last-child": { mb: 0 } }}>
            {/* Hints appear on demand, so reading mode must not hide their words. */}
            <ReadingModeContext.Provider value={false}>
              <Markdown>{text}</Markdown>
            </ReadingModeContext.Provider>
          </Box>
        </Alert>
      )}
    </VStack>
  );
}

// A cell's output and hints. Each one folds on its own, and once there are two or more of them a bigger
// toggle above folds them all at once.
export function CellResults({ result, hints }: { result: RunResult | null; hints: Hints }) {
  const outputs = result && result.outputs.length > 0 ? 1 : 0;
  const count = hints.list.length;
  // Remembers what was folded away, not just "folded", so a new run or a new hint opens it again.
  const [folded, setFolded] = useState<{ result: RunResult | null; count: number } | null>(null);
  const open = !folded || folded.result !== result || folded.count !== count;
  const grouped = outputs + count > 1;

  if (outputs === 0 && count === 0 && !hints.error) return null;

  return (
    <VStack align="stretch" spacing={1} minW={0}>
      {grouped && (
        <CollapseToggle open={open} size="sm" variant="outline" onClick={() => setFolded(open ? { result, count } : null)}>
          {outputs ? "Output and hints" : "All hints"}
        </CollapseToggle>
      )}
      {/* Hidden rather than removed, so previews do not restart and each section stays as it was left. */}
      <VStack align="stretch" spacing={2} minW={0} display={open || !grouped ? "flex" : "none"}>
        {result && <CellOutput result={result} />}
        {hints.list.map((text, i) => (
          <Hint key={i} number={i + 1} text={text} />
        ))}
        {count > 0 && (
          <Text fontSize="xs" color="gray.500">
            Hints are free - they don't reduce your score.
          </Text>
        )}
        {hints.error && (
          <Alert status="error" borderRadius="md" py={2}>
            <AlertIcon />
            {hints.error}
          </Alert>
        )}
      </VStack>
    </VStack>
  );
}
