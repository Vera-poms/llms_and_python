import { Box, HStack, Text, VStack, useColorMode } from "@chakra-ui/react";
import { LogOut, Map, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

interface Item {
  key: string;
  label: string;
  icon: ReactNode;
  active?: boolean;
  onClick: () => void;
}

function useNavItems(): Item[] {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { colorMode, toggleColorMode } = useColorMode();
  const dark = colorMode === "dark";

  return [
    { key: "learn", label: "Learn", icon: <Map size={22} aria-hidden />, active: true, onClick: () => navigate("/labs") },
    { key: "theme", label: dark ? "Light" : "Dark", icon: dark ? <Sun size={22} aria-hidden /> : <Moon size={22} aria-hidden />, onClick: toggleColorMode },
    {
      key: "logout",
      label: "Log out",
      icon: <LogOut size={22} aria-hidden />,
      onClick: () => {
        logout();
        navigate("/login");
      },
    },
  ];
}

// Desktop: vertical nav in the left column.
export function LeftNav({ current = "learn" }: { current?: string }) {
  const items = useNavItems();
  return (
    <Box as="nav" aria-label="Main" position="sticky" top={0} h="100vh" py={6} pr={4} borderRightWidth="2px" display={{ base: "none", md: "block" }}>
      <Text fontSize="xl" fontWeight="900" color="red.500" mb={6} letterSpacing="-0.02em">
        LLM Foundations
      </Text>
      <VStack align="stretch" spacing={1.5}>
        {items.map((it) => {
          const on = it.key === current;
          return (
            <HStack
              key={it.key}
              as="button"
              type="button"
              spacing={3}
              px={3.5}
              py={3}
              borderRadius="14px"
              borderWidth="2px"
              borderColor={on ? "red.500" : "transparent"}
              bg={on ? "red.50" : "transparent"}
              _dark={{ bg: on ? "whiteAlpha.100" : "transparent" }}
              color={on ? "red.500" : "muted-text"}
              fontWeight="800"
              textTransform="uppercase"
              fontSize="sm"
              letterSpacing="0.05em"
              aria-current={on ? "page" : undefined}
              _hover={{ bg: on ? undefined : "blackAlpha.50", _dark: { bg: on ? undefined : "whiteAlpha.100" } }}
              onClick={it.onClick}
            >
              {it.icon}
              <span>{it.label}</span>
            </HStack>
          );
        })}
      </VStack>
    </Box>
  );
}

// Phone: the same items as a bottom tab bar.
export function BottomNav({ current = "learn" }: { current?: string }) {
  const items = useNavItems();
  return (
    <HStack
      as="nav"
      aria-label="Main"
      display={{ base: "flex", md: "none" }}
      position="fixed"
      bottom={0}
      left={0}
      right={0}
      zIndex="banner"
      bg="chakra-body-bg"
      borderTopWidth="2px"
      justify="space-around"
      py={2}
    >
      {items.map((it) => (
        <VStack key={it.key} as="button" type="button" spacing={0.5} color={it.key === current ? "red.500" : "muted-text"} fontSize="xs" fontWeight="800" aria-label={it.label} onClick={it.onClick}>
          {it.icon}
          <span>{it.label}</span>
        </VStack>
      ))}
    </HStack>
  );
}
