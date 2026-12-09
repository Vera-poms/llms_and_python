import { Box, Button, Popover, PopoverArrow, PopoverBody, PopoverContent, PopoverTrigger, Portal, Text } from "@chakra-ui/react";
import { Check, Lock, Play, Rocket } from "lucide-react";
import type { ReactNode } from "react";

export type NodeState = "done" | "current" | "available" | "locked";

// A round lesson button with a progress ring, label and (for the current lesson) a CONTINUE bubble.
export function LessonNode({
  state,
  percent,
  title,
  subtitle,
  summary,
  actionLabel,
  lockedHint,
  onJump,
  jumpLabel,
  icon,
  offset,
  onClick,
}: {
  state: NodeState;
  percent: number;
  title: string;
  subtitle: string;
  // What the lesson teaches; shown on hover / keyboard focus.
  summary?: string;
  // Label of the button inside the hover card (Start / Continue / Review). Locked nodes show `lockedHint` instead.
  actionLabel?: string;
  lockedHint?: string;
  // Offered on locked lessons that can be reached with a jump test.
  onJump?: () => void;
  jumpLabel?: string;
  icon?: ReactNode;
  offset: number;
  onClick: () => void;
}) {
  const locked = state === "locked";
  const face =
    state === "done"
      ? { bg: "black", color: "white", lip: "gray.600", _dark: { bg: "white", color: "black" } }
      : state === "current"
        ? { bg: "red.500", color: "white", lip: "red.700", _dark: {} }
        : state === "available"
          ? { bg: "chakra-body-bg", color: "red.500", lip: "red.500", _dark: {} }
          : { bg: "gray.300", color: "gray.600", lip: "gray.400", _dark: { bg: "gray.700", color: "gray.400" } };
  const Icon = state === "done" ? Check : locked ? Lock : Play;
  return (
    <Box display="flex" flexDirection="column" alignItems="center" position="relative" transform={`translateX(${offset}px)`}>
      {state === "current" && (
        <Box
          position="absolute"
          top="-34px"
          bg="black"
          color="white"
          _dark={{ bg: "white", color: "black" }}
          fontWeight="900"
          fontSize="xs"
          letterSpacing="0.05em"
          px={3}
          py={1}
          borderRadius="12px"
          animation="lesson-bob 1.4s ease-in-out infinite"
          sx={{ "@media (prefers-reduced-motion: reduce)": { animation: "none" } }}
        >
          {(actionLabel ?? "Start").toUpperCase()}
        </Box>
      )}
      <Box
        boxSize="104px"
        borderRadius="full"
        display="grid"
        placeItems="center"
        background={locked ? "transparent" : `conic-gradient(var(--chakra-colors-red-500) ${percent}%, var(--chakra-colors-chakra-border-color) 0)`}
      >
        <Popover trigger="hover" strategy="fixed" placement="bottom" openDelay={80} closeDelay={200} isLazy gutter={14}>
          <PopoverTrigger>
        <Box
          as="button"
          type="button"
          boxSize="84px"
          borderRadius="full"
          display="grid"
          placeItems="center"
          bg={face.bg}
          color={face.color}
          borderWidth={state === "available" ? "3px" : 0}
          borderColor="red.500"
          sx={{ boxShadow: `0 7px 0 var(--chakra-colors-${face.lip.replace(".", "-")})` }}
          _dark={face._dark}
          cursor={locked ? "not-allowed" : "pointer"}
          transition="transform .08s, box-shadow .08s"
          _hover={locked ? undefined : { transform: "translateY(-2px)" }}
          _active={locked ? undefined : { transform: "translateY(5px)", boxShadow: "0 2px 0 var(--chakra-colors-gray-500)" }}
          aria-label={locked ? `${title} (locked)` : `${title}: open lesson`}
        >
          {icon ?? <Icon size={34} aria-hidden />}
        </Box>
          </PopoverTrigger>
          <Portal>
          <PopoverContent zIndex="popover" w="280px" borderWidth="2px" borderRadius="18px" bg="card-bg" _focusVisible={{ boxShadow: "none" }}>
            <PopoverArrow bg="card-bg" />
            <PopoverBody p={4}>
              <Text fontWeight="900" mb={1}>
                {title}
              </Text>
              {summary && (
                <Text fontSize="sm" color="muted-text" mb={3}>
                  {summary}
                </Text>
              )}
              {locked ? (
                <Box display="flex" gap={2} alignItems="center" fontSize="sm" fontWeight="800" color="muted-text">
                  <Lock size={16} aria-hidden />
                  <span>{lockedHint}</span>
                </Box>
              ) : null}
              {locked && onJump ? (
                <Button mt={3} w="full" variant="outline" leftIcon={<Rocket size={16} aria-hidden />} onClick={onJump}>
                  {jumpLabel ?? "Jump here"}
                </Button>
              ) : null}
              {locked ? null : (
                <Button colorScheme="red" w="full" textTransform="uppercase" onClick={onClick}>
                  {actionLabel ?? "Start"}
                </Button>
              )}
            </PopoverBody>
          </PopoverContent>
          </Portal>
        </Popover>
      </Box>
      <Text mt={3} textAlign="center" fontSize="sm" fontWeight="800" maxW="210px" lineHeight="1.25" color={locked ? "muted-text" : undefined}>
        {title}
      </Text>
      <Text fontSize="xs" color="muted-text" textAlign="center" maxW="210px">
        {subtitle}
      </Text>
    </Box>
  );
}
