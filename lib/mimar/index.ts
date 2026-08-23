import { createGeminiMimar } from "./gemini-adapter";
import { createStubMimar, STUB_MIMAR_NAME } from "./stub-adapter";
import type { Mimar, MimarEnv, MimarLogger } from "./types";

export type {
  Mimar,
  MimarEnv,
  MimarLogger,
  SuggestCriteriaRequest,
  SuggestCriteriaResult,
  SuggestedCriterion,
} from "./types";
export {
  createGeminiMimar,
  MimarConfigError,
  GEMINI_MIMAR_NAME,
  DEFAULT_MIMAR_MODEL,
} from "./gemini-adapter";
export { createStubMimar, STUB_MIMAR_NAME, STUB_MIMAR_BANNER } from "./stub-adapter";
export {
  suggestCriteriaRequestSchema,
  suggestCriteriaResponseSchema,
  MIN_SUGGESTED_CRITERIA,
  MAX_SUGGESTED_CRITERIA,
} from "./schema";
export { SUGGEST_CRITERIA_SYSTEM } from "./prompts";

/**
 * Selects the Mimar for the current environment.
 *
 * `GOOGLE_GENERATIVE_AI_API_KEY` present -> Gemini. Absent -> the stub.
 *
 * THE STUB MUST NEVER BE SELECTED WHERE ITS OUTPUT IS KEPT. It calls no model;
 * its criteria are three generic sentences, and a rubric built from them scores
 * every arena identically. Today that only wastes a creator's time. Once Mimar
 * scores submissions, the same fallback would hand out ratings from a function
 * that never read the work — so the guards belong here now, not later:
 *
 *   1. Fail closed on half-configuration. `createGeminiMimar` throws
 *      `MimarConfigError` when the key is missing rather than falling back. A
 *      misconfigured env must break loudly, never quietly downgrade to a fake
 *      judge.
 *   2. Detect it at boot. Call `assertRealMimar(getMimar(logger))` wherever
 *      Mimar output is persisted. One line, and it turns "we shipped the stub"
 *      from a data incident into a failed deploy.
 *   3. Detect it after the fact. Every stub result carries
 *      `model === STUB_MIMAR_NAME`, a `STUB_MIMAR_BANNER` in each description,
 *      and a logged warning. Store the model name with anything derived from
 *      Mimar and stub output stays identifiable forever.
 *
 * `logger` and `env` are parameters, not imports, because `lib/server/logger.ts`
 * is `server-only` and throws when imported outside a React Server Component —
 * including under `node --test`. Pass the server logger from any API route; it
 * satisfies `MimarLogger` structurally.
 */
export function getMimar(logger: MimarLogger, env: MimarEnv = process.env): Mimar {
  if (env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()) {
    return createGeminiMimar(logger, env);
  }
  return createStubMimar({ logger });
}

/**
 * Throws if `mimar` is the placeholder stub. Call this anywhere Mimar's output
 * is stored, scored against, or shown to an entrant as a judgment.
 */
export function assertRealMimar(mimar: Mimar): Mimar {
  if (mimar.name === STUB_MIMAR_NAME) {
    throw new Error(
      "The stub Mimar is active: it calls no model and its output is generic placeholder text. " +
        "Set GOOGLE_GENERATIVE_AI_API_KEY."
    );
  }
  return mimar;
}

/** True when the real adapter is configured. For surfaces that offer Mimar conditionally. */
export function isMimarConfigured(env: MimarEnv = process.env): boolean {
  return Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

