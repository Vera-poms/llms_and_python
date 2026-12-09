import { Box, Button, Text } from "@chakra-ui/react";
import { ArrowLeft, Check } from "lucide-react";

import { usePager } from "./labPager";

// Fixed bar at the bottom of the lab page: Previous, a short hint, and the main button.
// Next moves through the pages; on the last page the main button is "Complete lab", which only turns on once
// the server has marked the lab done (earned by passing every exercise and the project).
export function LabActionBar({ done, jumped, onFinish }: { done: boolean; jumped: boolean; onFinish: () => void }) {
  const pager = usePager();
  if (!pager) return null;
  const last = Math.max(pager.titles.length - 1, 0);
  const atEnd = pager.page >= last;

  let hint: React.ReactNode = (
    <>
      Page <b>{pager.page + 1}</b> of {pager.titles.length}: {pager.titles[pager.page]}
    </>
  );
  if (atEnd) {
    hint = done ? (
      jumped ? (
        <>
          <b>Skipped with the jump test.</b> This lab is marked done, but you have not practised it yet.
        </>
      ) : (
        <>
          <b>All set!</b> Every exercise and the project are passed.
        </>
      )
    ) : (
      <>Pass every exercise and the project to complete this lab.</>
    );
  }

  return (
    <Box position="fixed" left={0} right={0} bottom={0} zIndex="sticky" bg="card-bg" borderTopWidth="2px" px={{ base: 3, md: 6 }} py={3} pb={{ base: 3, md: 4 }}>
      <Box maxW={{ base: "1152px", xl: "1360px" }} mx="auto" display="flex" justifyContent="space-between" alignItems="center" gap={3}>
        <Button variant="outline" size="md" leftIcon={<ArrowLeft size={16} aria-hidden />} isDisabled={pager.page === 0} onClick={() => pager.go(pager.page - 1)}>
          Previous
        </Button>
        <Text flex="1" minW={0} textAlign="center" color="muted-text" fontSize="sm" noOfLines={2} display={{ base: "none", sm: "block" }}>
          {hint}
        </Text>
        {atEnd ? (
          <Button colorScheme="red" size="lg" px={{ base: 5, md: 8 }} textTransform="uppercase" isDisabled={!done} leftIcon={done ? <Check size={18} aria-hidden /> : undefined} onClick={onFinish}>
            {done ? "Back to labs" : "Complete lab"}
          </Button>
        ) : (
          <Button colorScheme="red" size="lg" px={{ base: 5, md: 8 }} textTransform="uppercase" onClick={() => pager.go(pager.page + 1)}>
            Next
          </Button>
        )}
      </Box>
    </Box>
  );
}
