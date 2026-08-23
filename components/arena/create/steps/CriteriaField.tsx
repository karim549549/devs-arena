"use client";

import { useFieldArray, type Control, type UseFormRegister } from "react-hook-form";
import { Plus, Sparkles, X } from "lucide-react";
import {
  CRITERIA_MAX_COUNT,
  CRITERION_DESCRIPTION_MAX,
  CRITERION_TITLE_MAX,
  type ArenaFormInput,
} from "@/lib/arena/schema";
import { useMimarSuggestions } from "@/lib/client/useMimarSuggestions";
import { FieldLabel, LineInput, LineTextarea } from "../fields";

/**
 * What entries get judged on, written one criterion at a time.
 *
 * Required on both tracks. The criteria are identical whether a person or
 * Mimar scores against them - only who reads them changes - so this is not a
 * Mimar feature with a manual fallback, it is the rubric, with a button that
 * fills it in.
 *
 * `weight` and `maxScore` are carried but not shown. Mimar sets them, and a
 * host who wants to weight a criterion is a host who has already run an arena;
 * putting four inputs on every row to serve that case would make the common
 * case - two fields, twice - look like paperwork. They register as hidden
 * inputs so a suggestion's weighting survives the round trip.
 */
export function CriteriaField({
  control,
  register,
  error,
  title,
  description,
  difficulty,
  disabled,
}: {
  control: Control<ArenaFormInput>;
  register: UseFormRegister<ArenaFormInput>;
  /** Array-level message: none written, or too many. Row errors sit on the row. */
  error?: string;
  /** The brief so far — what Mimar reads. */
  title: string;
  description: string;
  difficulty?: string;
  /** True while the brief is too thin to ask about. */
  disabled?: boolean;
}) {
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: "criteria",
  });

  const { suggest, isLoading, error: mimarError } = useMimarSuggestions();

  const atLimit = fields.length >= CRITERIA_MAX_COUNT;

  const askMimar = async () => {
    const suggestions = await suggest({ title, description, difficulty });
    if (!suggestions?.length) return;
    // Replace rather than append. Asking a second time means the first answer
    // was not it, and merging two rubrics leaves the creator deleting rows.
    replace(suggestions.slice(0, CRITERIA_MAX_COUNT));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <FieldLabel htmlFor="arena-criterion-title-0" error={error}>
          What they get judged on
        </FieldLabel>
        <span className="font-mono text-[0.68rem] uppercase tracking-wider tabular-nums text-muted-foreground">
          {fields.length} of {CRITERIA_MAX_COUNT}
        </span>
      </div>

      <p className="max-w-[72ch] font-sans text-[0.875rem] leading-relaxed text-muted-foreground">
        Say what a judge should look at — and what a <em>low</em> score looks
        like. A rubric with only a top end is how judging turns into vibes.
      </p>

      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          onClick={askMimar}
          disabled={disabled || isLoading}
          className="flex cursor-pointer items-center gap-1.5 self-start border border-orange bg-orange/10 px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-orange-ink transition-colors hover:bg-orange/20 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
        >
          <Sparkles aria-hidden className="h-3 w-3" />
          {isLoading
            ? "Mimar is reading…"
            : fields.length === 0
              ? "Ask Mimar"
              : "Ask Mimar again"}
        </button>

        {disabled && (
          <p className="font-sans text-[0.875rem] text-muted-foreground">
            Write the brief first — Mimar reads it to work out what matters.
          </p>
        )}

        {mimarError && (
          <p role="status" className="font-sans text-[0.875rem] text-accent">
            {mimarError}
          </p>
        )}
      </div>

      {fields.length > 0 && (
        <ul className="mt-1 flex max-w-[72ch] flex-col gap-px border border-foreground/15 bg-foreground/15">
          {fields.map((field, index) => (
            <li key={field.id} className="flex flex-col gap-2 bg-background p-4">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden
                  className="w-4 shrink-0 text-center font-mono text-[0.875rem] font-bold tabular-nums text-orange-ink"
                >
                  {index + 1}
                </span>

                <LineInput
                  id={`arena-criterion-title-${index}`}
                  aria-label={`Criterion ${index + 1} name`}
                  maxLength={CRITERION_TITLE_MAX}
                  placeholder="Does it work"
                  className="min-w-0 flex-1"
                  {...register(`criteria.${index}.title` as const)}
                />

                <button
                  type="button"
                  onClick={() => remove(index)}
                  aria-label={`Remove criterion ${index + 1}`}
                  className="shrink-0 cursor-pointer border border-transparent p-1.5 text-foreground/45 transition-colors hover:border-foreground/20 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                >
                  <X aria-hidden className="h-3.5 w-3.5" />
                </button>
              </div>

              <LineTextarea
                id={`arena-criterion-description-${index}`}
                aria-label={`Criterion ${index + 1} — what a judge looks at`}
                maxLength={CRITERION_DESCRIPTION_MAX}
                rows={3}
                placeholder="Score low if it does not start, or if the central idea of the brief is missing."
                className="ml-6"
                {...register(`criteria.${index}.description` as const)}
              />

              <input type="hidden" {...register(`criteria.${index}.weight` as const)} />
              <input type="hidden" {...register(`criteria.${index}.maxScore` as const)} />
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        disabled={atLimit}
        onClick={() => append({ title: "", description: "", weight: 1, maxScore: 10 })}
        className="mt-1 flex cursor-pointer items-center gap-1.5 self-start border border-foreground/25 bg-background px-3 py-1.5 font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-foreground transition-colors hover:border-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
      >
        <Plus aria-hidden className="h-3 w-3" />
        {fields.length === 0 ? "Write one yourself" : "Add another"}
      </button>
    </div>
  );
}

export default CriteriaField;
