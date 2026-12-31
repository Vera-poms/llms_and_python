import { Button, ButtonProps } from "@chakra-ui/react";
import { ChevronDown, ChevronRight } from "lucide-react";

// The arrow button that opens and closes a section of a cell (output, a hint, or both together).
export function CollapseToggle({ open, children, ...props }: ButtonProps & { open: boolean }) {
  const Icon = open ? ChevronDown : ChevronRight;
  return (
    <Button size="xs" variant="ghost" alignSelf="start" leftIcon={<Icon size={14} aria-hidden />} aria-expanded={open} {...props}>
      {children}
    </Button>
  );
}
