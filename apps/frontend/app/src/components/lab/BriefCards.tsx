import { Badge, Box, Button, Heading, HStack, Text, VStack } from "@chakra-ui/react";
import { Check, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";

import { useAuth } from "../../context/AuthContext";
import type { Brief } from "../../lib/labBrief";
import { Markdown } from "../Markdown";
import { RevealWords } from "../prose";
import { ReadingPlayButton } from "../ReadingModeBar";

// Card chrome shared by the lab page: 2px border, round corners, dark card background.
export function LabCard({ children, accent = false, ...rest }: { children: React.ReactNode; accent?: boolean } & Record<string, unknown>) {
  return (
    <Box
      borderWidth="2px"
      borderRadius="18px"
      px={{ base: 4, md: 5 }}
      py={4}
      bg="card-bg"
      borderColor={accent ? "red.500" : undefined}
      backgroundImage={accent ? "linear-gradient(180deg, rgba(225,29,46,.13), transparent 70%)" : undefined}
      {...rest}
    >
      {children}
    </Box>
  );
}

function Tag({ children, soft = false }: { children: React.ReactNode; soft?: boolean }) {
  return (
    <Badge
      px={2.5}
      py={1}
      borderRadius="8px"
      fontSize="11px"
      letterSpacing="0.08em"
      bg={soft ? "transparent" : "red.500"}
      color={soft ? "muted-text" : "white"}
      borderWidth={soft ? "2px" : 0}
    >
      <RevealWords>{children}</RevealWords>
    </Badge>
  );
}

// Small arrow in front of Hide text / Show text (same drawing as the readings use; not imported from
// readingLayout, which would create an import cycle through NotebookRunner).
function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false" style={{ transform: open ? "rotate(90deg)" : undefined, transition: "transform 0.15s" }}>
      <path d="M3 1.5 L7 5 L3 8.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// One card as its own reading part, laid out like the reading sections: a Play button in front of the title, and
// a Hide text / Show text button on the right to fold the card away (reading mode skips folded text).
function CardPart({ title, aside, accent = false, children }: { title: React.ReactNode; aside?: React.ReactNode; accent?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <LabCard accent={accent} data-reading-part="">
      <HStack spacing={3} mb={open ? 3 : 0} flexWrap="wrap" rowGap={2}>
        <ReadingPlayButton />
        <Box minW={{ base: "140px", md: 0 }} flex="1 1 140px">
          {title}
        </Box>
        {aside}
        <Button size="xs" variant="ghost" color="muted-text" leftIcon={<ChevronIcon open={open} />} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Hide text" : "Show text"}
        </Button>
      </HStack>
      <Box display={open ? "block" : "none"} data-collapsed={open ? undefined : ""}>
        {children}
      </Box>
    </LabCard>
  );
}

// The mission checklist: tick each task yourself. Ticks are kept per user, lab and page.
function Mission({ labId, kind, title, tasks, note }: { labId: number; kind: string; title: string; tasks: string[]; note: string }) {
  const { userId } = useAuth();
  const key = `mission:${userId ?? "anon"}:${labId}:${kind}`;
  const [ticked, setTicked] = useState<boolean[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "[]");
      return tasks.map((_, i) => Boolean(saved[i]));
    } catch {
      return tasks.map(() => false);
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ticked));
    } catch {
      // ignore: ticks are a convenience
    }
  }, [key, ticked]);
  const count = ticked.filter(Boolean).length;

  return (
    <CardPart
      title={
        <Heading as="h3" size="sm">
          <RevealWords>{title}</RevealWords>
        </Heading>
      }
      aside={
        <Text fontSize="sm" color="muted-text" fontWeight="800" whiteSpace="nowrap">
          <RevealWords>{`${count} of ${tasks.length} done`}</RevealWords>
        </Text>
      }
    >
      <VStack align="stretch" spacing={2}>
        {tasks.map((task, i) => (
          <HStack
            key={i}
            as="button"
            type="button"
            role="checkbox"
            aria-checked={ticked[i]}
            textAlign="left"
            align="center"
            spacing={3.5}
            p={3}
            borderWidth="2px"
            borderRadius="14px"
            borderColor={ticked[i] ? "red.500" : "chakra-border-color"}
            bg={ticked[i] ? "rgba(225,29,46,.13)" : "transparent"}
            _hover={{ borderColor: ticked[i] ? "red.500" : "gray.500" }}
            onClick={() => setTicked((prev) => prev.map((v, j) => (j === i ? !v : v)))}
          >
            <Box
              boxSize="26px"
              flexShrink={0}
              borderRadius="9px"
              borderWidth="2px"
              borderColor={ticked[i] ? "red.500" : "gray.500"}
              bg={ticked[i] ? "red.500" : "transparent"}
              color="white"
              display="grid"
              placeItems="center"
            >
              {ticked[i] && <Check size={16} strokeWidth={3} aria-hidden />}
            </Box>
            <Box minW={0} flex="1" sx={{ "& > *": { m: 0 }, "& p": { m: 0 } }}>
              <Markdown>{task}</Markdown>
            </Box>
          </HStack>
        ))}
      </VStack>
      {note && (
        <Box mt={3} color="muted-text" fontSize="sm" sx={{ "& p": { m: 0 } }}>
          <Markdown>{note}</Markdown>
        </Box>
      )}
    </CardPart>
  );
}

// The eyebrow, title and cards for an exercise or project page.
export function BriefCards({ brief, labId, points }: { brief: Brief; labId: number; points?: number }) {
  return (
    <VStack align="stretch" spacing={4} data-reading-part="">
      <Box>
        <Text color="red.500" textTransform="uppercase" letterSpacing="0.08em" fontSize="xs" fontWeight="900">
          <RevealWords>{`${brief.kind === "project" ? "Project" : "Exercise"}${points ? ` · ${points} XP` : ""}`}</RevealWords>
        </Text>
        {/* Same as the reading sections: the Play button sits in front of the title, on the same row. */}
        <HStack spacing={3} mt={1} align="center">
          <ReadingPlayButton />
          <Heading as="h2" size="lg" letterSpacing="-0.01em" minW={0}>
            <RevealWords>{brief.kind === "project" ? brief.title.replace(/^Project:\s*/i, "") : "Exercise"}</RevealWords>
          </Heading>
        </HStack>
      </Box>

      {brief.goal && (
        <CardPart accent title={<Tag>Goal</Tag>}>
          <Box fontSize="lg" sx={{ "& p": { m: 0, mb: 2 }, "& p:last-child": { mb: 0 } }}>
            <Markdown>{brief.goal}</Markdown>
          </Box>
        </CardPart>
      )}

      {brief.mission.length > 0 && (
        <Mission labId={labId} kind={brief.kind} title={brief.missionTitle} tasks={brief.mission} note={brief.missionNote} />
      )}

      {brief.have && (
        <CardPart
          title={
            <Heading as="h3" size="sm">
              <RevealWords>What you start with</RevealWords>
            </Heading>
          }
        >
          <Box color="muted-text">
            <Markdown>{brief.have}</Markdown>
          </Box>
        </CardPart>
      )}

      {brief.rest && <Markdown>{brief.rest}</Markdown>}
    </VStack>
  );
}

// A plain takeaway line (no mascot), shown at the end of a project page.
export function Takeaway({ text }: { text: string }) {
  if (!text) return null;
  return (
    <LabCard>
      <HStack align="start" spacing={3}>
        <Box color="red.500" mt={0.5}>
          <Lightbulb size={20} aria-hidden />
        </Box>
        <Box sx={{ "& p": { m: 0 } }}>
          <Markdown>{`**Takeaway:** ${text}`}</Markdown>
        </Box>
      </HStack>
    </LabCard>
  );
}
