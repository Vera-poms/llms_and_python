import {
  Box,
  Button,
  ButtonGroup,
  HStack,
  SimpleGrid,
  Spinner,
  Stack,
  Text,
  VStack,
  useColorModeValue,
  useToast,
} from "@chakra-ui/react";
import { useEffect, useState, type PointerEvent } from "react";

import { downloadActivityExcel, errorMessage, getActivity, type Activity, type ActivityDay } from "../../api/ownerEndpoints";
import { LoadingSpinner } from "../LoadingSpinner";

const RANGES = [
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "90 days", days: 90 },
  { label: "1 year", days: 365 },
  { label: "2 years", days: 730 },
  { label: "5 years", days: 1825 },
];

type Bucket = Activity["bucket"];

const W = 720;
const H = 220;
const PAD = { top: 12, right: 16, bottom: 28, left: 36 };

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

function axisLabel(iso: string, bucket: Bucket, long: boolean) {
  const opts: Intl.DateTimeFormatOptions =
    bucket === "month" || long
      ? { month: "short", year: "2-digit", timeZone: "UTC" }
      : { month: "short", day: "numeric", timeZone: "UTC" };
  return utc(iso).toLocaleDateString(undefined, opts);
}

function tooltipTitle(iso: string, bucket: Bucket) {
  if (bucket === "month") {
    return utc(iso).toLocaleDateString(undefined, { month: "long", year: "numeric", timeZone: "UTC" });
  }
  const day = utc(iso).toLocaleDateString(undefined, { dateStyle: "medium", timeZone: "UTC" });
  return bucket === "week" ? `Week of ${day}` : day;
}

function niceMax(n: number) {
  if (n <= 5) return 5;
  const step = 10 ** Math.floor(Math.log10(n));
  return Math.ceil(n / step) * step;
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Box borderWidth="1px" borderRadius="md" p={3}>
      <Text fontSize="sm" color="gray.500">
        {label}
      </Text>
      <Text fontSize="2xl" fontWeight="bold">
        {value.toLocaleString()}
      </Text>
    </Box>
  );
}

interface Series {
  label: string;
  color: string;
  pick: (d: ActivityDay) => number;
}

// A small dependency-free SVG line chart with a hover tooltip (also works by touch).
function Chart({
  title,
  days,
  series,
  bucket,
  long,
}: {
  title: string;
  days: ActivityDay[];
  series: Series[];
  bucket: Bucket;
  long: boolean;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const grid = useColorModeValue("#E2E8F0", "#2D3748");
  const text = useColorModeValue("#718096", "#A0AEC0");
  const guide = useColorModeValue("#A0AEC0", "#718096");
  const dotRing = useColorModeValue("#FFFFFF", "#1A202C");
  const tipBg = useColorModeValue("white", "gray.700");

  const max = niceMax(Math.max(0, ...days.flatMap((d) => series.map((s) => s.pick(d)))));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const x = (i: number) => PAD.left + (days.length === 1 ? innerW / 2 : (innerW * i) / (days.length - 1));
  const labelEvery = Math.ceil(days.length / 7);
  const hovered = hover === null ? null : days[hover];

  function track(e: PointerEvent<SVGRectElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const fraction = (e.clientX - box.left) / box.width;
    setHover(Math.max(0, Math.min(days.length - 1, Math.round(fraction * (days.length - 1)))));
  }

  return (
    <Box borderWidth="1px" borderRadius="md" p={3}>
      <HStack justify="space-between" flexWrap="wrap" mb={2}>
        <Text fontWeight="semibold">{title}</Text>
        <HStack spacing={3} fontSize="xs" color="gray.500">
          {series.map((s) => (
            <HStack key={s.label} spacing={1}>
              <Box w={3} h="3px" borderRadius="full" bg={s.color} />
              <Text>{s.label}</Text>
            </HStack>
          ))}
        </HStack>
      </HStack>
      <Box position="relative">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={title} style={{ display: "block" }}>
          {[0, 0.25, 0.5, 0.75, 1].map((f) => (
            <g key={f}>
              <line x1={PAD.left} x2={W - PAD.right} y1={y(max * f)} y2={y(max * f)} stroke={grid} />
              <text x={PAD.left - 6} y={y(max * f) + 4} fontSize="10" textAnchor="end" fill={text}>
                {Math.round(max * f)}
              </text>
            </g>
          ))}
          {days.map((d, i) =>
            i % labelEvery === 0 ? (
              <text key={d.date} x={x(i)} y={H - 8} fontSize="10" textAnchor="middle" fill={text}>
                {axisLabel(d.date, bucket, long)}
              </text>
            ) : null,
          )}
          {series.map((s) => (
            <polyline
              key={s.label}
              fill="none"
              stroke={s.color}
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
              points={days.map((d, i) => `${x(i)},${y(s.pick(d))}`).join(" ")}
            />
          ))}
          {hovered && hover !== null && (
            <g pointerEvents="none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + innerH} stroke={guide} strokeDasharray="3 3" />
              {series.map((s) => (
                <circle
                  key={s.label}
                  cx={x(hover)}
                  cy={y(s.pick(hovered))}
                  r={4}
                  fill={s.color}
                  stroke={dotRing}
                  strokeWidth={2}
                />
              ))}
            </g>
          )}
          <rect
            x={PAD.left}
            y={PAD.top}
            width={innerW}
            height={innerH}
            fill="transparent"
            style={{ touchAction: "pan-y" }}
            onPointerMove={track}
            onPointerDown={track}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {hovered && hover !== null && (
          <Box
            position="absolute"
            top={1}
            left={`${(x(hover) / W) * 100}%`}
            transform={hover > days.length / 2 ? "translateX(calc(-100% - 10px))" : "translateX(10px)"}
            pointerEvents="none"
            zIndex={1}
            bg={tipBg}
            borderWidth="1px"
            borderRadius="md"
            boxShadow="md"
            px={3}
            py={2}
            fontSize="xs"
            whiteSpace="nowrap"
          >
            <Text fontWeight="semibold" mb={1}>
              {tooltipTitle(hovered.date, bucket)}
            </Text>
            {series.map((s) => (
              <HStack key={s.label} justify="space-between" spacing={4}>
                <HStack spacing={1}>
                  <Box w={2} h={2} borderRadius="full" bg={s.color} />
                  <Text>{s.label}</Text>
                </HStack>
                <Text fontWeight="semibold">{s.pick(hovered).toLocaleString()}</Text>
              </HStack>
            ))}
            {hovered.new_users > 0 && (
              <Text mt={1} color="gray.500">
                {hovered.new_users} new user{hovered.new_users === 1 ? "" : "s"} joined
              </Text>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}

// Changing `refreshKey` re-fetches (the page's Refresh button), keeping the chosen range.
export function ActivityPanel({ refreshKey = 0 }: { refreshKey?: number }) {
  const toast = useToast();
  const [range, setRange] = useState(30);
  const [data, setData] = useState<Activity | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const rangeLabel =RANGES.find((r) => r.days === range)?.label ?? `${range} days`;

  useEffect(() => {
    setRefreshing(true);
    getActivity(range)
      .then(setData)
      .catch((e) => toast({ status: "error", title: errorMessage(e, "Could not load activity.") }))
      .finally(() => setRefreshing(false));
  }, [toast, range, refreshKey]);

  function download() {
    setDownloading(true);
    downloadActivityExcel(range)
      .catch((e) => toast({ status: "error", title: errorMessage(e, "Could not download the Excel file.") }))
      .finally(() => setDownloading(false));
  }

  if (data === null) return <LoadingSpinner label="Loading activity…" />;

  const chartProps = { days: data.days, bucket: data.bucket, long: range > 365 };

  return (
    <VStack align="stretch" spacing={4}>
      <Stack direction={{ base: "column", sm: "row" }} justify="space-between" align={{ sm: "center" }}>
        <Text color="gray.600">
          Last {rangeLabel}
          {refreshing && <Spinner size="xs" color="blue.500" ml={2} />}
        </Text>
        <HStack spacing={2} flexWrap="wrap">
          <ButtonGroup size="sm" isAttached flexWrap="wrap" rowGap={1}>
            {RANGES.map((r) => (
              <Button key={r.days} onClick={() => setRange(r.days)} colorScheme="blue" variant={r.days === range ? "solid" : "outline"}>
                {r.label}
              </Button>
            ))}
          </ButtonGroup>
          <Button size="sm" variant="outline" onClick={download} isLoading={downloading} loadingText="Preparing…">
            Download Excel
          </Button>
        </HStack>
      </Stack>
      <SimpleGrid columns={{ base: 1, sm: 3 }} spacing={3}>
        <Stat label="Total users" value={data.total_users} />
        <Stat label="Active users in range" value={data.active_users} />
        <Stat label="Interactions in range" value={data.interactions} />
      </SimpleGrid>
      <Chart
        title="Users"
        {...chartProps}
        series={[
          { label: "Active users", color: "#3182CE", pick: (d) => d.active_users },
          { label: "Total users", color: "#DD6B20", pick: (d) => d.total_users },
        ]}
      />
      <Chart
        title="Interactions"
        {...chartProps}
        series={[{ label: "Interactions", color: "#38A169", pick: (d) => d.interactions }]}
      />
      <Text fontSize="xs" color="gray.500">
        {data.bucket !== "day" &&
          `Each point covers one ${data.bucket}: active users are counted once per ${data.bucket}, and total users is the count at its end. `}
        An interaction is a code run, saved code, lab progress, reading position, bookmark, highlight or review. Each
        record keeps only its latest time, so earlier periods can undercount if a student has come back since.
      </Text>
    </VStack>
  );
}
