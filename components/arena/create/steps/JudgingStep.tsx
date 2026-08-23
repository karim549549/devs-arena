"use client";

import type { Control, FieldErrors, UseFormRegister } from "react-hook-form";
import { type ArenaFormInput, type ArenaJudgingMode } from "@/lib/arena/schema";
import { SegmentedChoice, type ChoiceOption } from "../fields";
import { CriteriaField } from "./CriteriaField";

const MODES: readonly ChoiceOption<ArenaJudgingMode>[] = [
  {
    value: "MANUAL",
    label: "You do",
    detail: "You and any judges you invite. Free, no limit",
  },
  {
    value: "MIMAR",
    label: "Mimar does",
    detail: "The judging agent reads every entry. Uses your allowance",
  },
] as const;

/**
 * Who scores this, and what they score it on.
 *
 * One step for both, because they are one decision made in one order: you
 * write what matters, then you say who reads it. Splitting them would put the
 * rubric on a page that never explains what it is for.
 *
 * MANUAL is the default and always will be. The community has to be able to
 * run this platform without us, so the track that costs nothing is the track a
 * host gets by touching nothing — see the design spec. Mimar is the
 * convenience, never the requirement.
 *
 * The criteria editor is create-only. A rubric is versioned and freezes when
 * submissions open, so rewriting one from the edit form is a different job
 * with different rules; this step keeps the switch editable and leaves the
 * rubric to the surface that owns versioning.
 */
export function JudgingStep({
  control,
  register,
  errors,
  judgingMode,
  onJudgingModeChange,
  title,
  description,
  difficulty,
  showCriteria,
}: {
  control: Control<ArenaFormInput>;
  register: UseFormRegister<ArenaFormInput>;
  errors: FieldErrors<ArenaFormInput>;
  judgingMode: ArenaJudgingMode;
  onJudgingModeChange: (next: ArenaJudgingMode) => void;
  title: string;
  description: string;
  difficulty?: string;
  /** False in edit mode, where the rubric is owned elsewhere. */
  showCriteria: boolean;
}) {
  // Mimar reads the brief, so there has to be a brief. The schema's own floor
  // is 20 characters; matching it here means the button explains itself before
  // the request fails rather than after.
  const briefTooThin = !title?.trim() || (description?.trim().length ?? 0) < 20;

  return (
    <div className="flex flex-col gap-10">
      <SegmentedChoice<ArenaJudgingMode>
        label="Who scores the entries"
        hint="You can change this until submissions open"
        name="judgingMode"
        options={MODES}
        value={judgingMode}
        onChange={onJudgingModeChange}
      />

      {judgingMode === "MIMAR" && (
        <p className="-mt-6 max-w-[72ch] border-l-2 border-orange/40 pl-3 font-sans text-[0.875rem] leading-relaxed text-muted-foreground">
          Mimar scores every entry against the criteria below and writes each
          team feedback on what it found. You still see everything before the
          board goes up.
        </p>
      )}

      {showCriteria && (
        <CriteriaField
          control={control}
          register={register}
          error={errors.criteria?.message ?? errors.criteria?.root?.message}
          title={title ?? ""}
          description={description ?? ""}
          difficulty={difficulty}
          disabled={briefTooThin}
        />
      )}
    </div>
  );
}

export default JudgingStep;
