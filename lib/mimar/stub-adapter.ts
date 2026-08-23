import { clampCount } from "./prompts";
import type {
  Mimar,
  MimarLogger,
  SuggestCriteriaRequest,
  SuggestCriteriaResult,
  SuggestedCriterion,
} from "./types";

export const STUB_MIMAR_NAME = "stub";

export const STUB_MIMAR_BANNER =
  "[STUB MIMAR] Generic placeholder criteria. No model was called. Do not ship a rubric built from these.";

/**
 * Deliberately generic, and deliberately says so.
 *
 * The whole value of the real thing is criteria specific to one brief. These
 * are the opposite, so nobody can mistake stub output for a working Mimar — and
 * the banner rides along in every description in case one ends up on a screen.
 */
const PLACEHOLDER_CRITERIA: readonly SuggestedCriterion[] = [
  {
    title: "Does it work",
    description:
      "Does the submitted build actually run and do the thing the brief asked for? Score low if it " +
      "does not start, or if the central idea of the brief is missing. " +
      STUB_MIMAR_BANNER,
    weight: 1,
    maxScore: 10,
  },
  {
    title: "Answers the brief",
    description:
      "How directly does this respond to what was asked, rather than to a nearby easier problem? " +
      "Score low for a generic project that could have been submitted to any arena. " +
      STUB_MIMAR_BANNER,
    weight: 1,
    maxScore: 10,
  },
  {
    title: "The demo",
    description:
      "These events end in a demo, and the demo is the point. Does the entry show well — is there " +
      "something to look at? Score low if there is nothing anyone could be shown. " +
      STUB_MIMAR_BANNER,
    weight: 1,
    maxScore: 10,
  },
];

export interface StubMimarOptions {
  logger: MimarLogger;
}

export function createStubMimar({ logger }: StubMimarOptions): Mimar {
  return {
    name: STUB_MIMAR_NAME,

    async suggestCriteria(req: SuggestCriteriaRequest): Promise<SuggestCriteriaResult> {
      logger.warn("Stub Mimar used: returning placeholder criteria, no model was called", {
        title: req.title,
      });

      return {
        criteria: PLACEHOLDER_CRITERIA.slice(0, clampCount(req.count)).map((c) => ({ ...c })),
        model: STUB_MIMAR_NAME,
      };
    },
  };
}
