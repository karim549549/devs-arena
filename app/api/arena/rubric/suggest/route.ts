import { NextResponse, type NextRequest } from "next/server";
import {
  assertRealMimar,
  getMimar,
  isMimarConfigured,
  suggestCriteriaRequestSchema,
} from "@/lib/mimar";
import { requireUser } from "@/lib/server/auth/require-user";
import { withApiErrorHandling } from "@/lib/server/api-route";
import { checkRateLimit, rateLimitResponse } from "@/lib/server/rate-limit";
import { logger } from "@/lib/server/logger";

/**
 * Mimar reads a brief and proposes what entries should be judged on.
 *
 * Free on both tracks, and deliberately so. This is one request on text the
 * creator wrote themselves, it is how a creator meets Mimar at all, and giving
 * it away makes the free community track better rather than worse. What is
 * metered is Mimar *judging* - see the design spec.
 *
 * This route WRITES NOTHING. It returns a draft the creator edits, and
 * `createRubric` remains the only thing that persists a rubric. That is what
 * keeps a human on the gate, and it is why a bad suggestion costs a click
 * rather than a migration.
 */
export async function POST(request: NextRequest) {
  return withApiErrorHandling(
    "Mimar criteria suggestion API error",
    async () => {
      const auth = await requireUser();
      if ("response" in auth) return auth.response;
      const { user } = auth;

      // 503 rather than a stub response. The stub returns three generic
      // sentences that fit any brief, and a creator who cannot tell it from the
      // real thing would post a rubric that scores every arena identically.
      if (!isMimarConfigured()) {
        return NextResponse.json(
          { error: "Mimar is not available right now. Write the criteria yourself for now." },
          { status: 503 }
        );
      }

      // Keyed on the authenticated user, like arena creation: this spends money
      // per call, and an authenticated id cannot be spoofed the way a forwarded
      // IP can. Twenty an hour is generous for writing one rubric and cheap
      // enough that a stuck retry loop cannot run up a bill.
      const limit = checkRateLimit(`mimar-suggest:${user.id}`, {
        limit: 20,
        windowMs: 3_600_000,
      });
      if (!limit.ok) return rateLimitResponse(limit.retryAfterSeconds);

      const body = await request.json();
      const parsed = suggestCriteriaRequestSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: "Write a bit more of the brief first.", details: parsed.error.format() },
          { status: 400 }
        );
      }

      // Throws if the stub somehow got selected between the check above and
      // here. One line, and it turns "we shipped the stub" into a failed
      // request rather than a rubric nobody can tell is generic.
      const mimar = assertRealMimar(getMimar(logger));
      const result = await mimar.suggestCriteria(parsed.data);

      return NextResponse.json({ criteria: result.criteria, model: result.model });
    },
    "Mimar could not suggest criteria. Write them yourself, or try again.",
    request
  );
}
