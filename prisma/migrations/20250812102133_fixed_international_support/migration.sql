/*
  Warnings:

  - You are about to drop the column `city` on the `matches` table. All the data in the column will be lost.
  - You are about to drop the column `country` on the `matches` table. All the data in the column will be lost.
  - You are about to drop the column `match_date` on the `matches` table. All the data in the column will be lost.
  - You are about to drop the column `short_code` on the `teams` table. All the data in the column will be lost.
  - Added the required column `start_time` to the `matches` table without a default value. This is not possible if the table is not empty.
  - Added the required column `short_name` to the `teams` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_leagues" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "short_name" TEXT,
    "description" TEXT,
    "country" TEXT,
    "league_type" TEXT NOT NULL DEFAULT 'T20',
    "format" TEXT DEFAULT 'T20',
    "season" TEXT DEFAULT '2024',
    "start_date" DATETIME NOT NULL,
    "end_date" DATETIME NOT NULL,
    "logo_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_leagues" ("country", "created_at", "description", "end_date", "id", "is_active", "league_type", "logo_url", "name", "season", "short_name", "start_date", "updated_at") SELECT "country", "created_at", "description", "end_date", "id", coalesce("is_active", true) AS "is_active", coalesce("league_type", 'T20') AS "league_type", "logo_url", "name", "season", "short_name", "start_date", "updated_at" FROM "leagues";
DROP TABLE "leagues";
ALTER TABLE "new_leagues" RENAME TO "leagues";
CREATE INDEX "leagues_country_idx" ON "leagues"("country");
CREATE INDEX "leagues_league_type_idx" ON "leagues"("league_type");
CREATE INDEX "leagues_is_active_idx" ON "leagues"("is_active");
CREATE TABLE "new_matches" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "league_id" TEXT NOT NULL,
    "team1_id" TEXT NOT NULL,
    "team2_id" TEXT NOT NULL,
    "start_time" DATETIME NOT NULL,
    "venue" TEXT,
    "tournament" TEXT,
    "stage" TEXT NOT NULL DEFAULT 'group',
    "format" TEXT NOT NULL DEFAULT 'T20',
    "status" TEXT NOT NULL DEFAULT 'scheduled',
    "toss_winner_id" TEXT,
    "toss_decision" TEXT,
    "winner_id" TEXT,
    "win_margin" TEXT,
    "espn_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "matches_team2_id_fkey" FOREIGN KEY ("team2_id") REFERENCES "teams" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "matches_team1_id_fkey" FOREIGN KEY ("team1_id") REFERENCES "teams" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "matches_league_id_fkey" FOREIGN KEY ("league_id") REFERENCES "leagues" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_matches" ("created_at", "espn_id", "format", "id", "league_id", "stage", "status", "team1_id", "team2_id", "toss_decision", "toss_winner_id", "updated_at", "venue", "win_margin", "winner_id") SELECT "created_at", "espn_id", "format", "id", "league_id", "stage", "status", "team1_id", "team2_id", "toss_decision", "toss_winner_id", "updated_at", "venue", "win_margin", "winner_id" FROM "matches";
DROP TABLE "matches";
ALTER TABLE "new_matches" RENAME TO "matches";
CREATE UNIQUE INDEX "matches_espn_id_key" ON "matches"("espn_id");
CREATE INDEX "matches_espn_id_idx" ON "matches"("espn_id");
CREATE INDEX "matches_start_time_idx" ON "matches"("start_time");
CREATE INDEX "matches_status_idx" ON "matches"("status");
CREATE INDEX "matches_league_id_idx" ON "matches"("league_id");
CREATE INDEX "matches_venue_idx" ON "matches"("venue");
CREATE TABLE "new_players" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "team_id" TEXT NOT NULL,
    "nationality" TEXT,
    "credit_value" INTEGER NOT NULL DEFAULT 10,
    "espn_id" TEXT,
    "headshot" TEXT,
    "jersey" TEXT,
    "age" INTEGER,
    "experience" INTEGER,
    "batting_style" TEXT,
    "bowling_style" TEXT,
    "biography" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "players_team_id_fkey" FOREIGN KEY ("team_id") REFERENCES "teams" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_players" ("age", "batting_style", "bowling_style", "created_at", "credit_value", "espn_id", "experience", "headshot", "id", "jersey", "name", "nationality", "role", "team_id", "updated_at") SELECT "age", "batting_style", "bowling_style", "created_at", "credit_value", "espn_id", "experience", "headshot", "id", "jersey", "name", "nationality", "role", "team_id", "updated_at" FROM "players";
DROP TABLE "players";
ALTER TABLE "new_players" RENAME TO "players";
CREATE UNIQUE INDEX "players_espn_id_key" ON "players"("espn_id");
CREATE INDEX "players_espn_id_idx" ON "players"("espn_id");
CREATE INDEX "players_team_id_idx" ON "players"("team_id");
CREATE INDEX "players_nationality_idx" ON "players"("nationality");
CREATE TABLE "new_teams" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "short_name" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'Unknown',
    "city" TEXT,
    "logo_url" TEXT,
    "espn_id" TEXT,
    "team_type" TEXT NOT NULL DEFAULT 'domestic',
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_teams" ("city", "country", "created_at", "espn_id", "id", "logo_url", "name", "team_type", "updated_at") SELECT "city", coalesce("country", 'Unknown') AS "country", "created_at", "espn_id", "id", "logo_url", "name", coalesce("team_type", 'domestic') AS "team_type", "updated_at" FROM "teams";
DROP TABLE "teams";
ALTER TABLE "new_teams" RENAME TO "teams";
CREATE UNIQUE INDEX "teams_name_key" ON "teams"("name");
CREATE UNIQUE INDEX "teams_espn_id_key" ON "teams"("espn_id");
CREATE INDEX "teams_espn_id_idx" ON "teams"("espn_id");
CREATE INDEX "teams_country_idx" ON "teams"("country");
CREATE INDEX "teams_team_type_idx" ON "teams"("team_type");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
