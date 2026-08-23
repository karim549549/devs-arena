/**
 * The Mimar port.
 *
 * Mimar is not a model. It is Gemini plus this repo's prompt layer, its output
 * schemas and — later — repo ingestion, scoring and quota accounting. Naming it
 * matters for more than branding: on a board, "judged by Mimar" and "judged by
 * @someone" are different actors, and entrants are owed that distinction.
 *
 * This file defines the seam so everything above it can be written, typechecked
 * and tested without a network or an API key.
 *
 * Nothing here imports Prisma, Supabase, or a logger implementation. Adapters
 * receive a `MimarLogger` rather than importing `lib/server/logger.ts`, because
 * that module is marked `server-only` and throws on import outside a React
 * Server Component — including under `node --test`. Same reason the criterion
 * shape is declared here rather than imported from `lib/arena/rubric-service.ts`:
 * that module is `server-only` too. The two are structurally compatible on
 * purpose, so a suggestion can be handed straight to `createRubric`.
 */

/** What the creator has written so far. All of it is THEIR OWN text. */
export interface SuggestCriteriaRequest {
  title: string;
  /** The brief. Free text, and the only thing Mimar really reasons about. */
  brief: string;
  /** e.g. "NOVICE" | "INTERMEDIATE" | ... — passed through as a hint, not validated here. */
  difficulty?: string;
  /** e.g. "FRONTEND_MOBILE". Same: a hint. */
  domain?: string;
  /** How many domain criteria to propose. Adapters clamp this. */
  count?: number;
}

/**
 * Structurally compatible with `CriterionInput` in `lib/arena/rubric-service.ts`,
 * so a suggestion the creator accepts can go straight into `createRubric`.
 */
export interface SuggestedCriterion {
  title: string;
  description: string;
  weight: number;
  maxScore: number;
}

export interface SuggestCriteriaResult {
  criteria: SuggestedCriterion[];
  /** The model that produced this, recorded so a suggestion is always attributable. */
  model: string;
}

export interface Mimar {
  /**
   * Proposes domain-specific rubric criteria from a brief.
   *
   * Suggestion only: this never writes. The creator edits the draft and
   * `createRubric` remains the sole thing that persists a rubric, which is what
   * keeps a human on the gate.
   */
  suggestCriteria(req: SuggestCriteriaRequest): Promise<SuggestCriteriaResult>;
  /**
   * Identifies the adapter behind a result. Persist it alongside anything
   * stored: a verdict is only as trustworthy as what produced it, and
   * `STUB_MIMAR_NAME` output is worth nothing.
   */
  readonly name: string;
}

/**
 * Structurally identical to the `Logger` interface in `lib/server/logger.ts` and
 * `lib/client/logger.ts`, so either satisfies it without an adapter. Same policy:
 * `error` for something that broke, `warn` for something security- or
 * reliability-relevant, nothing on the success path.
 */
export interface MimarLogger {
  error(message: string, context?: Record<string, unknown>): void;
  warn(message: string, context?: Record<string, unknown>): void;
}

/** The slice of the environment Mimar reads. Injected so it can be faked. */
export type MimarEnv = Record<string, string | undefined>;
