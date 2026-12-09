import { Alert, AlertIcon, Box, Button, Flex, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Check, Rocket } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";

import { api } from "../api/client";
import { NotebookRunner } from "../components/NotebookRunner";
import { LABS, labNumber, labWeek } from "../data/labs";

export const MAX_JUMP_LABS = 3;

// Jump test: to open a lab you have not reached yet, pass the exercise of every lab you would skip.
// Passing marks those labs done and takes you to the lab you picked.
export function JumpTestPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const target = LABS.find((l) => l.id === Number(params.get("to")));
  const skipped = (params.get("skip") ?? "")
    .split(",")
    .map((n) => LABS.find((l) => l.id === Number(n)))
    .filter((l): l is NonNullable<typeof l> => !!l && l.hasContent);
  const valid = !!target && skipped.length > 0 && skipped.length <= MAX_JUMP_LABS;

  const [passed, setPassed] = useState<Record<number, boolean>>({});
  const [jumping, setJumping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(() => {
    for (const lab of skipped) {
      api
        .get<{ cell_id: string; passed: boolean }[]>(`/labs/${lab.id}/cells/results`)
        .then((r) => setPassed((prev) => ({ ...prev, [lab.id]: r.data.some((c) => c.cell_id === "nb-exercise" && c.passed) })))
        .catch(() => undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  useEffect(refresh, [refresh]);

  const back = target ? (labWeek(target) === 1 ? "/labs" : `/labs?week=${labWeek(target)}`) : "/labs";

  if (!valid || !target) {
    return (
      <Box maxW="lg" mx="auto" mt={12} px={4}>
        <Text mb={4}>This jump is not available. You can jump over at most {MAX_JUMP_LABS} lessons at a time.</Text>
        <Button as={RouterLink} to="/labs">
          Back to lessons
        </Button>
      </Box>
    );
  }

  const passedCount = skipped.filter((l) => passed[l.id]).length;
  const allPassed = passedCount === skipped.length;

  async function jump() {
    setJumping(true);
    setError(null);
    try {
      await api.post("/labs/jump", { skipped: skipped.map((l) => l.id) });
      window.dispatchEvent(new CustomEvent("lab-progress"));
      navigate(`/labs/${target!.id}`);
    } catch {
      setError("Could not complete the jump. Check that every test below is passed and try again.");
      setJumping(false);
    }
  }

  return (
    <Box maxW="3xl" mx="auto" mt={{ base: 4, md: 10 }} mb={20} px={{ base: 3, md: 4 }}>
      <Flex
        position="sticky"
        top={0}
        zIndex="docked"
        bg="chakra-body-bg"
        py={3}
        borderBottomWidth="2px"
        justify="space-between"
        align="center"
        gap={3}
        wrap="wrap"
      >
        <Button as={RouterLink} to={back} size="sm" variant="outline" leftIcon={<ArrowLeft size={16} aria-hidden />}>
          Back
        </Button>
        <HStack spacing={3}>
          <Text fontWeight="800" fontSize="sm">
            {passedCount} of {skipped.length} passed
          </Text>
          <Button colorScheme="red" size="sm" leftIcon={<Rocket size={16} aria-hidden />} isDisabled={!allPassed} isLoading={jumping} onClick={jump}>
            Jump to lab {labNumber(target)}
          </Button>
        </HStack>
      </Flex>

      <Heading size="lg" mt={6} mb={2}>
        Jump test
      </Heading>
      <Text color="muted-text" mb={2}>
        To jump to <b>{labNumber(target)}. {target.title}</b>, pass the exercise from {skipped.length === 1 ? "the lesson" : "each lesson"} you are skipping. Each one
        covers the main idea of that lab. Hints are free, and you can retry as many times as you like.
      </Text>
      <Text color="muted-text" fontSize="sm" mb={6}>
        Passing marks the skipped {skipped.length === 1 ? "lab" : "labs"} as done and gives you their XP.
      </Text>

      {error && (
        <Alert status="error" borderRadius="md" mb={4}>
          <AlertIcon />
          {error}
        </Alert>
      )}

      <VStack align="stretch" spacing={10}>
        {skipped.map((lab) => (
          <Box key={lab.id} borderWidth="2px" borderRadius="18px" p={{ base: 3, md: 5 }} bg="card-bg">
            <HStack justify="space-between" mb={4}>
              <Heading size="md">
                {labNumber(lab)}. {lab.title}
              </Heading>
              {passed[lab.id] && (
                <HStack bg="red.500" color="white" px={3} py={1} borderRadius="12px" fontWeight="800" fontSize="sm">
                  <Check size={16} aria-hidden />
                  <Text>Passed</Text>
                </HStack>
              )}
            </HStack>
            <NotebookRunner labId={lab.id} needsApiKey={lab.needsApiKey} jump onProgress={refresh} />
          </Box>
        ))}
      </VStack>
    </Box>
  );
}
