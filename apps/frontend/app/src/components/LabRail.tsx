import { Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { Bookmark, Check, Star } from "lucide-react";

import type { BookmarkState } from "../hooks/useBookmark";
import { chaptersFrom } from "./lab/chapters";
import { type LabOutline } from "./LabSidebar";
import { usePager } from "./labPager";

// Left rail of the lab page: a handful of chapters (Reading, Exercise, Solution, Project) instead of every heading.
// The chapter you are in opens to show its own sections, with the same bookmark and review buttons as before.
export function LabRail({
  weekLabel,
  title,
  outline,
  bookmark,
  onReview,
}: {
  weekLabel: string;
  title: string;
  outline: LabOutline;
  bookmark: BookmarkState;
  onReview: (topic: string) => void;
}) {
  const pager = usePager();
  if (!pager) return null;
  const readingCount = pager.titles.findIndex((t) => /^(exercise|solution)/i.test(t));
  const chapters = chaptersFrom(pager.titles, readingCount < 0 ? pager.titles.length : readingCount);
  const { activeId } = outline;
  const all = [...outline.groups.concepts, ...outline.groups.coding];
  const activeItem = all.find((i) => i.id === activeId);

  return (
    <Box as="nav" aria-label="Lab chapters" position="sticky" top="88px" alignSelf="start" display={{ base: "none", md: "block" }} maxH="calc(100vh - 110px)" overflowY="auto" pr={1}>
      <Text fontSize="xs" fontWeight="900" textTransform="uppercase" letterSpacing="0.08em" color="muted-text">
        {weekLabel}
      </Text>
      <Text fontWeight="900" fontSize="sm" lineHeight="1.25" mt={1} mb={4}>
        {title}
      </Text>

      <VStack align="stretch" spacing={1}>
        {chapters.map((ch, n) => {
          const now = pager.page >= ch.from && pager.page <= ch.to;
          const done = pager.page > ch.to;
          const items = now ? all.filter((i) => i.page !== null && i.page >= ch.from && i.page <= ch.to && i.level === 0) : [];
          return (
            <Box key={`${ch.name}-${ch.from}`}>
              <HStack
                as="button"
                type="button"
                w="full"
                textAlign="left"
                spacing={3}
                px={3}
                py={2.5}
                borderRadius="14px"
                borderWidth="2px"
                borderColor={now ? "red.500" : "transparent"}
                bg={now ? "rgba(225,29,46,.13)" : "transparent"}
                color={now || done ? undefined : "muted-text"}
                fontSize="sm"
                fontWeight="800"
                aria-current={now ? "step" : undefined}
                onClick={() => pager.go(ch.from)}
              >
                <Box
                  boxSize="26px"
                  flexShrink={0}
                  borderRadius="full"
                  borderWidth="2px"
                  borderColor={done || now ? "red.500" : "chakra-border-color"}
                  bg={done ? "red.500" : "transparent"}
                  color={done ? "white" : "red.500"}
                  display="grid"
                  placeItems="center"
                  fontSize="xs"
                >
                  {done ? <Check size={14} strokeWidth={3} aria-hidden /> : n + 1}
                </Box>
                <span>{ch.name}</span>
              </HStack>
              {items.length > 0 && (
                <VStack align="stretch" spacing={0} ml={5} pl={3} mt={1} mb={2} borderLeftWidth="2px">
                  {items.map((item) => {
                    const on = item.id === activeId;
                    const marked = item.id === bookmark.sectionId;
                    return (
                      <HStack key={item.id} spacing={0.5} borderRadius="10px" bg={marked ? "rgba(225,29,46,.13)" : undefined}>
                        <Box
                          as="button"
                          type="button"
                          flex="1"
                          minW={0}
                          textAlign="left"
                          py={1}
                          px={2}
                          fontSize="xs"
                          fontWeight={on ? "900" : "600"}
                          color={on ? "red.500" : "muted-text"}
                          aria-current={on ? "true" : undefined}
                          onClick={() => outline.jump(item.id)}
                        >
                          {item.label}
                        </Box>
                        <Box
                          as="button"
                          type="button"
                          aria-label={marked ? "Remove bookmark" : `Bookmark: ${item.label}`}
                          title={marked ? "Remove bookmark" : "Bookmark this spot"}
                          color={marked ? "red.500" : "muted-text"}
                          opacity={marked ? 1 : 0.5}
                          _hover={{ opacity: 1 }}
                          onClick={() => (marked ? bookmark.clear() : bookmark.save(item))}
                        >
                          <Bookmark size={13} aria-hidden />
                        </Box>
                        <Box
                          as="button"
                          type="button"
                          aria-label={`Review: ${item.label}`}
                          title="Leave a review"
                          color="muted-text"
                          opacity={0.5}
                          _hover={{ opacity: 1, color: "red.500" }}
                          pr={1}
                          onClick={() => onReview(item.label)}
                        >
                          <Star size={13} aria-hidden />
                        </Box>
                      </HStack>
                    );
                  })}
                </VStack>
              )}
            </Box>
          );
        })}
      </VStack>

      <HStack spacing={2} mt={4}>
        <Button flex="1" size="sm" variant="outline" leftIcon={<Bookmark size={14} aria-hidden />} isDisabled={!activeItem} onClick={() => activeItem && bookmark.save(activeItem)}>
          Bookmark
        </Button>
        <Button flex="1" size="sm" variant="outline" leftIcon={<Star size={14} aria-hidden />} onClick={() => onReview("")}>
          Review
        </Button>
      </HStack>
      {bookmark.found && (
        <Button mt={2} w="full" size="sm" variant="ghost" onClick={bookmark.goTo}>
          Resume: {bookmark.label}
        </Button>
      )}
    </Box>
  );
}
