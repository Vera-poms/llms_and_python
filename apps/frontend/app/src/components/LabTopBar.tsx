import {
  Box,
  Drawer,
  DrawerBody,
  DrawerCloseButton,
  DrawerContent,
  DrawerHeader,
  DrawerOverlay,
  HStack,
  IconButton,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  useColorMode,
  useDisclosure,
} from "@chakra-ui/react";
import { ArrowLeft, BookOpen, Bookmark, BookmarkX, Flame, ListTree, MoreHorizontal, Moon, RotateCcw, Star, Sun, Zap } from "lucide-react";
import { Link as RouterLink } from "react-router-dom";

import type { BookmarkState } from "../hooks/useBookmark";
import type { ReadingMode } from "../hooks/useReadingMode";
import type { Stats } from "../lib/stats";
import { LabNav, type LabOutline } from "./LabSidebar";
import { RESTART_KERNEL_EVENT } from "./NotebookRunner";
import { usePager } from "./labPager";

// Sticky top bar of the lab page: back, one progress segment per page, streak + XP, and a menu.
export function LabTopBar({
  backTo,
  stats,
  outline,
  bookmark,
  onReview,
  readingMode,
}: {
  backTo: string;
  stats: Stats | null;
  outline: LabOutline;
  bookmark: BookmarkState;
  onReview: (topic: string) => void;
  readingMode: ReadingMode;
}) {
  const pager = usePager();
  const { colorMode, toggleColorMode } = useColorMode();
  const drawer = useDisclosure();
  const dark = colorMode === "dark";
  const activeItem = [...outline.groups.concepts, ...outline.groups.coding].find((i) => i.id === outline.activeId);
  // The saved spot is a bookmarked line/word, or the heading the reader is on: the menu then offers to remove it.
  const bookmarkedHere = bookmark.kind === "text" || (bookmark.kind === "heading" && bookmark.sectionId === activeItem?.id);

  return (
    <HStack
      as="header"
      position="sticky"
      top={0}
      zIndex="docked"
      bg="chakra-body-bg"
      borderBottomWidth="2px"
      px={{ base: 2, md: 6 }}
      py={3}
      spacing={{ base: 2, md: 5 }}
    >
      <IconButton as={RouterLink} to={backTo} aria-label="Back to all labs" title="Back to all labs" icon={<ArrowLeft size={18} aria-hidden />} size="sm" variant="outline" />

      {/* Phones: too many segments to tap, so show one smooth bar and a page picker instead. */}
      {pager && (
        <Menu placement="bottom">
          <MenuButton
            display={{ base: "flex", md: "none" }}
            flex="1"
            minW={0}
            h={10}
            flexDirection="column"
            justifyContent="center"
            gap={1}
            aria-label={`Page ${pager.page + 1} of ${pager.titles.length}. Choose a page`}
          >
            <Text fontSize="xs" fontWeight="900" textAlign="center" noOfLines={1}>
              Page {pager.page + 1} of {pager.titles.length}
            </Text>
            <Box h="8px" borderRadius="full" bg="chakra-border-color" _dark={{ bg: "gray.700" }} overflow="hidden">
              <Box h="full" w={`${((pager.page + 1) / Math.max(pager.titles.length, 1)) * 100}%`} bg="red.500" transition="width .2s" />
            </Box>
          </MenuButton>
          <MenuList borderWidth="2px" borderRadius="14px" p={2} bg="card-bg" maxH="60vh" overflowY="auto" maxW="calc(100vw - 16px)" zIndex="dropdown" sx={{ "& > button + button": { mt: 2 } }}>
            {pager.titles.map((title, i) => (
              <MenuItem key={i} borderRadius="10px" py={3} fontWeight={i === pager.page ? "900" : "normal"} color={i === pager.page ? "red.500" : undefined} onClick={() => pager.go(i)}>
                {i + 1}. {title}
              </MenuItem>
            ))}
          </MenuList>
        </Menu>
      )}

      <HStack flex="1" spacing={1} minW={0} role="tablist" aria-label="Lab pages" display={{ base: "none", md: "flex" }}>
        {pager?.titles.map((title, i) => {
          const current = i === pager.page;
          return (
            <Box
              key={i}
              as="button"
              type="button"
              role="tab"
              aria-selected={current}
              aria-label={`Page ${i + 1}: ${title}`}
              title={title}
              flex="1"
              minW={0}
              h={{ base: 6, md: 5 }}
              display="flex"
              alignItems="center"
              onClick={() => pager.go(i)}
            >
              <Box
                w="full"
                h="12px"
                borderRadius="full"
                bg={i < pager.page ? "red.500" : current ? "black" : "chakra-border-color"}
                _dark={{ bg: i < pager.page ? "red.500" : current ? "white" : "gray.700" }}
                outline={current ? "2px solid" : undefined}
                outlineColor="red.500"
                outlineOffset="1px"
                transition="background .2s"
              />
            </Box>
          );
        })}
      </HStack>

      <HStack spacing={{ base: 2, md: 4 }} fontWeight="900" fontSize={{ base: "xs", md: "sm" }} flexShrink={0}>
        <HStack spacing={1} color={stats?.practiced_today ? "red.500" : "muted-text"} title="Day streak">
          <Flame size={16} aria-hidden />
          <Text>{stats?.streak ?? 0}</Text>
        </HStack>
        <HStack spacing={1} title="Course points (XP)">
          <Zap size={16} aria-hidden />
          <Text>
            {stats?.xp ?? 0}
            <Text as="span" display={{ base: "none", sm: "inline" }}> XP</Text>
          </Text>
        </HStack>
      </HStack>

      <Menu placement="bottom-end">
        <MenuButton as={IconButton} aria-label="More" icon={<MoreHorizontal size={18} aria-hidden />} size="sm" variant="outline" />
        <MenuList
          borderWidth="2px"
          borderRadius="14px"
          p={2}
          bg="card-bg"
          minW="220px"
          maxW="calc(100vw - 16px)"
          zIndex="dropdown"
          sx={{ "& > button": { py: 3, px: 3 }, "& > button + button": { mt: 1 } }}
        >
          <MenuItem icon={<BookOpen size={16} aria-hidden />} borderRadius="10px" onClick={() => (readingMode.active ? readingMode.setControlsOpen(true) : readingMode.start())}>
            {readingMode.active ? "Show reading controls" : "Reading mode"}
          </MenuItem>
          <MenuItem icon={<RotateCcw size={16} aria-hidden />} borderRadius="10px" onClick={() => window.dispatchEvent(new CustomEvent(RESTART_KERNEL_EVENT))}>
            Restart kernel
          </MenuItem>
          {bookmarkedHere ? (
            <MenuItem icon={<BookmarkX size={16} aria-hidden />} borderRadius="10px" onClick={bookmark.clear}>
              Remove bookmark
            </MenuItem>
          ) : (
            <MenuItem icon={<Bookmark size={16} aria-hidden />} borderRadius="10px" isDisabled={!activeItem} onClick={() => activeItem && bookmark.save(activeItem)}>
              Bookmark where I am
            </MenuItem>
          )}
          <MenuItem icon={<Star size={16} aria-hidden />} borderRadius="10px" onClick={() => onReview("")}>
            Review this lab
          </MenuItem>
          <MenuItem icon={<ListTree size={16} aria-hidden />} borderRadius="10px" display={{ base: "flex", md: "none" }} onClick={drawer.onOpen}>
            Sections
          </MenuItem>
          <MenuItem icon={dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />} borderRadius="10px" onClick={toggleColorMode}>
            {dark ? "Light theme" : "Dark theme"}
          </MenuItem>
        </MenuList>
      </Menu>

      <Drawer isOpen={drawer.isOpen} placement="left" onClose={drawer.onClose} size="xs">
        <DrawerOverlay />
        <DrawerContent>
          <DrawerCloseButton />
          <DrawerHeader borderBottomWidth="2px" fontSize="md" pr={12}>
            Lab sections
          </DrawerHeader>
          <DrawerBody px={3} py={4}>
            <LabNav outline={outline} onNavigate={drawer.onClose} onReview={onReview} bookmark={bookmark} />
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </HStack>
  );
}
