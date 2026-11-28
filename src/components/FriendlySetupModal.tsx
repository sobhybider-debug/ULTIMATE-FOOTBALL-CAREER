import { useState } from 'react';
import { ArrowLeft, Play, Shield, Sparkles } from 'lucide-react';
import { getAllClubs, getClubsByLeague, LEAGUES, STADIUMS } from '../data/database';
import { FORMATIONS } from '../data/formations';
import { t } from '../data/i18n';
import {
  DifficultyLevel,
  FormationId,
  GameSettings,
  MatchConfig,
  MatchModeType,
  SeasonType,
  TimeOfDay,
  WeatherType,
} from '../types/football';
import ClubBadge from './ClubBadge';

interface FriendlySetupModalProps {
  mode: 'friendly' | 'team_play' | 'penalty_shootout';
  settings: GameSettings;
  onStartMatch: (config: MatchConfig) => void;
  onBack: () => void;
}

export default function FriendlySetupModal({ mode, settings, onStartMatch, onBack }: FriendlySetupModalProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const allClubs = getAllClubs();

  const [homeLeagueId, setHomeLeagueId] = useState('egy_1');
  const [awayLeagueId, setAwayLeagueId] = useState('egy_1');
  const [homeClubId, setHomeClubId] = useState('egy_ahly');
  const [awayClubId, setAwayClubId] = useState('egy_zamalek');
  const [homeKitType, setHomeKitType] = useState<'home' | 'away'>('home');
  const [awayKitType, setAwayKitType] = useState<'home' | 'away'>('home');
  const [stadiumId, setStadiumId] = useState('std_cairo');
  const [weather, setWeather] = useState<WeatherType>('clear');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('night');
  const [season, setSeason] = useState<SeasonType>('spring');
  const [durationMinutes, setDurationMinutes] = useState(settings.matchDurationMinutes);
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(settings.difficulty);
  const [formation, setFormation] = useState<FormationId>('4-3-3');
  const [extraTimeEnabled, setExtraTimeEnabled] = useState(true);
  const [penaltiesEnabled, setPenaltiesEnabled] = useState(true);

  const homeLeagueClubs = getClubsByLeague(homeLeagueId);
  const awayLeagueClubs = getClubsByLeague(awayLeagueId);
  const homeClub = allClubs.find((c) => c.id === homeClubId) || allClubs[0];
  const awayClub = allClubs.find((c) => c.id === awayClubId) || allClubs[1];

  const handleLaunch = () => {
    const matchMode: MatchModeType = mode;
    onStartMatch({
      id: `match_${Date.now()}`,
      mode: matchMode,
      homeClubId: homeClub.id,
      awayClubId: awayClub.id,
      homeKitType,
      awayKitType,
      stadiumId,
      weather,
      timeOfDay,
      season,
      durationMinutes,
      difficulty,
      extraTimeEnabled,
      penaltiesEnabled,
      varEnabled: true,
      competitionName:
        mode === 'penalty_shootout'
          ? 'Penalty Shootout'
          : mode === 'team_play'
          ? '11v11 Team Play'
          : 'International Friendly',
      competitionNameAr:
        mode === 'penalty_shootout'
          ? 'ركلات الترجيح المباشرة'
          : mode === 'team_play'
          ? 'مباراة اللعب الجماعي الكامل'
          : 'مباراة ودية احترافية',
      controlledSide: 'home',
      homeFormation: formation,
      awayFormation: awayClub.formation,
      homePlayStyle: homeClub.playStyle,
      awayPlayStyle: awayClub.playStyle,
    });
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/92 overflow-y-auto p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">
            {mode === 'penalty_shootout' ? loc.penaltyShootout : mode === 'team_play' ? loc.teamPlay : loc.friendlyMatch}
          </h1>
        </div>

        {/* Team Selection Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          {/* Home Team Card */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-emerald-400">{loc.homeTeam}</span>
              <span className="text-xs font-mono-nums text-amber-400">OVR {homeClub.overallRating}</span>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <ClubBadge club={homeClub} size={56} />
              <div>
                <div className="text-lg font-bold text-white">{isAr ? homeClub.nameAr : homeClub.name}</div>
                <div className="text-xs text-slate-400">
                  ATK {homeClub.attackRating} · MID {homeClub.midfieldRating} · DEF {homeClub.defenseRating}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <select
                value={homeLeagueId}
                onChange={(e) => {
                  const lid = e.target.value;
                  setHomeLeagueId(lid);
                  const clubs = getClubsByLeague(lid);
                  if (clubs[0]) {
                    setHomeClubId(clubs[0].id);
                    setStadiumId(clubs[0].stadiumId);
                  }
                }}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {LEAGUES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {isAr ? l.nameAr : l.name}
                  </option>
                ))}
              </select>

              <select
                value={homeClubId}
                onChange={(e) => {
                  const cid = e.target.value;
                  setHomeClubId(cid);
                  const found = allClubs.find((c) => c.id === cid);
                  if (found) setStadiumId(found.stadiumId);
                }}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {homeLeagueClubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? c.nameAr : c.name} (OVR {c.overallRating})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setHomeKitType('home')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border ${
                    homeKitType === 'home' ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                  }`}
                >
                  {isAr ? 'الزي الأساسي' : 'Home Kit'}
                </button>
                <button
                  onClick={() => setHomeKitType('away')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border ${
                    homeKitType === 'away' ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                  }`}
                >
                  {isAr ? 'الزي الاحتياطي' : 'Away Kit'}
                </button>
              </div>
            </div>
          </div>

          {/* Away Team Card */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold text-sky-400">{loc.awayTeam}</span>
              <span className="text-xs font-mono-nums text-amber-400">OVR {awayClub.overallRating}</span>
            </div>
            <div className="flex items-center gap-4 mb-4">
              <ClubBadge club={awayClub} size={56} />
              <div>
                <div className="text-lg font-bold text-white">{isAr ? awayClub.nameAr : awayClub.name}</div>
                <div className="text-xs text-slate-400">
                  ATK {awayClub.attackRating} · MID {awayClub.midfieldRating} · DEF {awayClub.defenseRating}
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <select
                value={awayLeagueId}
                onChange={(e) => {
                  const lid = e.target.value;
                  setAwayLeagueId(lid);
                  const clubs = getClubsByLeague(lid);
                  if (clubs[0]) setAwayClubId(clubs[0].id);
                }}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {LEAGUES.map((l) => (
                  <option key={l.id} value={l.id}>
                    {isAr ? l.nameAr : l.name}
                  </option>
                ))}
              </select>

              <select
                value={awayClubId}
                onChange={(e) => setAwayClubId(e.target.value)}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              >
                {awayLeagueClubs.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? c.nameAr : c.name} (OVR {c.overallRating})
                  </option>
                ))}
              </select>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAwayKitType('home')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border ${
                    awayKitType === 'home' ? 'bg-sky-600 border-sky-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                  }`}
                >
                  {isAr ? 'الزي الأساسي' : 'Home Kit'}
                </button>
                <button
                  onClick={() => setAwayKitType('away')}
                  className={`flex-1 py-2 rounded-lg text-xs font-bold border ${
                    awayKitType === 'away' ? 'bg-sky-600 border-sky-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                  }`}
                >
                  {isAr ? 'الزي الاحتياطي' : 'Away Kit'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stadium, Weather, Time, Season & Rules */}
        <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.stadium}</label>
            <select
              value={stadiumId}
              onChange={(e) => setStadiumId(e.target.value)}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              {STADIUMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {isAr ? s.nameAr : s.name} ({s.capacity.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.weather}</label>
            <select
              value={weather}
              onChange={(e) => setWeather(e.target.value as WeatherType)}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="clear">{loc.weathers.clear}</option>
              <option value="rain">{loc.weathers.rain}</option>
              <option value="fog">{loc.weathers.fog}</option>
              <option value="wind">{loc.weathers.wind}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.timeOfDay}</label>
            <select
              value={timeOfDay}
              onChange={(e) => setTimeOfDay(e.target.value as TimeOfDay)}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="day">{loc.times.day}</option>
              <option value="sunset">{loc.times.sunset}</option>
              <option value="night">{loc.times.night}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.season}</label>
            <select
              value={season}
              onChange={(e) => setSeason(e.target.value as SeasonType)}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="summer">{loc.seasons.summer}</option>
              <option value="autumn">{loc.seasons.autumn}</option>
              <option value="winter">{loc.seasons.winter}</option>
              <option value="spring">{loc.seasons.spring}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.difficulty}</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value="beginner">{loc.difficulties.beginner}</option>
              <option value="amateur">{loc.difficulties.amateur}</option>
              <option value="professional">{loc.difficulties.professional}</option>
              <option value="world_class">{loc.difficulties.world_class}</option>
              <option value="legendary">{loc.difficulties.legendary}</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">{loc.duration}</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
            >
              <option value={2}>2 {isAr ? 'دقائق (سريع)' : 'Minutes (Fast)'}</option>
              <option value={4}>4 {isAr ? 'دقائق (قياسي)' : 'Minutes (Standard)'}</option>
              <option value={6}>6 {isAr ? 'دقائق (طويل)' : 'Minutes (Extended)'}</option>
              <option value={10}>10 {isAr ? 'دقائق (كامل)' : 'Minutes (Full)'}</option>
            </select>
          </div>
        </div>

        {mode !== 'penalty_shootout' && (
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-semibold text-slate-300">{loc.formation}:</span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(FORMATIONS) as FormationId[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFormation(f)}
                    className={`px-2.5 py-1 rounded text-xs font-mono-nums font-bold ${
                      formation === f ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-300 border border-white/10'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input type="checkbox" checked={extraTimeEnabled} onChange={(e) => setExtraTimeEnabled(e.target.checked)} />
                {isAr ? 'أشواط إضافية عند التعادل' : 'Extra Time'}
              </label>
              <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                <input type="checkbox" checked={penaltiesEnabled} onChange={(e) => setPenaltiesEnabled(e.target.checked)} />
                {isAr ? 'ركلات ترجيح' : 'Penalties'}
              </label>
            </div>
          </div>
        )}

        <div className="flex justify-end">
          <button
            onClick={handleLaunch}
            className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-base font-bold text-white shadow-lg flex items-center gap-2.5"
          >
            {mode === 'penalty_shootout' ? <Sparkles className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            {loc.playMatch}
          </button>
        </div>
      </div>
    </div>
  );
}
