import { Box, Flex, HStack, Text, VStack } from "@chakra-ui/react";
import { Award, Check, Flame, Target } from "lucide-react";

import type { Stats } from "../lib/stats";

const DAYS = ["M", "T", "W", "T", "F", "S", "S"];

function Card({ children }: { children: React.ReactNode }) {
  return (
    <Box borderWidth="2px" borderRadius="18px" p={4} bg="card-bg">
      {children}
    </Box>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <Box h="14px" borderRadius="full" bg="chakra-border-color" overflow="hidden" position="relative" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <Box h="full" w={`${pct}%`} bg="red.500" borderRadius="full" transition="width .6s" />
      {pct > 8 && <Box position="absolute" left="8px" top="4px" h="3px" w={`calc(${pct}% - 16px)`} borderRadius="full" bg="whiteAlpha.500" />}
    </Box>
  );
}

// Level, daily goals and weekly streak cards (the right rail on wide screens).
export function StatRail({ stats }: { stats: Stats | null }) {
  if (!stats) return null;
  return (
    <VStack align="stretch" spacing={4}>
      <Card>
        <HStack spacing={3} mb={3}>
          <Flex boxSize="46px" borderRadius="12px" bg="red.500" color="white" align="center" justify="center" boxShadow="0 4px 0" sx={{ boxShadow: "0 4px 0 var(--chakra-colors-red-700)" }}>
            <Award size={24} aria-hidden />
          </Flex>
          <Box flex="1" minW={0}>
            <Text fontWeight="900">
              Level {stats.level} &middot; {stats.level_name}
            </Text>
            <Text fontSize="sm" color="muted-text">
              {stats.xp_into_level} / {stats.xp_for_next_level} XP to Level {stats.level + 1}
            </Text>
          </Box>
        </HStack>
        <Bar value={stats.xp_into_level} max={stats.xp_for_next_level} />
      </Card>

      <Card>
        <HStack justify="space-between" mb={2}>
          <HStack spacing={2}>
            <Target size={18} aria-hidden />
            <Text fontWeight="900">Daily goals</Text>
          </HStack>
        </HStack>
        <VStack align="stretch" spacing={3}>
          {stats.goals.map((g) => (
            <Box key={g.key}>
              <HStack justify="space-between" fontSize="sm" mb={1}>
                <Text>{g.label}</Text>
                {g.progress >= g.target ? (
                  <Flex boxSize="20px" borderRadius="full" bg="red.500" color="white" align="center" justify="center" title="Goal complete">
                    <Check size={13} strokeWidth={3} aria-label="Done" />
                  </Flex>
                ) : (
                  <Text color="muted-text">
                    {g.progress}/{g.target}
                  </Text>
                )}
              </HStack>
              <Bar value={g.progress} max={g.target} />
            </Box>
          ))}
        </VStack>
      </Card>

      <Card>
        <HStack spacing={2} mb={3} fontWeight="900">
          <Flame size={18} aria-hidden />
          <Text>{stats.streak} day streak</Text>
        </HStack>
        <HStack justify="space-between">
          {DAYS.map((d, i) => (
            <Flex
              key={i}
              boxSize="34px"
              borderRadius="full"
              align="center"
              justify="center"
              fontSize="sm"
              fontWeight="900"
              bg={stats.week[i] ? "red.500" : "chakra-border-color"}
              color={stats.week[i] ? "white" : "muted-text"}
              outline={i === stats.today_index ? "2px solid" : undefined}
              outlineOffset="2px"
              outlineColor="red.500"
            >
              {d}
            </Flex>
          ))}
        </HStack>
        <Text fontSize="xs" color="muted-text" mt={3}>
          Practice today to keep your streak alive. Hints are always free.
        </Text>
      </Card>
    </VStack>
  );
}
