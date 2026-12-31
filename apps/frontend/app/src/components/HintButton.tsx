import { Button } from "@chakra-ui/react";
import { useState } from "react";

import { api } from "../api/client";

export interface Hints {
  list: string[]; // oldest first
  loading: boolean;
  error: string | null;
  request: () => void;
}

// Each request asks the tutor for the next, more specific hint. Hints are free - they never cost points.
// CellResults shows them; HintButton asks for them.
export function useHints(labId: number, cellId: string, getSource: () => string, getOutput?: () => string): Hints {
  const [list, setList] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function request() {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post(`/labs/${labId}/cells/${cellId}/hint`, {
        source: getSource(),
        output: getOutput?.() ?? "",
      });
      setList((prev) => [...prev, response.data.hint]);
    } catch (e) {
      const detail = (e as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail;
      setError(typeof detail === "string" ? detail : "Couldn't get a hint - try again.");
    } finally {
      setLoading(false);
    }
  }

  return { list, loading, error, request };
}

export function HintButton({ hints }: { hints: Hints }) {
  return (
    <Button size="xs" variant="outline" onClick={hints.request} isLoading={hints.loading} alignSelf="start">
      {hints.list.length === 0 ? "Get a hint" : "Another hint"}
    </Button>
  );
}
