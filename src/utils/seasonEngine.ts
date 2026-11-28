import { getClubById, getClubsByLeague } from '../data/database';
import { Club, LeagueStandingRow, ScheduledFixture } from '../types/football';

export function initStandingsForClubs(clubIds: string[]): LeagueStandingRow[] {
  return clubIds.map((clubId) => ({
    clubId,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    gf: 0,
    ga: 0,
    points: 0,
    form: [],
  }));
}

export function generateRoundRobinFixtures(clubIds: string[], doubleRound = true): ScheduledFixture[] {
  const teams = [...clubIds];
  if (teams.length < 2) return [];
  if (teams.length % 2 !== 0) teams.push('BYE');

  const n = teams.length;
  const totalRounds = n - 1;
  const fixtures: ScheduledFixture[] = [];

  for (let round = 0; round < totalRounds; round++) {
    for (let i = 0; i < n / 2; i++) {
      const home = teams[i];
      const away = teams[n - 1 - i];
      if (home !== 'BYE' && away !== 'BYE') {
        fixtures.push({
          id: `r${round + 1}_${i}`,
          round: round + 1,
          homeClubId: round % 2 === 0 ? home : away,
          awayClubId: round % 2 === 0 ? away : home,
          played: false,
        });
      }
    }
    const last = teams.pop()!;
    teams.splice(1, 0, last);
  }

  if (doubleRound) {
    const firstLegCount = fixtures.length;
    for (let i = 0; i < firstLegCount; i++) {
      const f = fixtures[i];
      fixtures.push({
        id: `r${f.round + totalRounds}_${i}`,
        round: f.round + totalRounds,
        homeClubId: f.awayClubId,
        awayClubId: f.homeClubId,
        played: false,
      });
    }
  }

  return fixtures;
}

export function applyMatchToStandings(
  standings: LeagueStandingRow[],
  homeClubId: string,
  awayClubId: string,
  homeScore: number,
  awayScore: number
): LeagueStandingRow[] {
  const next = standings.map((r) => ({ ...r, form: [...r.form] }));
  const home = next.find((r) => r.clubId === homeClubId);
  const away = next.find((r) => r.clubId === awayClubId);
  if (!home || !away) return sortStandings(next);

  home.played += 1;
  away.played += 1;
  home.gf += homeScore;
  home.ga += awayScore;
  away.gf += awayScore;
  away.ga += homeScore;

  if (homeScore > awayScore) {
    home.won += 1;
    home.points += 3;
    home.form = [...home.form, 'W' as const].slice(-5);
    away.lost += 1;
    away.form = [...away.form, 'L' as const].slice(-5);
  } else if (awayScore > homeScore) {
    away.won += 1;
    away.points += 3;
    away.form = [...away.form, 'W' as const].slice(-5);
    home.lost += 1;
    home.form = [...home.form, 'L' as const].slice(-5);
  } else {
    home.drawn += 1;
    away.drawn += 1;
    home.points += 1;
    away.points += 1;
    home.form = [...home.form, 'D' as const].slice(-5);
    away.form = [...away.form, 'D' as const].slice(-5);
  }

  return sortStandings(next);
}

export function sortStandings(rows: LeagueStandingRow[]): LeagueStandingRow[] {
  return [...rows].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    const gdA = a.gf - a.ga;
    const gdB = b.gf - b.ga;
    if (gdB !== gdA) return gdB - gdA;
    if (b.gf !== a.gf) return b.gf - a.gf;
    return a.clubId.localeCompare(b.clubId);
  });
}

export function simulateAiMatchResult(homeClub: Club, awayClub: Club): { homeScore: number; awayScore: number } {
  const diff = (homeClub.overallRating + 2 - awayClub.overallRating) / 14;
  const homeLambda = Math.max(0.35, Math.min(3.4, 1.35 + diff * 0.85));
  const awayLambda = Math.max(0.30, Math.min(3.2, 1.15 - diff * 0.75));

  const samplePoisson = (lambda: number) => {
    let L = Math.exp(-lambda);
    let k = 0;
    let p = 1;
    do {
      k++;
      p *= Math.random();
    } while (p > L && k < 7);
    return k - 1;
  };

  return {
    homeScore: samplePoisson(homeLambda),
    awayScore: samplePoisson(awayLambda),
  };
}

export function simulateLeagueRound(
  leagueId: string,
  fixtures: ScheduledFixture[],
  standings: LeagueStandingRow[],
  roundNumber: number,
  skipClubId?: string
): { fixtures: ScheduledFixture[]; standings: LeagueStandingRow[] } {
  let updatedStandings = [...standings];
  const updatedFixtures = fixtures.map((f) => {
    if (f.round !== roundNumber || f.played) return f;
    if (skipClubId && (f.homeClubId === skipClubId || f.awayClubId === skipClubId)) return f;
    const home = getClubById(f.homeClubId);
    const away = getClubById(f.awayClubId);
    const res = simulateAiMatchResult(home, away);
    updatedStandings = applyMatchToStandings(updatedStandings, f.homeClubId, f.awayClubId, res.homeScore, res.awayScore);
    return { ...f, played: true, homeScore: res.homeScore, awayScore: res.awayScore };
  });

  return { fixtures: updatedFixtures, standings: updatedStandings };
}

export function createInitialLeagueState(leagueId: string) {
  const clubs = getClubsByLeague(leagueId);
  const clubIds = clubs.map((c) => c.id);
  return {
    standings: initStandingsForClubs(clubIds),
    fixtures: generateRoundRobinFixtures(clubIds, true),
  };
}
