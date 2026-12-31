// ============================================================================
// content/team-size.ru.ts
// The core team's size for the Russian mentorship page: content/mentorship-copy-en.ru.ts
// imports it under the English helper's name (manifest-ru rename), so the
// translated copy reads «Основная команда из 7 человек», not an English word.
// «человек» is the genitive plural after «из N» for every N ≥ 2.
// ============================================================================
import { TEAM_MEMBERS, type TeamMember } from './team';

export function coreTeamSizeEn(members: TeamMember[] = TEAM_MEMBERS): string {
  return `${members.length} человек`;
}
