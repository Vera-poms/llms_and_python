import { HStack, Text } from "@chakra-ui/react";
import { Flame, Zap } from "lucide-react";

import type { Stats } from "../lib/stats";

// Sticky streak + XP row at the top of the main column.
export function TopStats({ stats }: { stats: Stats | null }) {
  return (
    <HStack
      position="sticky"
      top={0}
      zIndex="docked"
      bg="chakra-body-bg"
      justify="flex-end"
      spacing={5}
      py={4}
      fontWeight="900"
    >
      <HStack spacing={1.5} title="Day streak" color={stats?.practiced_today ? "red.500" : "muted-text"}>
        <Flame size={20} aria-hidden />
        <Text>{stats?.streak ?? 0}</Text>
      </HStack>
      <HStack spacing={1.5} title="Course points (XP)">
        <Zap size={20} aria-hidden />
        <Text>{stats?.xp ?? 0} XP</Text>
      </HStack>
    </HStack>
  );
}
