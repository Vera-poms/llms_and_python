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
import { createContext, useContext, useEffect, useRef, useState } from "react";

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
  // Whichever part the reveal is in right now owns the Pause button, even while a bigger part (a whole
  // exercise page) is being read, so the buttons on the page always agree with each other and the floating bar.
  const here = mode.current?.closest("[data-reading-part]") ?? null;
  const mine = mode.active && !!own && (here ? here === own : mode.scope === own);
  const done = mine && mode.progress >= 100;
  const playing = mine && !mode.paused && !done;
  const label = playing ? "Pause" : mine && mode.paused ? "Resume" : "Play";
  const tip = playing ? "Pause reading" : done ? "Read this part again" : "Read this part in reading mode";
  const onClick = () => {
    if (!mine) mode.start(part());
    else if (done) mode.restart(own);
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
            onClick={() => mode.restart(own)}
            aria-label={mode.scope ? "Restart this part" : "Restart this page"}
          />
        </Tooltip>
      )}
    </HStack>
  );
}

function CloseIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" focusable="false">
      <path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Six dots: "you can drag this".
function GripIcon() {
  return (
    <svg width="14" height="8" viewBox="0 0 14 8" aria-hidden="true" focusable="false">
      {[1.5, 7, 12.5].flatMap((x) =>
        [1.5, 6.5].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" fill="currentColor" />),
      )}
    </svg>
  );
}

// The button that turns reading mode on, or brings the controls back after they were closed.
export function ReadingModeButton({ mode }: { mode: ReadingMode }) {
  if (mode.active && mode.controlsOpen) return null;
  if (mode.active) {
    return (
      <Button size="sm" variant="outline" onClick={() => mode.setControlsOpen(true)}>
        Show reading controls
      </Button>
    );
  }
  return (
    <Button size="sm" variant="outline" onClick={() => mode.start()}>
      Reading mode
    </Button>
  );
}

const EDGE = 8; // the bar keeps at least this many pixels from the window's edges
const KEY_STEP = 24; // pixels moved per arrow key press on the drag handle

type Offset = { x: number; y: number };

// Floating controls while reading mode is on: play/pause, speed and "show all".
// The reader can drag it anywhere by its handle (or move it with the arrow keys) and close it.
export function ReadingModeBar({ mode }: { mode: ReadingMode }) {
  const bg = useColorModeValue("white", "gray.800");
  const muted = useColorModeValue("gray.500", "gray.400");
  const barRef = useRef<HTMLDivElement>(null);
  // How far the bar has been moved from its home spot (bottom centre). Kept while the page is open.
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const drag = useRef<{ pointerX: number; pointerY: number; from: Offset; rect: DOMRect } | null>(null);

  // Moves the bar by (dx, dy) from `from`, but never past the window's edges.
  const moveBy = (from: Offset, rect: DOMRect, dx: number, dy: number) => {
    const minDx = EDGE - rect.left;
    const maxDx = window.innerWidth - EDGE - rect.right;
    const minDy = EDGE - rect.top;
    const maxDy = window.innerHeight - EDGE - rect.bottom;
    setOffset({
      x: from.x + Math.min(maxDx, Math.max(minDx, dx)),
      y: from.y + Math.min(maxDy, Math.max(minDy, dy)),
    });
  };

  // If the window shrinks and the bar ends up partly outside it, send it back home.
  useEffect(() => {
    const onResize = () => {
      const rect = barRef.current?.getBoundingClientRect();
      if (!rect) return;
      if (rect.left < 0 || rect.top < 0 || rect.right > window.innerWidth || rect.bottom > window.innerHeight) {
        setOffset({ x: 0, y: 0 });
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (!mode.active || !mode.controlsOpen) return null;
  const done = mode.progress >= 100;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = barRef.current?.getBoundingClientRect();
    if (!rect || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { pointerX: e.clientX, pointerY: e.clientY, from: offset, rect };
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    moveBy(d.from, d.rect, e.clientX - d.pointerX, e.clientY - d.pointerY);
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-KEY_STEP, 0], ArrowRight: [KEY_STEP, 0], ArrowUp: [0, -KEY_STEP], ArrowDown: [0, KEY_STEP] }[
      e.key
    ];
    const rect = barRef.current?.getBoundingClientRect();
    if (e.key === "Home") {
      e.preventDefault();
      setOffset({ x: 0, y: 0 });
    } else if (step && rect) {
      e.preventDefault();
      moveBy(offset, rect, step[0], step[1]);
    }
  };

  return (
    <Box
      ref={barRef}
      position="fixed"
      bottom={{ base: "84px", md: "96px" }}
      maxH="calc(100vh - 100px)"
      overflowY="auto"
      left="50%"
      transform={`translate(calc(-50% + ${offset.x}px), ${offset.y}px)`}
      zIndex="overlay"
      w={{ base: "calc(100% - 24px)", md: "xl" }}
      bg={bg}
      borderWidth="1px"
      borderRadius="xl"
      boxShadow="xl"
      px={3}
      pb={3}
      pt={1}
      role="region"
      aria-label="Reading mode controls"
    >
      <HStack justify="space-between" mb={1}>
        <Box w="24px" />
        <Tooltip label="Drag to move (or use the arrow keys)" openDelay={400}>
          <Box
            role="button"
            tabIndex={0}
            aria-label="Move the reading controls. Use the arrow keys, or Home to put them back."
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            onDoubleClick={() => setOffset({ x: 0, y: 0 })}
            cursor="grab"
            _active={{ cursor: "grabbing" }}
            sx={{ touchAction: "none" }}
            userSelect="none"
            color={muted}
            px={6}
            py={1}
            borderRadius="md"
            _hover={{ color: "inherit" }}
            _focusVisible={{ boxShadow: "outline", outline: "none" }}
          >
            <GripIcon />
          </Box>
        </Tooltip>
        <Tooltip label="Close the controls (reading keeps going)" openDelay={400}>
          <IconButton
            size="xs"
            variant="ghost"
            icon={<CloseIcon />}
            onClick={() => mode.setControlsOpen(false)}
            aria-label="Close the reading controls"
          />
        </Tooltip>
      </HStack>
      <Progress value={mode.progress} size="xs" borderRadius="full" mb={3} aria-label="Reading progress" />
      <HStack spacing={3} flexWrap="wrap" justify="space-between">
        <HStack spacing={2}>
          <Button size="sm" onClick={mode.paused ? mode.resume : mode.pause} isDisabled={done}>
            {mode.paused ? "Play" : "Pause"}
          </Button>
          <Button size="sm" variant="outline" onClick={() => mode.restart()}>
            Restart
          </Button>
          {!done && (
            <Button size="sm" variant={mode.following ? "solid" : "outline"} colorScheme={mode.following ? "red" : undefined} onClick={mode.follow} aria-pressed={mode.following}>
              {mode.following ? "Following" : "Follow"}
            </Button>
          )}
        </HStack>

        <HStack spacing={3} flex={{ base: "1 1 100%", md: "1" }} minW={{ base: 0, md: "200px" }} order={{ base: 3, md: 0 }}>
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
