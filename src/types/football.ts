export type Language = 'ar' | 'en';

export type CountryCode = 'EGY' | 'KSA' | 'ENG' | 'ESP' | 'ITA' | 'GER' | 'MAR' | 'INT';

export type PositionCode = 'GK' | 'CB' | 'RB' | 'LB' | 'CDM' | 'CM' | 'CAM' | 'RW' | 'LW' | 'ST';

export type FormationId =
  | '4-3-3'
  | '4-4-2'
  | '4-2-3-1'
  | '3-5-2'
  | '3-4-3'
  | '5-3-2'
  | '4-1-4-1'
  | '4-5-1';

export type PlayStyle = 'balanced' | 'high_press' | 'counter_attack' | 'possession' | 'park_the_bus';

export type WeatherType = 'clear' | 'rain' | 'fog' | 'wind';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type SeasonType = 'summer' | 'autumn' | 'winter' | 'spring';
export type DifficultyLevel = 'beginner' | 'amateur' | 'professional' | 'world_class' | 'legendary';
export type CameraMode = 'broadcast' | 'tele' | 'pro' | 'action' | 'overhead';
export type GraphicsQuality = 'high' | 'medium';

export type GameScreen =
  | 'title'
  | 'match'
  | 'friendly_setup'
  | 'player_career_setup'
  | 'player_career_hub'
  | 'manager_career_setup'
  | 'manager_career_hub'
  | 'penalty_shootout'
  | 'tournament_setup'
  | 'tournament_hub'
  | 'leagues_browser'
  | 'training'
  | 'transfers_news'
  | 'settings';

export type MatchModeType =
  | 'friendly'
  | 'team_play'
  | 'player_career'
  | 'manager_career'
  | 'tournament'
  | 'penalty_shootout'
  | 'training';

export interface PlayerAttributes {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  physical: number;
  defending: number;
  vision: number;
  finishing: number;
  stamina: number;
  positioning: number;
}

export type HairStyle = 'short' | 'fade' | 'afro' | 'long' | 'bald' | 'mohawk';

export interface PlayerAppearance {
  skinTone: string;
  hairStyle: HairStyle;
  hairColor: string;
  bootColor: string;
  wristbandColor?: string;
  heightCm: number;
  weightKg: number;
  faceShape: 'oval' | 'square' | 'athletic';
}

export interface Player {
  id: string;
  name: string;
  nameAr: string;
  nationality: CountryCode | string;
  age: number;
  position: PositionCode;
  preferredFoot: 'right' | 'left';
  jerseyNumber: number;
  overall: number;
  potential: number;
  marketValue: number; // in EUR thousands
  salary: number; // weekly EUR
  contractYears: number;
  clubId: string;
  attributes: PlayerAttributes;
  appearance: PlayerAppearance;
  goals: number;
  assists: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  injuredWeeks: number;
  morale: number; // 0-100
  isUserCreated?: boolean;
}

export type KitPattern = 'solid' | 'stripes' | 'hoops' | 'sash' | 'halves';

export interface KitColors {
  primary: string;
  secondary: string;
  shorts: string;
  socks: string;
  pattern: KitPattern;
}

export interface Club {
  id: string;
  name: string;
  nameAr: string;
  shortName: string;
  country: CountryCode;
  leagueId: string;
  tier: number; // 1 to 5
  reputation: number; // 1 to 100
  budget: number; // in EUR thousands
  stadiumId: string;
  homeKit: KitColors;
  awayKit: KitColors;
  formation: FormationId;
  playStyle: PlayStyle;
  chantName: string;
  rivals: string[];
  overallRating: number;
  attackRating: number;
  midfieldRating: number;
  defenseRating: number;
}

export interface League {
  id: string;
  name: string;
  nameAr: string;
  country: CountryCode;
  tier: number;
  promotionSpots: number;
  relegationSpots: number;
  trophyName: string;
  trophyNameAr: string;
  color: string;
}

export type StadiumArchitecture = 'cairo_bowl' | 'modern_arch' | 'english_box' | 'european_mega' | 'gulf_oasis';

export interface Stadium {
  id: string;
  name: string;
  nameAr: string;
  city: string;
  cityAr: string;
  country: CountryCode;
  capacity: number;
  architecture: StadiumArchitecture;
  trackColor?: string;
  seatPrimary: string;
  seatSecondary: string;
  roofColor: string;
  hasTrack: boolean;
  floodlightStyle: 'pylons' | 'ring' | 'cantilever';
}

export interface MatchConfig {
  id: string;
  mode: MatchModeType;
  homeClubId: string;
  awayClubId: string;
  homeKitType: 'home' | 'away';
  awayKitType: 'home' | 'away';
  stadiumId: string;
  weather: WeatherType;
  timeOfDay: TimeOfDay;
  season: SeasonType;
  durationMinutes: number; // real-time match length in minutes (e.g., 3, 5, 8, 12)
  difficulty: DifficultyLevel;
  extraTimeEnabled: boolean;
  penaltiesEnabled: boolean;
  varEnabled: boolean;
  competitionName: string;
  competitionNameAr: string;
  controlledSide: 'home' | 'away';
  proPlayerId?: string; // If playing Player Career
  homeFormation?: FormationId;
  awayFormation?: FormationId;
  homePlayStyle?: PlayStyle;
  awayPlayStyle?: PlayStyle;
  trainingDrill?: TrainingDrillType;
}

export type TrainingDrillType = 'shooting' | 'passing' | 'dribbling' | 'defending' | 'goalkeeping' | 'set_pieces';

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'yellow_card' | 'red_card' | 'substitution' | 'var_review' | 'injury' | 'big_save' | 'post_hit';
  team: 'home' | 'away';
  playerName: string;
  playerNameAr: string;
  assistName?: string;
  detail?: string;
}

export interface TeamMatchStats {
  possession: number;
  shots: number;
  shotsOnTarget: number;
  corners: number;
  fouls: number;
  offsides: number;
  passesAttempted: number;
  passesCompleted: number;
  tackles: number;
  saves: number;
  distanceKm: number;
}

export interface MatchResult {
  homeScore: number;
  awayScore: number;
  penaltyHomeScore?: number;
  penaltyAwayScore?: number;
  wentToExtraTime?: boolean;
  wentToPenalties?: boolean;
  homeStats: TeamMatchStats;
  awayStats: TeamMatchStats;
  events: MatchEvent[];
  manOfTheMatch: {
    name: string;
    nameAr: string;
    team: 'home' | 'away';
    rating: number;
  };
  userPlayerRating?: number;
  userPlayerGoals?: number;
  userPlayerAssists?: number;
  heatMapPoints: Array<{ x: number; z: number }>;
}

export interface LeagueStandingRow {
  clubId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  gf: number;
  ga: number;
  points: number;
  form: Array<'W' | 'D' | 'L'>;
}

export interface ScheduledFixture {
  id: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeScore?: number;
  awayScore?: number;
}

export interface TransferOffer {
  id: string;
  fromClubId: string;
  toClubId: string;
  playerId: string;
  fee: number;
  salaryOffer: number;
  contractYears: number;
  isLoan: boolean;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface NewsItem {
  id: string;
  date: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  category: 'transfer' | 'match' | 'award' | 'injury' | 'national_team' | 'press';
  clubId?: string;
}

export interface PlayerCareerState {
  player: Player;
  clubId: string;
  leagueId: string;
  seasonNumber: number;
  weekNumber: number;
  fame: number; // 0-100
  xp: number;
  skillPoints: number;
  agentName: string;
  agentCommission: number;
  nationalTeamCalledUp: boolean;
  internationalCaps: number;
  internationalGoals: number;
  awards: string[];
  matchRatingsHistory: number[];
  transferOffers: TransferOffer[];
  transferRequested: boolean;
  standings: Record<string, LeagueStandingRow[]>;
  fixtures: ScheduledFixture[];
  seasonStats: {
    appearances: number;
    goals: number;
    assists: number;
    motm: number;
    avgRating: number;
  };
  history: Array<{
    season: number;
    clubName: string;
    clubNameAr: string;
    leagueName: string;
    leagueNameAr: string;
    appearances: number;
    goals: number;
    assists: number;
    trophies: string[];
  }>;
}

export interface YouthProspect {
  id: string;
  name: string;
  nameAr: string;
  age: number;
  position: PositionCode;
  currentRating: number;
  potential: number;
  nationality: CountryCode;
}

export interface ManagerCareerState {
  managerName: string;
  managerNameAr: string;
  nationality: CountryCode;
  appearance: {
    skinTone: string;
    hairColor: string;
    suitColor: string;
  };
  clubId: string;
  leagueId: string;
  seasonNumber: number;
  weekNumber: number;
  contractYears: number;
  salary: number;
  boardConfidence: number; // 0-100
  fanTrust: number; // 0-100
  popularity: number; // 0-100
  boardObjective: string;
  boardObjectiveAr: string;
  targetPosition: number;
  formation: FormationId;
  playStyle: PlayStyle;
  startingLineupIds: string[];
  trainingFocus: TrainingDrillType;
  youthAcademy: YouthProspect[];
  standings: Record<string, LeagueStandingRow[]>;
  fixtures: ScheduledFixture[];
  trophies: Array<{ name: string; nameAr: string; season: number; clubName: string }>;
  nationalTeamId?: string;
  nationalTeamOffers: string[];
  jobOffers: Array<{ clubId: string; budget: number; salary: number }>;
  playerDisputes: Array<{ playerId: string; issue: string; issueAr: string; resolved: boolean }>;
  isSacked: boolean;
}

export type TournamentFormat = 'single_league' | 'double_league' | 'groups_knockout' | 'knockout';

export interface CustomTournamentState {
  id: string;
  name: string;
  format: TournamentFormat;
  teamIds: string[];
  stadiumId: string;
  prizeMoney: number;
  userClubId: string;
  currentRound: number;
  standings: LeagueStandingRow[];
  fixtures: ScheduledFixture[];
  knockoutRounds: Array<{
    roundName: string;
    roundNameAr: string;
    matches: Array<{
      id: string;
      homeClubId: string;
      awayClubId: string;
      homeScore?: number;
      awayScore?: number;
      winnerId?: string;
    }>;
  }>;
  championId?: string;
}

export interface GameSettings {
  language: Language;
  commentaryLanguage: 'ar' | 'en' | 'off';
  difficulty: DifficultyLevel;
  matchDurationMinutes: number;
  cameraMode: CameraMode;
  cameraSensitivity: number;
  graphicsQuality: GraphicsQuality;
  soundEnabled: boolean;
  crowdVolume: number;
  assistLevel: 'high' | 'medium' | 'manual';
  touchControlsEnabled: boolean;
  touchLayout: 'default' | 'compact' | 'wide';
}

export interface SaveSlot {
  slotId: string;
  label: string;
  type: 'player_career' | 'manager_career' | 'tournament';
  updatedAt: string;
  summary: string;
  data: PlayerCareerState | ManagerCareerState | CustomTournamentState;
}
