import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { generateObject } from "ai";
import { buildSuggestCriteriaPrompt, clampCount, SUGGEST_CRITERIA_SYSTEM } from "./prompts";
import { suggestCriteriaResponseSchema } from "./schema";
import type {
  Mimar,
  MimarEnv,
  MimarLogger,
  SuggestCriteriaRequest,
  SuggestCriteriaResult,
} from "./types";

export const GEMINI_MIMAR_NAME = "gemini";

/** Used when `MIMAR_MODEL` is unset. Flash-class: this runs per submission later. */
export const DEFAULT_MIMAR_MODEL = "gemini-3.7-flash";

export class MimarConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MimarConfigError";
  }
}

/**
 * The real Mimar: Gemini behind this repo's prompt layer and output schemas.
 *
 * Throws on missing credentials rather than degrading to the stub. A judging
 * agent that quietly stops being real is the single most damaging failure mode
 * available here — see the note on `getMimar`.
 */
export function createGeminiMimar(logger: MimarLogger, env: MimarEnv): Mimar {
  const apiKey = env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) {
    throw new MimarConfigError(
      "GOOGLE_GENERATIVE_AI_API_KEY is not set. Mimar cannot run without it."
    );
  }

  const modelId = env.MIMAR_MODEL?.trim() || DEFAULT_MIMAR_MODEL;
  const google = createGoogleGenerativeAI({ apiKey });

  return {
    name: GEMINI_MIMAR_NAME,

    async suggestCriteria(req: SuggestCriteriaRequest): Promise<SuggestCriteriaResult> {
      try {
        const { object } = await generateObject({
          model: google(modelId),
          schema: suggestCriteriaResponseSchema,
          system: SUGGEST_CRITERIA_SYSTEM,
          prompt: buildSuggestCriteriaPrompt(req),
        });

        return {
          // Clamped again on the way out: the schema caps the array, but the
          // creator asked for a specific number and the model is not obliged
          // to have honoured it.
          criteria: object.criteria.slice(0, clampCount(req.count)),
          model: modelId,
        };
      } catch (error) {
        logger.error("Mimar failed to suggest rubric criteria", {
          model: modelId,
          message: error instanceof Error ? error.message : String(error),
        });
        throw error;
      }
    },
  };
}
