# Development Reference Guide

## Copilot Context Files

This directory contains reference documentation designed to provide GitHub Copilot with complete context for the Fantasy Cricket API project.

### Key Files

1. **`fantasy_flow.md`** - Complete user journey and business logic flow
2. **`db_erd.md`** - Database structure and relationships
3. **`scoring_rules.md`** - Detailed point calculation rules and examples

### Usage for Copilot

When working on this project, keep these files open in your editor alongside your code. This ensures Copilot has full context for:

- **API Endpoints**: Correct table joins and relationships
- **Validation Logic**: Stage-based rules and constraints
- **Point Calculation**: Exact scoring formulas and multipliers
- **Database Queries**: Proper foreign key relationships

### Quick Reference

#### Stage Rules

- **League**: Max 3 players per team
- **Semi**: Max 4 players per team
- **Final**: Max 6 players per team

#### Scoring Formula

```
Points = runs + (fours × 1) + (sixes × 2) + milestones
If favourite_team: Points × 1.25
```

#### Key Tables

- `MATCHES.stage` → controls validation rules
- `USERS.favourite_team_id` → for multiplier logic
- `PLAYER_MATCH_STATS` → source for point calculation
- `FANTASY_TEAM_PLAYERS` → links teams to players

### File Structure

```
docs/
├── README.md           # This file
├── fantasy_flow.md     # Business logic flow
├── db_erd.md          # Database relationships
└── scoring_rules.md   # Point calculation rules
```
