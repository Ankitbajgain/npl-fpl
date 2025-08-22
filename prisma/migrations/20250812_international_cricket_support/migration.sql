-- AlterTable
ALTER TABLE "teams" ADD COLUMN "country" TEXT DEFAULT 'Unknown';
ALTER TABLE "teams" ADD COLUMN "city" TEXT;
ALTER TABLE "teams" ADD COLUMN "team_type" TEXT DEFAULT 'domestic';

-- AlterTable
ALTER TABLE "players" ADD COLUMN "nationality" TEXT DEFAULT 'Unknown';
ALTER TABLE "players" ADD COLUMN "batting_style" TEXT;
ALTER TABLE "players" ADD COLUMN "bowling_style" TEXT;

-- AlterTable
ALTER TABLE "leagues" ADD COLUMN "short_name" TEXT;
ALTER TABLE "leagues" ADD COLUMN "country" TEXT DEFAULT 'International';
ALTER TABLE "leagues" ADD COLUMN "league_type" TEXT DEFAULT 'T20';
ALTER TABLE "leagues" ADD COLUMN "season" TEXT DEFAULT '2024';
ALTER TABLE "leagues" ADD COLUMN "description" TEXT;
ALTER TABLE "leagues" ADD COLUMN "logo_url" TEXT;
ALTER TABLE "leagues" ADD COLUMN "is_active" BOOLEAN DEFAULT true;

-- AlterTable
ALTER TABLE "matches" ADD COLUMN "venue" TEXT;
ALTER TABLE "matches" ADD COLUMN "city" TEXT;
ALTER TABLE "matches" ADD COLUMN "country" TEXT;
ALTER TABLE "matches" ADD COLUMN "toss_winner_id" TEXT;
ALTER TABLE "matches" ADD COLUMN "toss_decision" TEXT;
ALTER TABLE "matches" ADD COLUMN "winner_id" TEXT;
ALTER TABLE "matches" ADD COLUMN "win_margin" TEXT;

-- CreateIndex
CREATE INDEX "teams_country_idx" ON "teams"("country");
CREATE INDEX "teams_team_type_idx" ON "teams"("team_type");
CREATE INDEX "players_nationality_idx" ON "players"("nationality");
CREATE INDEX "leagues_country_idx" ON "leagues"("country");
CREATE INDEX "leagues_league_type_idx" ON "leagues"("league_type");
CREATE INDEX "leagues_is_active_idx" ON "leagues"("is_active");
CREATE INDEX "matches_league_id_idx" ON "matches"("league_id");
CREATE INDEX "matches_country_idx" ON "matches"("country");
