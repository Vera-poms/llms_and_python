import { Box, Button, Flex, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { Gift } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { api } from "../api/client";
import type { Resource } from "../api/resourceManagement";
import { ResourceRenderer } from "../components/resources/ResourceRenderer";
import { AppShell } from "../components/AppShell";
import { LessonNode, type NodeState } from "../components/LessonNode";
import { StatRail } from "../components/StatRail";
import { TopStats } from "../components/TopStats";
import { MAX_JUMP_LABS } from "./JumpTestPage";
import { useStats } from "../lib/stats";
import { LABS, labNumber, labWeek } from "../data/labs";

interface LabApiResult {
  id: number;
  title: string;
  progress: { done: boolean; hint_count: number; exercise_passed: boolean; started: boolean; jumped: boolean };
}

interface ScoreApiResult {
  earned: number;
  possible: number;
  percent: number;
  labs: { lab_id: number; earned: number; possible: number; percent: number }[];
}

const UNLOCK_PERCENT = 60;

export function LabListPage() {
  const navigate = useNavigate();
  const [progressById, setProgressById] = useState<Record<number, LabApiResult["progress"]>>({});
  const [loading, setLoading] = useState(true);
  const [score, setScore] = useState<ScoreApiResult | null>(null);
  const [resources, setResources] = useState<Resource[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const stats = useStats();

  // Weeks with built-in labs always show; other weeks exist once an admin has released a resource.
  const weeks = [...new Set([1, ...LABS.map(labWeek), ...resources.map((r) => r.week)])].sort((a, b) => a - b);
  const doneIds = new Set(
    Object.entries(progressById)
      .filter(([, p]) => p.done)
      .map(([id]) => Number(id)),
  );
  const requestedWeek = Number(searchParams.get("week")) || 1;
  const week = weeks.includes(requestedWeek) ? requestedWeek : 1;
  const weekLabs = LABS.filter((lab) => labWeek(lab) === week);

  useEffect(() => {
    api
      .get<LabApiResult[]>("/labs")
      .then((response) => {
        const byId: Record<number, LabApiResult["progress"]> = {};
        for (const lab of response.data) {
          byId[lab.id] = lab.progress;
        }
        setProgressById(byId);
      })
      .finally(() => setLoading(false));
    api
      .get<ScoreApiResult>("/labs/scores")
      .then((response) => setScore(response.data))
      .catch(() => {
        // scores are optional on this page
      });
    api
      .get<Resource[]>("/resources")
      .then((response) => setResources(response.data))
      .catch(() => {
        // weekly resources are optional on this page
      });
  }, []);

  function selectWeek(w: number) {
    setSearchParams(w === 1 ? {} : { week: String(w) });
  }

  // A lesson counts as cleared once it is done or at least 60% complete; that opens the next one.
  const pctOf = (id: number) => score?.labs.find((l) => l.lab_id === id)?.percent ?? 0;
  const cleared = (id: number) => doneIds.has(id) || pctOf(id) >= UNLOCK_PERCENT;
  const firstOpen = weekLabs.find((l) => l.hasContent && !cleared(l.id));
  const doneCount = weekLabs.filter((l) => doneIds.has(l.id)).length;
  const OFFSETS = [-60, 40, -20, 55];

  return (
    <AppShell topbar={<TopStats stats={stats} />} rail={<StatRail stats={stats} />}>
      <Box position="sticky" top="56px" zIndex="docked" bg="chakra-body-bg" pt={1} pb={5} mb={1}>
      <Flex
        bg="red.500"
        color="white"
        borderRadius="18px"
        px={5}
        py={4}
        justify="space-between"
        align="center"
        gap={3}
        wrap="wrap"
        sx={{ boxShadow: "0 5px 0 var(--chakra-colors-red-700)" }}
      >
        <Box minW={0}>
          <Text fontSize="xs" fontWeight="900" textTransform="uppercase" letterSpacing="0.08em" opacity={0.85}>
            Week {week}
          </Text>
          <Heading size="md">LLM Foundations Course</Heading>
          <Text fontSize="sm" opacity={0.92}>
            {weekLabs.length > 0 ? `${doneCount} of ${weekLabs.length} lessons done` : "Resources for this week"}
            {score && weekLabs.length > 0 ? ` · ${score.earned} XP earned` : ""}
          </Text>
        </Box>
        <HStack spacing={2} flexWrap="wrap" role="tablist" aria-label="Weeks">
          {weeks.map((w) => (
            <Button
              key={w}
              size="sm"
              role="tab"
              aria-selected={w === week}
              variant="unstyled"
              display="inline-flex"
              alignItems="center"
              px={3}
              h={8}
              borderRadius="12px"
              borderWidth="2px"
              borderColor="whiteAlpha.700"
              bg={w === week ? "white" : "blackAlpha.300"}
              color={w === week ? "red.600" : "white"}
              boxShadow="none"
              onClick={() => selectWeek(w)}
            >
              {w}
            </Button>
          ))}
        </HStack>
      </Flex>
      </Box>

      {weekLabs.length > 0 && (
        <VStack spacing={5} pb={16} pt={14} aria-label="Lesson path">
          {weekLabs.map((lab, i) => {
            const done = doneIds.has(lab.id);
            const pct = pctOf(lab.id);
            // Only the next lesson is open; lessons you have not started yet stay locked until you get there.
            const started = pct > 0 || (progressById[lab.id]?.started ?? false);
            const comingSoon = !lab.hasContent;
            const waiting = !comingSoon && !done && !started && lab.id !== firstOpen?.id;
            // A jump skips every unfinished lesson before this one, so it needs a test for each (3 at most).
            const skipping = waiting
              ? weekLabs.slice(0, i).filter((l) => l.hasContent && !cleared(l.id))
              : [];
            const canJump = waiting && skipping.length > 0 && skipping.length <= MAX_JUMP_LABS;
            // Every test already passed: no need to sit it again, just confirm the jump.
            const testsPassed = canJump && skipping.every((l) => progressById[l.id]?.exercise_passed);
            const state: NodeState = comingSoon || waiting ? "locked" : done ? "done" : lab.id === firstOpen?.id ? "current" : "available";
            return (
              <LessonNode
                key={lab.id}
                state={state}
                percent={done ? 100 : pct}
                title={`${labNumber(lab)}. ${lab.title}`}
                subtitle={loading ? "" : comingSoon ? "Coming soon" : waiting ? "Locked" : done ? (progressById[lab.id]?.jumped ? "Skipped (jump test)" : "Complete") : pct > 0 ? `${Math.round(pct)}% done` : started ? "In progress" : "Not started"}
                summary={lab.summary}
                actionLabel={done ? "Review" : started ? "Continue" : "Start"}
                lockedHint={
                  comingSoon
                    ? "Coming soon."
                    : testsPassed
                      ? `You passed the test for "${skipping.map((l) => l.title).join('", "')}". Open the jump page to unlock this lesson.`
                      : canJump
                      ? `Finish "${firstOpen?.title}" first, or jump here by passing a short test.`
                      : `Finish "${firstOpen?.title}" first. This one is too far ahead to jump to.`
                }
                jumpLabel={testsPassed ? "Review and jump" : "Take the jump test"}
                onJump={canJump ? () => navigate(`/jump?to=${lab.id}&skip=${skipping.map((l) => l.id).join(",")}`) : undefined}
                offset={OFFSETS[i % OFFSETS.length]}
                onClick={() => navigate(`/labs/${lab.id}`)}
              />
            );
          })}
          <VStack spacing={1} color="muted-text" pt={2}>
            <Gift size={44} aria-hidden />
            <Text fontSize="sm" fontWeight="800">
              Week {week} reward
            </Text>
          </VStack>
        </VStack>
      )}

      {resources
        .filter((r) => r.week === week)
        .map((r) => (
          <Box key={r.id} mt={8}>
            <Heading size={{ base: "sm", md: "md" }}>{r.title}</Heading>
            {r.summary && (
              <Text color="muted-text" mb={3}>
                {r.summary}
              </Text>
            )}
            <ResourceRenderer
              blocks={r.blocks}
              run={(source) => api.post(`/resources/${r.id}/run`, { source }).then((res) => res.data)}
            />
          </Box>
        ))}

    </AppShell>
  );
}
