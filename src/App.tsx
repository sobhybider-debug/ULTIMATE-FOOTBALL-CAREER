import { useEffect, useState } from 'react';
import {
  Award,
  Briefcase,
  Crosshair,
  Dumbbell,
  Globe,
  Newspaper,
  Play,
  Settings,
  Shield,
  Sparkles,
  Trophy,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { soundEngine } from './audio/soundEngine';
import FriendlySetupModal from './components/FriendlySetupModal';
import LeaguesBrowser from './components/LeaguesBrowser';
import { ManagerCareerCreator, ManagerCareerHub } from './components/ManagerCareerViews';
import MatchViewport3D from './components/MatchViewport3D';
import { PlayerCareerCreator, PlayerCareerHub } from './components/PlayerCareerViews';
import PostMatchModal from './components/PostMatchModal';
import TitleBackdrop3D from './components/TitleBackdrop3D';
import {
  CustomTournamentView,
  SettingsAndSavesView,
  TransfersAndNewsView,
} from './components/TournamentAndTransfers';
import { getAllClubs, getClubById, getLeagueById, LEAGUES } from './data/database';
import { t } from './data/i18n';
import {
  CustomTournamentState,
  GameScreen,
  GameSettings,
  ManagerCareerState,
  MatchConfig,
  MatchResult,
  PlayerCareerState,
  SaveSlot,
} from './types/football';
import {
  applyMatchToStandings,
  createInitialLeagueState,
  simulateLeagueRound,
} from './utils/seasonEngine';
import {
  autoSaveManagerCareer,
  autoSavePlayerCareer,
  autoSaveTournament,
  loadSettings,
  pushNewsItem,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [screen, setScreen] = useState<GameScreen>('title');
  const [friendlyMode, setFriendlyMode] = useState<'friendly' | 'team_play' | 'penalty_shootout'>('friendly');
  const [activeMatch, setActiveMatch] = useState<MatchConfig | null>(null);
  const [lastMatchResult, setLastMatchResult] = useState<MatchResult | null>(null);

  const [playerCareer, setPlayerCareer] = useState<PlayerCareerState | null>(null);
  const [managerCareer, setManagerCareer] = useState<ManagerCareerState | null>(null);
  const [customTournament, setCustomTournament] = useState<CustomTournamentState | null>(null);

  const isAr = settings.language === 'ar';
  const loc = t(settings.language);

  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    soundEngine.setEnabled(settings.soundEnabled);
    soundEngine.setCrowdVolume(settings.crowdVolume);
  }, [settings, isAr]);

  const updateSettings = (next: GameSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  // Enter / Space on Title screen launches Quick Cairo Derby Match immediately
  useEffect(() => {
    if (screen !== 'title') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launchQuickMatch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen, settings]);

  const launchQuickMatch = () => {
    soundEngine.playUiClick();
    setActiveMatch({
      id: `quick_${Date.now()}`,
      mode: 'friendly',
      homeClubId: 'egy_ahly',
      awayClubId: 'egy_zamalek',
      homeKitType: 'home',
      awayKitType: 'home',
      stadiumId: 'std_cairo',
      weather: 'clear',
      timeOfDay: 'night',
      season: 'spring',
      durationMinutes: settings.matchDurationMinutes,
      difficulty: settings.difficulty,
      extraTimeEnabled: true,
      penaltiesEnabled: true,
      varEnabled: true,
      competitionName: 'Cairo Derby Showcase',
      competitionNameAr: 'ديربي القاهرة الكلاسيكي',
      controlledSide: 'home',
      homeFormation: '4-3-3',
      awayFormation: '4-2-3-1',
    });
    setScreen('match');
  };

  const launchTraining = () => {
    soundEngine.playUiClick();
    setActiveMatch({
      id: `train_${Date.now()}`,
      mode: 'training',
      homeClubId: playerCareer?.clubId || managerCareer?.clubId || 'egy_ahly',
      awayClubId: 'egy_zamalek',
      homeKitType: 'home',
      awayKitType: 'away',
      stadiumId: 'std_cairo',
      weather: 'clear',
      timeOfDay: 'day',
      season: 'spring',
      durationMinutes: 5,
      difficulty: settings.difficulty,
      extraTimeEnabled: false,
      penaltiesEnabled: false,
      varEnabled: false,
      competitionName: 'Training Center',
      competitionNameAr: 'مركز التدريب الاحترافي',
      controlledSide: 'home',
      trainingDrill: 'shooting',
    });
    setScreen('match');
  };

  const handleMatchFinished = (result: MatchResult) => {
    setLastMatchResult(result);
  };

  const handlePostMatchComplete = (impact: {
    fanDelta: number;
    boardDelta: number;
    moraleDelta: number;
    fameDelta: number;
  }) => {
    const match = activeMatch;
    const result = lastMatchResult;
    setActiveMatch(null);
    setLastMatchResult(null);

    if (!match || !result) {
      setScreen('title');
      return;
    }

    if (match.mode === 'player_career' && playerCareer) {
      const leagueId = playerCareer.leagueId;
      let standings = applyMatchToStandings(
        playerCareer.standings[leagueId] || [],
        match.homeClubId,
        match.awayClubId,
        result.homeScore,
        result.awayScore
      );
      const fixtures = playerCareer.fixtures.map((f) =>
        !f.played &&
        ((f.homeClubId === match.homeClubId && f.awayClubId === match.awayClubId) ||
          (f.homeClubId === match.awayClubId && f.awayClubId === match.homeClubId))
          ? { ...f, played: true, homeScore: result.homeScore, awayScore: result.awayScore }
          : f
      );
      const sim = simulateLeagueRound(leagueId, fixtures, standings, playerCareer.weekNumber, playerCareer.clubId);
      standings = sim.standings;

      const goalsScored = result.userPlayerGoals || 0;
      const assistsMade = result.userPlayerAssists || 0;
      const rating = result.userPlayerRating || 6.8;
      const earnedPoints = rating >= 7.5 ? 2 : 1;
      const nextFame = Math.min(100, playerCareer.fame + impact.fameDelta + goalsScored * 2);
      const nextOvr = Math.min(99, playerCareer.player.overall + (goalsScored > 0 ? 1 : 0));

      // Check end of season promotion/relegation
      const remaining = sim.fixtures.filter((f) => !f.played);
      let nextClubId = playerCareer.clubId;
      let nextLeagueId = leagueId;
      let nextSeason = playerCareer.seasonNumber;
      let nextWeek = playerCareer.weekNumber + 1;
      let nextFixtures = sim.fixtures;
      let nextStandingsMap = { ...playerCareer.standings, [leagueId]: standings };
      const awards = [...playerCareer.awards];

      if (remaining.length === 0) {
        const currentLg = getLeagueById(leagueId);
        const posIdx = standings.findIndex((r) => r.clubId === playerCareer.clubId);
        if (posIdx === 0) awards.push(`${currentLg.trophyNameAr} (S${playerCareer.seasonNumber})`);
        if (playerCareer.seasonStats.goals + goalsScored >= 8) awards.push(`هداف الدوري (S${playerCareer.seasonNumber})`);
        if (nextOvr >= 88) awards.push(`الكرة الذهبية Ballon d'Or (S${playerCareer.seasonNumber})`);

        // Promotion / Relegation check
        if (currentLg.promotionSpots > 0 && posIdx >= 0 && posIdx < currentLg.promotionSpots) {
          const upperLg = LEAGUES.find((l) => l.country === currentLg.country && l.tier === currentLg.tier - 1);
          if (upperLg) {
            nextLeagueId = upperLg.id;
            const fresh = createInitialLeagueState(upperLg.id);
            nextFixtures = fresh.fixtures;
            nextStandingsMap = { ...nextStandingsMap, [upperLg.id]: fresh.standings };
          }
        } else {
          const fresh = createInitialLeagueState(leagueId);
          nextFixtures = fresh.fixtures;
          nextStandingsMap = { ...nextStandingsMap, [leagueId]: fresh.standings };
        }
        nextSeason += 1;
        nextWeek = 1;
      }

      // Generate transfer offer from bigger club if playing well
      const offers = [...playerCareer.transferOffers];
      if ((rating >= 7.3 || goalsScored > 0) && offers.length < 3) {
        const clubNow = getClubById(nextClubId);
        const bigger = getAllClubs().filter((c) => c.overallRating > clubNow.overallRating && c.overallRating <= nextOvr + 18);
        if (bigger.length > 0) {
          const bidder = bigger[Math.floor(Math.random() * bigger.length)];
          offers.push({
            id: `poff_${Date.now()}`,
            fromClubId: bidder.id,
            toClubId: nextClubId,
            playerId: playerCareer.player.id,
            fee: Math.round(playerCareer.player.marketValue * 1.3),
            salaryOffer: Math.round(playerCareer.player.salary * 1.45),
            contractYears: 4,
            isLoan: false,
            status: 'pending',
          });
        }
      }

      const updated: PlayerCareerState = {
        ...playerCareer,
        clubId: nextClubId,
        leagueId: nextLeagueId,
        seasonNumber: nextSeason,
        weekNumber: nextWeek,
        fame: nextFame,
        skillPoints: playerCareer.skillPoints + earnedPoints,
        nationalTeamCalledUp: nextOvr >= 72 || nextFame >= 40,
        internationalCaps: playerCareer.internationalCaps + (match.competitionName.includes('International') ? 1 : 0),
        awards,
        transferOffers: offers,
        standings: nextStandingsMap,
        fixtures: nextFixtures,
        player: {
          ...playerCareer.player,
          overall: nextOvr,
          marketValue: Math.round(playerCareer.player.marketValue * (1.05 + goalsScored * 0.08)),
          injuredWeeks: Math.random() < 0.05 ? 2 : 0,
        },
        seasonStats: {
          appearances: playerCareer.seasonStats.appearances + 1,
          goals: playerCareer.seasonStats.goals + goalsScored,
          assists: playerCareer.seasonStats.assists + assistsMade,
          motm: playerCareer.seasonStats.motm + (rating >= 8 ? 1 : 0),
          avgRating: Number(((playerCareer.seasonStats.avgRating + rating) / 2).toFixed(1)),
        },
      };

      setPlayerCareer(updated);
      autoSavePlayerCareer(updated);
      setScreen('player_career_hub');
      return;
    }

    if (match.mode === 'manager_career' && managerCareer) {
      const leagueId = managerCareer.leagueId;
      let standings = applyMatchToStandings(
        managerCareer.standings[leagueId] || [],
        match.homeClubId,
        match.awayClubId,
        result.homeScore,
        result.awayScore
      );
      const fixtures = managerCareer.fixtures.map((f) =>
        !f.played &&
        ((f.homeClubId === match.homeClubId && f.awayClubId === match.awayClubId) ||
          (f.homeClubId === match.awayClubId && f.awayClubId === match.homeClubId))
          ? { ...f, played: true, homeScore: result.homeScore, awayScore: result.awayScore }
          : f
      );
      const sim = simulateLeagueRound(leagueId, fixtures, standings, managerCareer.weekNumber, managerCareer.clubId);
      standings = sim.standings;

      const userWon =
        (match.controlledSide === 'home' && result.homeScore > result.awayScore) ||
        (match.controlledSide === 'away' && result.awayScore > result.homeScore);
      const boardConfidence = Math.max(0, Math.min(100, managerCareer.boardConfidence + impact.boardDelta + (userWon ? 4 : -4)));
      const fanTrust = Math.max(0, Math.min(100, managerCareer.fanTrust + impact.fanDelta + (userWon ? 5 : -3)));
      const popularity = Math.min(100, managerCareer.popularity + (userWon ? 4 : 1));

      const remaining = sim.fixtures.filter((f) => !f.played);
      const trophies = [...managerCareer.trophies];
      let nextSeason = managerCareer.seasonNumber;
      let nextWeek = managerCareer.weekNumber + 1;
      let nextFixtures = sim.fixtures;
      let nextStandingsMap = { ...managerCareer.standings, [leagueId]: standings };

      if (remaining.length === 0) {
        const lg = getLeagueById(leagueId);
        if (standings[0]?.clubId === managerCareer.clubId) {
          trophies.push({
            name: lg.trophyName,
            nameAr: lg.trophyNameAr,
            season: managerCareer.seasonNumber,
            clubName: getClubById(managerCareer.clubId).nameAr,
          });
        }
        const fresh = createInitialLeagueState(leagueId);
        nextFixtures = fresh.fixtures;
        nextStandingsMap = { ...nextStandingsMap, [leagueId]: fresh.standings };
        nextSeason += 1;
        nextWeek = 1;
      }

      const updated: ManagerCareerState = {
        ...managerCareer,
        seasonNumber: nextSeason,
        weekNumber: nextWeek,
        boardConfidence,
        fanTrust,
        popularity,
        isSacked: boardConfidence <= 12,
        trophies,
        standings: nextStandingsMap,
        fixtures: nextFixtures,
      };
      setManagerCareer(updated);
      autoSaveManagerCareer(updated);
      setScreen('manager_career_hub');
      return;
    }

    if (match.mode === 'tournament' && customTournament) {
      const nextStandings = applyMatchToStandings(
        customTournament.standings,
        match.homeClubId,
        match.awayClubId,
        result.homeScore,
        result.awayScore
      );
      const nextFixtures = customTournament.fixtures.map((f) =>
        !f.played &&
        ((f.homeClubId === match.homeClubId && f.awayClubId === match.awayClubId) ||
          (f.homeClubId === match.awayClubId && f.awayClubId === match.homeClubId))
          ? { ...f, played: true, homeScore: result.homeScore, awayScore: result.awayScore }
          : f
      );
      const winnerId =
        result.homeScore > result.awayScore || (result.penaltyHomeScore || 0) > (result.penaltyAwayScore || 0)
          ? match.homeClubId
          : match.awayClubId;

      const updatedTr: CustomTournamentState = {
        ...customTournament,
        currentRound: customTournament.currentRound + 1,
        standings: nextStandings,
        fixtures: nextFixtures,
        championId:
          customTournament.format === 'knockout' && customTournament.currentRound >= Math.log2(customTournament.teamIds.length)
            ? winnerId
            : undefined,
      };
      setCustomTournament(updatedTr);
      autoSaveTournament(updatedTr);
      setScreen('tournament_hub');
      return;
    }

    pushNewsItem({
      id: `mnews_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: `${getClubById(match.homeClubId).name} ${result.homeScore}-${result.awayScore} ${getClubById(match.awayClubId).name}`,
      titleAr: `نتيجة المباراة: ${getClubById(match.homeClubId).nameAr} ${result.homeScore}-${result.awayScore} ${getClubById(match.awayClubId).nameAr}`,
      body: `Man of the Match: ${result.manOfTheMatch.name} (${result.manOfTheMatch.rating})`,
      bodyAr: `رجل المباراة: ${result.manOfTheMatch.nameAr} بتقييم ${result.manOfTheMatch.rating}`,
      category: 'match',
      clubId: match.homeClubId,
    });
    setScreen('title');
  };

  const handleLoadSlot = (slot: SaveSlot) => {
    if (slot.type === 'player_career') {
      setPlayerCareer(slot.data as PlayerCareerState);
      setScreen('player_career_hub');
    } else if (slot.type === 'manager_career') {
      setManagerCareer(slot.data as ManagerCareerState);
      setScreen('manager_career_hub');
    } else if (slot.type === 'tournament') {
      setCustomTournament(slot.data as CustomTournamentState);
      setScreen('tournament_hub');
    }
  };

  const menuCards: Array<{
    id: string;
    title: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
    onClick: () => void;
  }> = [
    {
      id: 'player_career',
      title: loc.playerCareer,
      desc: loc.playerCareerDesc,
      icon: <UserPlus className="w-5 h-5 text-emerald-400" />,
      accent: 'border-emerald-500/35 hover:border-emerald-400',
      onClick: () => setScreen(playerCareer ? 'player_career_hub' : 'player_career_setup'),
    },
    {
      id: 'manager_career',
      title: loc.managerCareer,
      desc: loc.managerCareerDesc,
      icon: <Briefcase className="w-5 h-5 text-amber-400" />,
      accent: 'border-amber-500/35 hover:border-amber-400',
      onClick: () => setScreen(managerCareer ? 'manager_career_hub' : 'manager_career_setup'),
    },
    {
      id: 'team_play',
      title: loc.teamPlay,
      desc: loc.teamPlayDesc,
      icon: <Users className="w-5 h-5 text-sky-400" />,
      accent: 'border-white/15 hover:border-sky-400',
      onClick: () => {
        setFriendlyMode('team_play');
        setScreen('friendly_setup');
      },
    },
    {
      id: 'friendly',
      title: loc.friendlyMatch,
      desc: loc.friendlyMatchDesc,
      icon: <Shield className="w-5 h-5 text-emerald-300" />,
      accent: 'border-white/15 hover:border-emerald-400',
      onClick: () => {
        setFriendlyMode('friendly');
        setScreen('friendly_setup');
      },
    },
    {
      id: 'penalty',
      title: loc.penaltyShootout,
      desc: loc.penaltyShootoutDesc,
      icon: <Crosshair className="w-5 h-5 text-rose-400" />,
      accent: 'border-white/15 hover:border-rose-400',
      onClick: () => {
        setFriendlyMode('penalty_shootout');
        setScreen('friendly_setup');
      },
    },
    {
      id: 'tournament',
      title: loc.customTournament,
      desc: loc.customTournamentDesc,
      icon: <Trophy className="w-5 h-5 text-amber-400" />,
      accent: 'border-white/15 hover:border-amber-400',
      onClick: () => setScreen('tournament_setup'),
    },
    {
      id: 'leagues',
      title: loc.leaguesCups,
      desc: loc.leaguesCupsDesc,
      icon: <Globe className="w-5 h-5 text-sky-300" />,
      accent: 'border-white/15 hover:border-sky-400',
      onClick: () => setScreen('leagues_browser'),
    },
    {
      id: 'training',
      title: loc.trainingMode,
      desc: loc.trainingModeDesc,
      icon: <Dumbbell className="w-5 h-5 text-emerald-400" />,
      accent: 'border-white/15 hover:border-emerald-400',
      onClick: launchTraining,
    },
    {
      id: 'transfers',
      title: loc.transfersNews,
      desc: loc.transfersNewsDesc,
      icon: <Newspaper className="w-5 h-5 text-amber-300" />,
      accent: 'border-white/15 hover:border-amber-400',
      onClick: () => setScreen('transfers_news'),
    },
    {
      id: 'settings',
      title: loc.settings,
      desc: loc.settingsDesc,
      icon: <Settings className="w-5 h-5 text-slate-300" />,
      accent: 'border-white/15 hover:border-white/40',
      onClick: () => setScreen('settings'),
    },
  ];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950 text-slate-100">
      {/* Live 3D Stadium Backdrop on Title & Menus */}
      {screen !== 'match' && <TitleBackdrop3D stadiumId="std_cairo" />}

      {/* Title Screen & 10-Mode Main Menu */}
      {screen === 'title' && (
        <div className="relative z-10 w-full h-full flex flex-col justify-between p-5 md:p-8 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/75 overflow-y-auto">
          {/* Top Utility Strip */}
          <div className="flex items-center justify-between gap-4">
            {/* Bespoke SVG Title Lockup */}
            <div className="flex items-center gap-3.5">
              <svg width="48" height="48" viewBox="0 0 64 64" className="shrink-0 drop-shadow-lg" aria-hidden="true">
                <defs>
                  <linearGradient id="crestGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#047857" />
                  </linearGradient>
                </defs>
                <path d="M8 8 L56 8 L56 32 C56 49 32 60 32 60 C32 60 8 49 8 32 Z" fill="url(#crestGrad)" stroke="#f59e0b" strokeWidth="3" />
                <circle cx="32" cy="31" r="12" fill="none" stroke="#ffffff" strokeWidth="2.5" />
                <polygon points="32,23 39,28 36,36 28,36 25,28" fill="#ffffff" />
              </svg>
              <div>
                <h1 className="font-display text-2xl md:text-4xl font-extrabold tracking-wide text-white leading-none">
                  {loc.gameTitle}
                </h1>
                <p className="text-xs md:text-sm text-emerald-300 font-semibold mt-1">
                  {loc.gameSubtitle} · مصر 🇪🇬 · السعودية 🇸🇦 · أوروبا 🌍 · المغرب 🇲🇦
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => updateSettings({ ...settings, language: isAr ? 'en' : 'ar' })}
                className="px-3.5 py-2 rounded-lg bg-slate-900/90 border border-white/15 text-xs font-bold text-white hover:bg-slate-800"
              >
                {isAr ? 'EN' : 'العربية'}
              </button>
              <button
                onClick={() => updateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
                className="p-2 rounded-lg bg-slate-900/90 border border-white/15 text-white hover:bg-slate-800"
                aria-label="Toggle Sound"
              >
                {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
              </button>
            </div>
          </div>

          {/* Center Hero Action + Calm Stadium Vista */}
          <div className="my-auto py-4 flex flex-col items-start max-w-6xl mx-auto w-full">
            <div className="mb-5 flex flex-wrap items-center gap-4">
              <button
                onClick={launchQuickMatch}
                className="px-7 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-base font-extrabold text-white shadow-xl flex items-center gap-2.5 transition-transform active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" />
                {loc.kickOff} · {isAr ? 'الأهلي × الزمالك' : 'Al Ahly vs Zamalek'}
              </button>

              {playerCareer && (
                <button
                  onClick={() => setScreen('player_career_hub')}
                  className="px-5 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-sm font-extrabold text-slate-950 shadow-lg flex items-center gap-2"
                >
                  <Award className="w-4 h-4" />
                  {loc.continueCareer}: {playerCareer.player.nameAr}
                </button>
              )}

              {managerCareer && (
                <button
                  onClick={() => setScreen('manager_career_hub')}
                  className="px-5 py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-sm font-extrabold text-slate-950 shadow-lg flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  {loc.continueCareer}: {getClubById(managerCareer.clubId).nameAr}
                </button>
              )}
            </div>

            {/* 10 Core Game Modes Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 w-full">
              {menuCards.map((card) => (
                <button
                  key={card.id}
                  onClick={() => {
                    soundEngine.playUiClick();
                    card.onClick();
                  }}
                  className={`text-start bg-slate-950/85 hover:bg-slate-900 border ${card.accent} rounded-xl p-3.5 transition-colors flex flex-col justify-between gap-2`}
                >
                  <div className="flex items-center justify-between">
                    {card.icon}
                    <span className="text-[11px] font-mono-nums text-slate-500">3D</span>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-white">{card.title}</div>
                    <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">{card.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Single Flat Control-Hint Line */}
          <div className="text-center text-xs text-slate-300 bg-slate-950/80 border border-white/10 rounded-lg py-2 px-4 self-center">
            {loc.controlsHint}
          </div>
        </div>
      )}

      {/* Active 3D Match Screen */}
      {screen === 'match' && activeMatch && (
        <MatchViewport3D
          config={activeMatch}
          settings={settings}
          userProPlayer={activeMatch.mode === 'player_career' ? playerCareer?.player : undefined}
          onUpdateSettings={updateSettings}
          onFinishMatch={handleMatchFinished}
          onExitMatch={() => {
            setActiveMatch(null);
            setLastMatchResult(null);
            if (activeMatch.mode === 'player_career' && playerCareer) setScreen('player_career_hub');
            else if (activeMatch.mode === 'manager_career' && managerCareer) setScreen('manager_career_hub');
            else if (activeMatch.mode === 'tournament' && customTournament) setScreen('tournament_hub');
            else setScreen('title');
          }}
        />
      )}

      {/* Post-Match Stats & Press Conference Modal */}
      {screen === 'match' && activeMatch && lastMatchResult && (
        <PostMatchModal
          config={activeMatch}
          result={lastMatchResult}
          language={settings.language}
          onComplete={handlePostMatchComplete}
        />
      )}

      {/* Friendly / Team Play / Penalty Setup */}
      {screen === 'friendly_setup' && (
        <FriendlySetupModal
          mode={friendlyMode}
          settings={settings}
          onStartMatch={(cfg) => {
            setActiveMatch(cfg);
            setScreen('match');
          }}
          onBack={() => setScreen('title')}
        />
      )}

      {/* Player Career Creator & Hub */}
      {screen === 'player_career_setup' && (
        <PlayerCareerCreator
          settings={settings}
          onCreated={(career) => {
            setPlayerCareer(career);
            autoSavePlayerCareer(career);
            setScreen('player_career_hub');
          }}
          onBack={() => setScreen('title')}
        />
      )}

      {screen === 'player_career_hub' && playerCareer && (
        <PlayerCareerHub
          career={playerCareer}
          settings={settings}
          onUpdateCareer={(next) => {
            setPlayerCareer(next);
            autoSavePlayerCareer(next);
          }}
          onPlayMatch={(cfg) => {
            setActiveMatch(cfg);
            setScreen('match');
          }}
          onBack={() => setScreen('title')}
        />
      )}

      {/* Manager Career Creator & Hub */}
      {screen === 'manager_career_setup' && (
        <ManagerCareerCreator
          settings={settings}
          onCreated={(career) => {
            setManagerCareer(career);
            autoSaveManagerCareer(career);
            setScreen('manager_career_hub');
          }}
          onBack={() => setScreen('title')}
        />
      )}

      {screen === 'manager_career_hub' && managerCareer && (
        <ManagerCareerHub
          career={managerCareer}
          settings={settings}
          onUpdateCareer={(next) => {
            setManagerCareer(next);
            autoSaveManagerCareer(next);
          }}
          onPlayMatch={(cfg) => {
            setActiveMatch(cfg);
            setScreen('match');
          }}
          onOpenTransfers={() => setScreen('transfers_news')}
          onBack={() => setScreen('title')}
        />
      )}

      {/* Custom Tournament */}
      {(screen === 'tournament_setup' || screen === 'tournament_hub') && (
        <CustomTournamentView
          settings={settings}
          activeTournament={screen === 'tournament_hub' ? customTournament : null}
          onCreateTournament={(tr) => {
            setCustomTournament(tr);
            autoSaveTournament(tr);
            setScreen('tournament_hub');
          }}
          onPlayMatch={(cfg) => {
            setActiveMatch(cfg);
            setScreen('match');
          }}
          onBack={() => setScreen('title')}
        />
      )}

      {/* Leagues, Stadiums, Cups & Database Editor */}
      {screen === 'leagues_browser' && (
        <LeaguesBrowser settings={settings} onBack={() => setScreen('title')} />
      )}

      {/* Transfers & Breaking News */}
      {screen === 'transfers_news' && (
        <TransfersAndNewsView
          settings={settings}
          userClubId={managerCareer?.clubId || playerCareer?.clubId || 'egy_ahly'}
          onBack={() => setScreen(managerCareer ? 'manager_career_hub' : 'title')}
        />
      )}

      {/* Settings & Multi-Slot Save/Load */}
      {screen === 'settings' && (
        <SettingsAndSavesView
          settings={settings}
          onUpdateSettings={updateSettings}
          onLoadSlot={handleLoadSlot}
          onBack={() => setScreen('title')}
        />
      )}
    </div>
  );
}
