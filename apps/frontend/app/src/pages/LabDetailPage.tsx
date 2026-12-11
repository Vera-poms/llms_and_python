import { Alert, AlertIcon, Box, Button, HStack, Text, VStack } from "@chakra-ui/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { api } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useLabOutline } from "../components/LabSidebar";
import { LabActionBar } from "../components/LabActionBar";
import { LabRail } from "../components/LabRail";
import { LabTopBar } from "../components/LabTopBar";
import { NotebookRunner } from "../components/NotebookRunner";
import { ReviewModal, type ReviewTarget } from "../components/ReviewModal";
import { BookmarkToolbar } from "../components/BookmarkToolbar";
import { useStats } from "../lib/stats";
import { useBookmark } from "../hooks/useBookmark";
import { useTextSelection } from "../hooks/useTextSelection";
import { LABS, labNumber, labWeek } from "../data/labs";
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

// Reading mode: the text stays visible and the word (or code box) being read is highlighted. The mode is
// marked on the whole reading / notebook, or on one reading part when that part's play button started it.
const inMode = (sel: string) => `&[data-reading-mode] ${sel}, & [data-reading-mode] ${sel}`;
// Highlight colour: dark red in light mode, light red in dark mode.
const revealStyles = {
  "--read-hl": "#9b1c1c",
  "--read-hl-text": "#ffffff",
  _dark: { "--read-hl": "#fca5a5", "--read-hl-text": "#450a0a" },
  [inMode("[data-w]")]: { transition: "opacity 0.4s ease, background-color 0.4s ease, color 0.4s ease", borderRadius: "3px" },
  [inMode("[data-w]:not([data-seen])")]: { opacity: 0 },
  [inMode("[data-reveal-block]")]: { transition: "opacity 0.6s ease" },
  [inMode("[data-reveal-block]:not([data-seen])")]: { opacity: 0, pointerEvents: "none" },
  [inMode("[data-w][data-current]")]: {
    backgroundColor: "var(--read-hl)",
    color: "var(--read-hl-text)",
    boxShadow: "0 0 0 2px var(--read-hl)",
  },
  [inMode("[data-reveal-block][data-current]")]: {
    outline: "2px solid var(--read-hl)",
    outlineOffset: "2px",
  },
  "@media (prefers-reduced-motion: reduce)": {
    [inMode("[data-w]")]: { transition: "none" },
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

          <ReadingControlsContext.Provider value={readingMode}>
            <Box ref={notebookRef} borderTopWidth={paged ? undefined : "1px"} pt={paged ? 0 : 4} sx={revealStyles}>
              <NotebookRunner labId={id} needsApiKey={lab.needsApiKey} onProgress={refresh} />
            </Box>
          </ReadingControlsContext.Provider>
        </ReadingModeContext.Provider>
    </>
  );

  const week = labWeek(lab);
  const backTo = week === 1 ? "/labs" : `/labs?week=${week}`;

  const body = (
    <Box minH="100vh" pb="110px">
      <LabTopBar backTo={backTo} stats={stats} outline={outline} bookmark={bookmark} onReview={openReview} readingMode={readingMode} />
      <Box
        display="grid"
        gridTemplateColumns={{ base: "minmax(0, 1fr)", md: "230px minmax(0, 1fr)" }}
        columnGap={8}
        maxW={{ base: "1152px", xl: "1360px" }}
        mx="auto"
        px={{ base: 3, md: 6 }}
        py={7}
      >
        <LabRail weekLabel={`Week ${week} · Lab ${labNumber(lab)}`} title={lab.title} outline={outline} bookmark={bookmark} onReview={openReview} />
        <VStack
          align="stretch"
          spacing={6}
          minW={0}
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
              <Text flex={{ base: "1 1 calc(100% - 40px)", md: "1" }} minW={0} overflowWrap="anywhere">
                {bookmark.kind === "text" ? "You bookmarked the words" : "You left off at"} &ldquo;{bookmark.label}&rdquo;.
              </Text>
              <HStack spacing={2} flexWrap="wrap" w={{ base: "full", md: "auto" }} pl={{ base: 9, md: 0 }}>
                <Button size="sm" onClick={bookmark.goTo}>
                  Continue reading
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setResumeDismissed(true)}>
                  Dismiss
                </Button>
                <Button size="sm" variant="ghost" colorScheme="red" onClick={bookmark.clear}>
                  Remove bookmark
                </Button>
              </HStack>
            </Alert>
          )}
          {lessonAndNotebook}
          {score && (
            <Text fontSize="sm" color="muted-text" textAlign="right">
              {score.earned}/{score.possible} XP ({score.percent}%)
            </Text>
          )}
        </VStack>
      </Box>
      <LabActionBar done={done} jumped={jumped} onFinish={() => navigate(backTo)} />
      <ReadingModeBar mode={readingMode} />
      <BookmarkToolbar bookmark={bookmark} selectionInfo={selectionInfo} />
      <ReviewModal target={reviewing} onClose={() => setReviewing(null)} />
    </Box>
  );

  return paged ? <LabPager storageKey={userId ? `lab-page:${userId}:${id}` : undefined} labId={userId ? id : undefined}>{body}</LabPager> : body;
}
