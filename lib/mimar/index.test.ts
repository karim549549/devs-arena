import { test } from "node:test";
import assert from "node:assert/strict";
import {
  assertRealMimar,
  createStubMimar,
  getMimar,
  isMimarConfigured,
  MimarConfigError,
  createGeminiMimar,
  GEMINI_MIMAR_NAME,
  STUB_MIMAR_BANNER,
  STUB_MIMAR_NAME,
  suggestCriteriaRequestSchema,
  MAX_SUGGESTED_CRITERIA,
  type MimarEnv,
  type MimarLogger,
} from "./index";
import { clampCount } from "./prompts";

interface LogEntry {
  level: "error" | "warn";
  message: string;
  context?: Record<string, unknown>;
}

/** Recording logger, so tests can assert what Mimar announced. */
function recordingLogger(): MimarLogger & { entries: LogEntry[] } {
  const entries: LogEntry[] = [];
  return {
    entries,
    error: (message, context) => entries.push({ level: "error", message, context }),
    warn: (message, context) => entries.push({ level: "warn", message, context }),
  };
}

const NO_KEY: MimarEnv = {};
const WITH_KEY: MimarEnv = { GOOGLE_GENERATIVE_AI_API_KEY: "test-key" };

// --- adapter selection ----------------------------------------------------

test("no API key selects the stub", () => {
  assert.equal(getMimar(recordingLogger(), NO_KEY).name, STUB_MIMAR_NAME);
});

test("an API key selects Gemini", () => {
  assert.equal(getMimar(recordingLogger(), WITH_KEY).name, GEMINI_MIMAR_NAME);
});

test("a blank API key is not a key", () => {
  const mimar = getMimar(recordingLogger(), { GOOGLE_GENERATIVE_AI_API_KEY: "   " });
  assert.equal(mimar.name, STUB_MIMAR_NAME);
});

test("createGeminiMimar throws rather than degrading when the key is missing", () => {
  assert.throws(() => createGeminiMimar(recordingLogger(), NO_KEY), MimarConfigError);
});

test("isMimarConfigured reports whether the real adapter can run", () => {
  assert.equal(isMimarConfigured(NO_KEY), false);
  assert.equal(isMimarConfigured(WITH_KEY), true);
});

// --- the stub must stay identifiable --------------------------------------

test("assertRealMimar rejects the stub and passes the real adapter through", () => {
  const logger = recordingLogger();
  assert.throws(() => assertRealMimar(createStubMimar({ logger })), /stub Mimar is active/);
  const real = createGeminiMimar(logger, WITH_KEY);
  assert.equal(assertRealMimar(real), real);
});

test("stub output is labelled in the model field, in the text, and in the log", async () => {
  const logger = recordingLogger();
  const result = await createStubMimar({ logger }).suggestCriteria({
    title: "The most devious video player",
    brief: "Build a video player that is technically correct and emotionally unbearable.",
  });

  assert.equal(result.model, STUB_MIMAR_NAME);
  assert.ok(result.criteria.length > 0);
  for (const criterion of result.criteria) {
    assert.ok(
      criterion.description.includes(STUB_MIMAR_BANNER),
      "every stub description carries the banner"
    );
  }
  assert.equal(logger.entries.length, 1);
  assert.equal(logger.entries[0].level, "warn");
});

// --- request shaping ------------------------------------------------------

test("clampCount defaults, floors and caps", () => {
  assert.equal(clampCount(undefined), 4);
  assert.equal(clampCount(1), 3);
  assert.equal(clampCount(99), MAX_SUGGESTED_CRITERIA);
  assert.equal(clampCount(5), 5);
});

test("the request schema refuses a brief too thin to reason about", () => {
  const tooShort = suggestCriteriaRequestSchema.safeParse({ title: "Arena", brief: "build a thing" });
  assert.equal(tooShort.success, false);

  const ok = suggestCriteriaRequestSchema.safeParse({
    title: "Arena",
    brief: "Build a video player that is technically correct and emotionally unbearable.",
  });
  assert.equal(ok.success, true);
});
