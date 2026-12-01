import {
  Box,
  Button,
  ButtonGroup,
  HStack,
  IconButton,
  Progress,
  Slider,
  SliderFilledTrack,
  SliderThumb,
  SliderTrack,
  Text,
  Tooltip,
  useColorModeValue,
} from "@chakra-ui/react";
import { createContext, useContext, useRef } from "react";

import { MAX_WPM, MIN_WPM, ReadingMode, SPEED_PRESETS } from "../hooks/useReadingMode";

// The lab page's reading mode, so a play button inside the reading can drive it.
export const ReadingControlsContext = createContext<ReadingMode | null>(null);

function PlayIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M2 1 L9 5 L2 9 Z" fill="currentColor" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1" width="2.5" height="8" fill="currentColor" />
      <rect x="6" y="1" width="2.5" height="8" fill="currentColor" />
    </svg>
  );
}

// A circular "refresh" arrow.
function RestartIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path
        d="M13.5 8a5.5 5.5 0 1 1-1.61-3.89"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M14 1.5v4h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// A small play button at the start of a reading part (In plain Python / Up close / Applied to this lab). It
// reads only that part in reading mode, from its heading to its end, and leaves the rest of the page as is:
// off → start, playing → pause, paused → resume, finished → read the part again.
// It must sit inside the part's element marked data-reading-part.
export function ReadingPlayButton() {
  const mode = useContext(ReadingControlsContext);
  const ref = useRef<HTMLButtonElement>(null);
  if (!mode) return null;
  const part = () => ref.current?.closest<HTMLElement>("[data-reading-part]") ?? null;
  // Parts nest (a section holds its text stretches), so only the nearest part counts as this button's own.
  // Reading one part: that part's button is in charge. Reading the whole page: the button of the part the
  // reveal is in right now follows the floating bar (Pause / Resume), so the two stay in step.
  const own = part();
  const mine =
    mode.active &&
    !!own &&
    (mode.scope ? mode.scope === own : mode.current?.closest("[data-reading-part]") === own);
  const done = mine && mode.progress >= 100;
  const playing = mine && !mode.paused && !done;
  const label = playing ? "Pause" : mine && mode.paused ? "Resume" : "Play";
  const tip = playing ? "Pause reading" : done ? "Read this part again" : "Read this part in reading mode";
  const onClick = () => {
    if (!mine) mode.start(part());
    else if (done) mode.restart();
    else if (mode.paused) mode.resume();
    else mode.pause();
  };

  return (
    <HStack spacing={1} flexShrink={0}>
      <Tooltip label={tip} openDelay={400}>
        <Button
          ref={ref}
          size="xs"
          variant="outline"
          borderRadius="full"
          leftIcon={playing ? <PauseIcon /> : <PlayIcon />}
          onClick={onClick}
          aria-label={tip}
        >
          {label}
        </Button>
      </Tooltip>
      {mine && !done && (
        <Tooltip label={mode.scope ? "Restart this part" : "Restart this page"} openDelay={400}>
          <IconButton
            size="xs"
            variant="outline"
            borderRadius="full"
            icon={<RestartIcon />}
            onClick={mode.restart}
            aria-label={mode.scope ? "Restart this part" : "Restart this page"}
          />
        </Tooltip>
      )}
    </HStack>
  );
}

// The button that turns reading mode on.
export function ReadingModeButton({ mode }: { mode: ReadingMode }) {
  if (mode.active) return null;
  return (
    <Button size="sm" variant="outline" onClick={() => mode.start()}>
      Reading mode
    </Button>
  );
}

// Floating controls while reading mode is on: play/pause, speed and "show all".
export function ReadingModeBar({ mode }: { mode: ReadingMode }) {
  const bg = useColorModeValue("white", "gray.800");
  if (!mode.active) return null;
  const done = mode.progress >= 100;

  return (
    <Box
      position="fixed"
      bottom={{ base: 3, md: 6 }}
      left="50%"
      transform="translateX(-50%)"
      zIndex="overlay"
      w={{ base: "calc(100% - 24px)", md: "xl" }}
      bg={bg}
      borderWidth="1px"
      borderRadius="xl"
      boxShadow="xl"
      p={3}
      role="region"
      aria-label="Reading mode controls"
    >
      <Progress value={mode.progress} size="xs" borderRadius="full" mb={3} aria-label="Reading progress" />
      <HStack spacing={3} flexWrap="wrap" justify="space-between">
        <HStack spacing={2}>
          <Button size="sm" onClick={mode.paused ? mode.resume : mode.pause} isDisabled={done}>
            {mode.paused ? "Play" : "Pause"}
          </Button>
          <Button size="sm" variant="outline" onClick={mode.restart}>
            Restart
          </Button>
          {!mode.following && !done && (
            <Button size="sm" variant="outline" onClick={mode.follow}>
              Follow
            </Button>
          )}
        </HStack>

        <HStack spacing={3} flex="1" minW="200px">
          <Text fontSize="xs" whiteSpace="nowrap">
            Speed
          </Text>
          <Slider
            aria-label="Reading speed in words per minute"
            min={MIN_WPM}
            max={MAX_WPM}
            step={10}
            value={mode.speed}
            onChange={mode.setSpeed}
          >
            <SliderTrack>
              <SliderFilledTrack />
            </SliderTrack>
            <SliderThumb />
          </Slider>
          <Text fontSize="xs" whiteSpace="nowrap" minW="64px" textAlign="right">
            {mode.speed} wpm
          </Text>
        </HStack>

        <ButtonGroup size="xs" isAttached variant="outline">
          {Object.entries(SPEED_PRESETS).map(([label, wpm]) => (
            <Button key={label} onClick={() => mode.setSpeed(wpm)} isActive={mode.speed === wpm}>
              {label}
            </Button>
          ))}
        </ButtonGroup>

        <Button size="sm" variant="ghost" onClick={mode.stop}>
          Show all
        </Button>
      </HStack>
    </Box>
  );
}
