-- Who scores an arena. MANUAL is the default and always free: the creator, plus
-- judges he invites, scores the submissions and orders them, and that order is
-- the leaderboard. MIMAR hands the same rubric to the judging agent.
--
-- Expand-only on purpose. Local and Vercel share one database, so a deployed
-- build sixteen commits old is selecting from this table right now; a new column
-- with a default is invisible to it, where a drop or a rename would not be.
CREATE TYPE "JudgingMode" AS ENUM ('MANUAL', 'MIMAR');

ALTER TABLE "arenas" ADD COLUMN     "judgingMode" "JudgingMode" NOT NULL DEFAULT 'MANUAL';
