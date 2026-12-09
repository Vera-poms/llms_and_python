import { Alert, AlertIcon, Box, Button, Flex, HStack, Stack, Text, VStack } from "@chakra-ui/react";
import { ArrowLeft, Check, Flame, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link as RouterLink, useNavigate, useParams } from "react-router-dom";

import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { LabNav, LabSidebar, useLabOutline } from "../components/LabSidebar";
import { ColorModeToggle } from "../components/ColorModeToggle";
import { MobileNav, StickyHeader } from "../components/MobileNav";
import { NotebookRunner } from "../components/NotebookRunner";
import { ReviewModal, type ReviewTarget } from "../components/ReviewModal";
import { BookmarkToolbar } from "../components/BookmarkToolbar";
import { useStats } from "../lib/stats";
import { useBookmark } from "../hooks/useBookmark";
import { useTextSelection } from "../hooks/useTextSelection";
import { LABS, labWeek } from "../data/labs";
import { LabPager } from "../components/labPager";
import { ReadingModeContext } from "../components/prose";
import { ReadingControlsContext, ReadingModeBar, ReadingModeButton } from "../components/ReadingModeBar";
import { useReadingMode } from "../hooks/useReadingMode";
import { Lab01Reading } from "../data/readings/Lab01Reading";
import { Lab02Reading } from "../data/readings/Lab02Reading";
import { Lab03Reading } from "../data/readings/Lab03Reading";
import { Lab04Reading } from "../data/readings/Lab04Reading";
import { Lab05Reading } from "../data/readings/Lab05Reading";
import { Lab06Reading } from "../data/readings/Lab06Reading";
import { Lab07Reading } from "../data/readings/Lab07Reading";
import { Lab08Reading } from "../data/readings/Lab08Reading";
import { Lab09Reading } from "../data/readings/Lab09Reading";
import { Lab10Reading } from "../data/readings/Lab10Reading";
import { Lab11Reading } from "../data/readings/Lab11Reading";
import { Lab12Reading } from "../data/readings/Lab12Reading";
import { Lab13Reading } from "../data/readings/Lab13Reading";
import { Lab14Reading } from "../data/readings/Lab14Reading";
import { Lab15Reading } from "../data/readings/Lab15Reading";
import { Lab16Reading } from "../data/readings/Lab16Reading";
import { Lab17Reading } from "../data/readings/Lab17Reading";
import { Lab18Reading } from "../data/readings/Lab18Reading";
import { Lab19Reading } from "../data/readings/Lab19Reading";
import { Lab20Reading } from "../data/readings/Lab20Reading";
import { Lab21Reading } from "../data/readings/Lab21Reading";
import { Lab22Reading } from "../data/readings/Lab22Reading";
import { Lab23Reading } from "../data/readings/Lab23Reading";
import { Lab24Reading } from "../data/readings/Lab24Reading";
import { Lab25Reading } from "../data/readings/Lab25Reading";
import { Lab26Reading } from "../data/readings/Lab26Reading";
import { Lab27Reading } from "../data/readings/Lab27Reading";
import { Lab28Reading } from "../data/readings/Lab28Reading";
import { Lab29Reading } from "../data/readings/Lab29Reading";
import { Lab30Reading } from "../data/readings/Lab30Reading";

const READINGS: Record<number, () => JSX.Element> = {
  1: Lab01Reading,
  2: Lab02Reading,
  3: Lab03Reading,
  4: Lab04Reading,
  5: Lab05Reading,
  6: Lab06Reading,
  7: Lab07Reading,
  8: Lab08Reading,
  9: Lab09Reading,
  10: Lab10Reading,
  11: Lab11Reading,
  12: Lab12Reading,
  13: Lab13Reading,
  14: Lab14Reading,
  15: Lab15Reading,
  16: Lab16Reading,
  17: Lab17Reading,
  18: Lab18Reading,
  19: Lab19Reading,
  20: Lab20Reading,
  21: Lab21Reading,
  22: Lab22Reading,
  23: Lab23Reading,
  24: Lab24Reading,
  25: Lab25Reading,
  26: Lab26Reading,
  27: Lab27Reading,
  28: Lab28Reading,
  29: Lab29Reading,
  30: Lab30Reading,
};

// Labs whose reading and notebook are shown one page at a time (Previous / Next). The others still scroll.
const PAGED_LABS = new Set(Object.keys(READINGS).map(Number));

// Reading mode: words (and code boxes) stay invisible until the reveal reaches them. The mode is marked on
// the whole reading / notebook, or on one reading part when that part's play button started it.
const inMode = (sel: string) => `&[data-reading-mode] ${sel}, & [data-reading-mode] ${sel}`;
const revealStyles = {
  [inMode("[data-w]")]: { transition: "opacity 0.4s ease" },
  [inMode("[data-w]:not([data-seen])")]: { opacity: 0 },
  [inMode("[data-reveal-block]")]: { transition: "opacity 0.6s ease" },
  [inMode("[data-reveal-block]:not([data-seen])")]: { opacity: 0, pointerEvents: "none" },
  "@media (prefers-reduced-motion: reduce)": {
    [`${inMode("[data-w]")}, ${inMode("[data-reveal-block]")}`]: { transition: "none" },
  },
};

export function LabDetailPage() {
  const { labId } = useParams<{ labId: string }>();
  const navigate = useNavigate();
  const { userId } = useAuth();
  const id = Number(labId);
  const lab = LABS.find((l) => l.id === id);
  const Reading = READINGS[id];

  const stats = useStats();
  const readingRef = useRef<HTMLDivElement>(null);
  const notebookRef = useRef<HTMLDivElement>(null);
  const outline = useLabOutline(readingRef, notebookRef);
  const bookmark = useBookmark(id, outline, readingRef);
  const selectionInfo = useTextSelection(readingRef);
  const readingMode = useReadingMode(readingRef, notebookRef);
  const [resumeDismissed, setResumeDismissed] = useState(false);
  const [reviewing, setReviewing] = useState<ReviewTarget | null>(null);
  const [done, setDone] = useState(false);
  const [jumped, setJumped] = useState(false);
  const [score, setScore] = useState<{ earned: number; possible: number; percent: number } | null>(null);

  // Completion is earned, not ticked: the server sets it once every graded item in the lab passes.
  const refresh = useCallback(() => {
    api.get(`/labs`).then((response) => {
      const match = response.data.find((l: { id: number }) => l.id === id);
      if (match) {
        setDone(match.progress.done);
        setJumped(Boolean(match.progress.jumped));
      }
    });
    api.get(`/labs/scores`).then((response) => {
      setScore(response.data.labs.find((l: { lab_id: number }) => l.lab_id === id) ?? null);
    });
  }, [id]);

  useEffect(refresh, [refresh]);

  useEffect(() => {
    window.addEventListener("lab-progress", refresh);
    return () => window.removeEventListener("lab-progress", refresh);
  }, [refresh]);

  const openReview = (topic: string) => lab && setReviewing({ labId: lab.id, labTitle: lab.title, topic });

  if (!lab || !Reading) {
    return (
      <Box maxW="2xl" mx="auto" mt={12} px={4}>
        <Text>Lab not found.</Text>
        <Button mt={4} onClick={() => navigate("/labs")}>
          Back to labs
        </Button>
      </Box>
    );
  }

  const paged = PAGED_LABS.has(id);
  const lessonAndNotebook = (
    <>
        <Box display="flex" justifyContent="flex-end">
          <ReadingModeButton mode={readingMode} />
        </Box>
        <ReadingModeContext.Provider value={readingMode.active}>
          <ReadingControlsContext.Provider value={readingMode}>
            <Box ref={readingRef} sx={revealStyles}>
              <Reading />
            </Box>
          </ReadingControlsContext.Provider>

          <Box ref={notebookRef} borderTopWidth={paged ? undefined : "1px"} pt={paged ? 0 : 4} sx={revealStyles}>
            <NotebookRunner labId={id} needsApiKey={lab.needsApiKey} onProgress={refresh} />
          </Box>
        </ReadingModeContext.Provider>
    </>
  );

  return (
    <Flex maxW={{ base: "6xl", xl: "8xl" }} mx="auto" mt={{ base: 6, md: 12 }} px={{ base: 3, md: 4 }} mb={16} gap={8}>
      <LabSidebar outline={outline} onReview={openReview} bookmark={bookmark} />
      <Box flex="1" minW={0} maxW={{ base: "5xl", xl: "7xl" }}>
      <StickyHeader hideFrom="lg" alwaysFixed>
        <HStack minW={0} spacing={3}>
          <MobileNav title="Lab sections" hideFrom="lg">
            {(close) => <LabNav outline={outline} onNavigate={close} onReview={openReview} bookmark={bookmark} />}
          </MobileNav>
          <Button
            as={RouterLink}
            to={labWeek(lab) === 1 ? "/labs" : `/labs?week=${labWeek(lab)}`}
            size="sm"
            variant="outline"
            leftIcon={<ArrowLeft size={16} aria-hidden />}
          >
            All labs
          </Button>
        </HStack>
        <HStack spacing={3}>
          {stats && (
            <HStack spacing={1} fontWeight="900" color={stats.practiced_today ? "red.500" : "muted-text"} title="Day streak">
              <Flame size={18} aria-hidden />
              <Text>{stats.streak}</Text>
            </HStack>
          )}
          {stats && (
            <HStack spacing={1} fontWeight="900" title="Course points (XP)">
              <Zap size={18} aria-hidden />
              <Text>{stats.xp}</Text>
            </HStack>
          )}
          <ColorModeToggle />
        </HStack>
      </StickyHeader>

      <VStack
        align="stretch"
        spacing={10}
        sx={{
          // The bookmarked heading (set by useBookmark) is highlighted; graded cells get an outline instead
          // so their own tint stays readable.
          "[data-bookmarked]:not([data-nav])": {
            bg: "yellow.100",
            borderRadius: "md",
            boxShadow: "-4px 0 0 0 var(--chakra-colors-yellow-400)",
            pl: 2,
            _dark: { bg: "yellow.900" },
          },
          "[data-nav][data-bookmarked]": { outline: "3px solid", outlineColor: "yellow.400" },
        }}
      >
        {bookmark.found && !resumeDismissed && (
          <Alert status="info" borderRadius="md" flexWrap="wrap" gap={2}>
            <AlertIcon />
            <Text flex="1" minW={0}>
              {bookmark.kind === "text" ? "You bookmarked the words" : "You left off at"} &ldquo;{bookmark.label}&rdquo;.
            </Text>
            <Button size="sm" onClick={bookmark.goTo}>
              Continue reading
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setResumeDismissed(true)}>
              Dismiss
            </Button>
            <Button size="sm" variant="ghost" colorScheme="red" onClick={bookmark.clear}>
              Remove bookmark
            </Button>
          </Alert>
        )}
        {paged ? (
          <LabPager storageKey={userId ? `lab-page:${userId}:${id}` : undefined} labId={userId ? id : undefined}>{lessonAndNotebook}</LabPager>
        ) : (
          lessonAndNotebook
        )}

        <Box borderTopWidth="1px" pt={4}>
          <Stack direction={{ base: "column", sm: "row" }} justify="space-between" spacing={2}>
            {done && jumped ? (
              <Text fontSize="sm" fontWeight="800" alignSelf="start">
                Skipped with the jump test. This lab is marked done, but you have not practised it yet.
              </Text>
            ) : done ? (
              <HStack alignSelf="start" bg="red.500" color="white" px={4} py={2} borderRadius="14px" fontWeight="900" sx={{ boxShadow: "0 4px 0 var(--chakra-colors-red-700)" }}>
                <Check size={18} aria-hidden />
                <Text>Lab complete</Text>
              </HStack>
            ) : (
              <Text fontSize="sm" color="gray.500">
                Pass every exercise and the project to complete this lab.
              </Text>
            )}
            {score && (
              <Text fontSize="sm" color="gray.500">
                {score.earned}/{score.possible} XP ({score.percent}%)
              </Text>
            )}
          </Stack>
        </Box>
      </VStack>
      </Box>
      <ReadingModeBar mode={readingMode} />
      <BookmarkToolbar bookmark={bookmark} selectionInfo={selectionInfo} />
      <ReviewModal target={reviewing} onClose={() => setReviewing(null)} />
    </Flex>
  );
}
