import { Box, Grid } from "@chakra-ui/react";
import type { ReactNode } from "react";

import { BottomNav, LeftNav } from "./LeftNav";

// Three columns from the mockup: nav | main | right rail. The rail drops under the main column below `lg`,
// the nav becomes a bottom tab bar below `md`.
export function AppShell({ topbar, children, rail }: { topbar: ReactNode; children: ReactNode; rail: ReactNode }) {
  return (
    <Box maxW="1180px" mx="auto" px={{ base: 3, md: 5 }} pb={{ base: 20, md: 0 }}>
      <Grid templateColumns={{ base: "minmax(0, 1fr)", md: "210px minmax(0, 1fr)", lg: "230px minmax(0, 1fr) 300px" }} columnGap={{ base: 0, md: 7 }}>
        <LeftNav />
        <Box as="main" minW={0}>
          {topbar}
          {children}
          <Box display={{ base: "block", lg: "none" }} mt={8}>
            {rail}
          </Box>
        </Box>
        <Box as="aside" display={{ base: "none", lg: "block" }} pt={5} position="sticky" top={0} alignSelf="start">
          {rail}
        </Box>
      </Grid>
      <BottomNav />
    </Box>
  );
}
