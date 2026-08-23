"use client";

import { useCallback, useState } from "react";
import { logger } from "@/lib/client/logger";
// Type-only, and from `types.ts` rather than the package index on purpose: the
// index re-exports the Gemini adapter, which pulls the `ai` SDK into whatever
// bundle imports it. A type import is erased at compile time and `types.ts`
// imports nothing, so nothing follows it into the client bundle.
import type { SuggestedCriterion } from "@/lib/mimar/types";

export interface UseMimarSuggestionsArgs {
  title: string;
  description: string;
  difficulty?: string;
  count?: number;
}

/**
 * Asks Mimar what this brief should be judged on.
 *
 * The request state lives here rather than in the step component because the
 * step is already a form section with a field array in it, and a fetch with
 * three states is the kind of thing that quietly turns a layout component into
 * a controller.
 *
 * Returns the criteria and lets the caller decide what to do with them. The
 * caller owns the form, and "replace what is there" versus "append" is a
 * question about the creator's work, not about the request.
 */
export function useMimarSuggestions() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const suggest = useCallback(
    async (args: UseMimarSuggestionsArgs): Promise<SuggestedCriterion[] | null> => {
      setIsLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/arena/rubric/suggest", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: args.title,
            brief: args.description,
            difficulty: args.difficulty,
            count: args.count,
          }),
        });

        const body = await res.json();

        if (!res.ok || body.error) {
          setError(body.error || "Mimar could not read that brief.");
          return null;
        }

        return (body.criteria ?? []) as SuggestedCriterion[];
      } catch (err) {
        logger.error("Mimar suggestion request failed", {
          error: err instanceof Error ? err.message : String(err),
        });
        setError("Network error. Mimar was not reached.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { suggest, isLoading, error };
}
