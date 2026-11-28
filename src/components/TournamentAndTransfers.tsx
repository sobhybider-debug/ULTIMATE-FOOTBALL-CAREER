import { useState } from 'react';
import {
  ArrowLeft,
  DollarSign,
  Newspaper,
  Play,
  Sliders,
  Trash2,
  Trophy,
  Upload,
} from 'lucide-react';
import {
  getAllClubs,
  getAllPlayers,
  getClubById,
  saveCustomPlayer,
  STADIUMS,
} from '../data/database';
import { t } from '../data/i18n';
import {
  CameraMode,
  CustomTournamentState,
  DifficultyLevel,
  GameSettings,
  MatchConfig,
  NewsItem,
  SaveSlot,
  TournamentFormat,
} from '../types/football';
import { generateRoundRobinFixtures, initStandingsForClubs } from '../utils/seasonEngine';
import { deleteSaveSlot, loadNewsFeed, loadSaveSlots, pushNewsItem } from '../utils/storage';
import ClubBadge from './ClubBadge';

interface TournamentViewProps {
  settings: GameSettings;
  activeTournament: CustomTournamentState | null;
  onCreateTournament: (tr: CustomTournamentState) => void;
  onPlayMatch: (config: MatchConfig) => void;
  onBack: () => void;
}

export function CustomTournamentView({
  settings,
  activeTournament,
  onCreateTournament,
  onPlayMatch,
  onBack,
}: TournamentViewProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const allClubs = getAllClubs();

  const [name, setName] = useState(isAr ? 'كأس التحدي العربي والأوروبي' : 'Champions Super Cup');
  const [teamCount, setTeamCount] = useState<4 | 8 | 16>(8);
  const [format, setFormat] = useState<TournamentFormat>('knockout');
  const [stadiumId, setStadiumId] = useState('std_cairo');
  const [prizeMoney, setPrizeMoney] = useState(10000);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'egy_ahly',
    'egy_zamalek',
    'ksa_hilal',
    'ksa_nassr',
    'mar_raja',
    'esp_realmadrid',
    'eng_liverpool',
    'ger_bayern',
  ]);
  const [userClubId, setUserClubId] = useState('egy_ahly');

  const toggleClub = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 2) setSelectedIds(selectedIds.filter((x) => x !== id));
    } else if (selectedIds.length < teamCount) {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleBuild = () => {
    const participants = selectedIds.slice(0, teamCount);
    while (participants.length < teamCount) {
      const next = allClubs.find((c) => !participants.includes(c.id));
      if (!next) break;
      participants.push(next.id);
    }

    const koMatches = [];
    for (let i = 0; i < participants.length; i += 2) {
      koMatches.push({
        id: `ko_r1_${i}`,
        homeClubId: participants[i],
        awayClubId: participants[i + 1] || participants[0],
      });
    }

    onCreateTournament({
      id: `tourn_${Date.now()}`,
      name,
      format,
      teamIds: participants,
      stadiumId,
      prizeMoney,
      userClubId: participants.includes(userClubId) ? userClubId : participants[0],
      currentRound: 1,
      standings: initStandingsForClubs(participants),
      fixtures: generateRoundRobinFixtures(participants, format === 'double_league'),
      knockoutRounds:
        format === 'knockout' || format === 'groups_knockout'
          ? [{ roundName: 'Quarter-Finals / Opening Round', roundNameAr: 'الدور الإقصائي', matches: koMatches }]
          : [],
    });
  };

  if (activeTournament) {
    const nextFix = activeTournament.fixtures.find(
      (f) => !f.played && (f.homeClubId === activeTournament.userClubId || f.awayClubId === activeTournament.userClubId)
    );
    const nextKo = activeTournament.knockoutRounds[activeTournament.knockoutRounds.length - 1]?.matches.find(
      (m) => !m.winnerId && (m.homeClubId === activeTournament.userClubId || m.awayClubId === activeTournament.userClubId)
    );
    const hId = nextKo ? nextKo.homeClubId : nextFix?.homeClubId || activeTournament.teamIds[0];
    const aId = nextKo ? nextKo.awayClubId : nextFix?.awayClubId || activeTournament.teamIds[1];
    const hClub = getClubById(hId);
    const aClub = getClubById(aId);

    return (
      <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
              <ArrowLeft className="w-4 h-4" />
              {loc.backToMenu}
            </button>
            <h1 className="font-display text-2xl font-bold text-amber-400 flex items-center gap-2">
              <Trophy className="w-6 h-6" />
              {activeTournament.name}
            </h1>
          </div>

          {activeTournament.championId ? (
            <div className="bg-slate-900 border border-amber-500/40 rounded-2xl p-8 text-center">
              <Trophy className="w-12 h-12 text-amber-400 mx-auto mb-3" />
              <div className="text-2xl font-bold text-white">
                {isAr ? `بطل البطولة: ${getClubById(activeTournament.championId).nameAr}` : `Champion: ${getClubById(activeTournament.championId).name}`}
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <ClubBadge club={hClub} size={48} />
                <span className="font-bold text-white">{isAr ? hClub.nameAr : hClub.name}</span>
                <span className="font-display text-xl text-amber-400">VS</span>
                <span className="font-bold text-white">{isAr ? aClub.nameAr : aClub.name}</span>
                <ClubBadge club={aClub} size={48} />
              </div>
              <button
                onClick={() =>
                  onPlayMatch({
                    id: `tm_${Date.now()}`,
                    mode: 'tournament',
                    homeClubId: hId,
                    awayClubId: aId,
                    homeKitType: 'home',
                    awayKitType: 'away',
                    stadiumId: activeTournament.stadiumId,
                    weather: 'clear',
                    timeOfDay: 'night',
                    season: 'spring',
                    durationMinutes: settings.matchDurationMinutes,
                    difficulty: settings.difficulty,
                    extraTimeEnabled: activeTournament.format === 'knockout',
                    penaltiesEnabled: activeTournament.format === 'knockout',
                    varEnabled: true,
                    competitionName: activeTournament.name,
                    competitionNameAr: activeTournament.name,
                    controlledSide: hId === activeTournament.userClubId ? 'home' : 'away',
                  })
                }
                className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white flex items-center gap-2"
              >
                <Play className="w-4 h-4" />
                {loc.playMatch}
              </button>
            </div>
          )}

          {/* Standings / Bracket */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 overflow-x-auto">
            <h3 className="text-sm font-bold text-white mb-3">{isAr ? 'الفرق والنتائج' : 'Tournament Table'}</h3>
            <table className="w-full text-xs text-start font-mono-nums">
              <thead>
                <tr className="text-slate-400 border-b border-white/10">
                  <th className="py-2">#</th>
                  <th className="py-2 text-start">{isAr ? 'النادي' : 'Club'}</th>
                  <th className="py-2">P</th>
                  <th className="py-2">W</th>
                  <th className="py-2">D</th>
                  <th className="py-2">L</th>
                  <th className="py-2">PTS</th>
                </tr>
              </thead>
              <tbody>
                {activeTournament.standings.map((r, i) => {
                  const c = getClubById(r.clubId);
                  return (
                    <tr key={r.clubId} className="border-b border-white/5 text-slate-200">
                      <td className="py-2">{i + 1}</td>
                      <td className="py-2 flex items-center gap-2 font-sans">
                        <ClubBadge club={c} size={22} />
                        <span>{isAr ? c.nameAr : c.name}</span>
                      </td>
                      <td className="py-2">{r.played}</td>
                      <td className="py-2">{r.won}</td>
                      <td className="py-2">{r.drawn}</td>
                      <td className="py-2">{r.lost}</td>
                      <td className="py-2 text-amber-400 font-bold">{r.points}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl font-bold text-white">{loc.customTournament}</h1>
        </div>

        <div className="bg-slate-900 border border-white/15 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'اسم البطولة' : 'Tournament Name'}</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'نظام البطولة' : 'Format'}</label>
              <select value={format} onChange={(e) => setFormat(e.target.value as TournamentFormat)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                <option value="knockout">{isAr ? 'خروج مغلوب مباشرة' : 'Direct Knockout'}</option>
                <option value="single_league">{isAr ? 'دوري من دور واحد' : 'Single Round-Robin'}</option>
                <option value="double_league">{isAr ? 'دوري ذهاب وإياب' : 'Home & Away League'}</option>
                <option value="groups_knockout">{isAr ? 'مجموعات ثم خروج مغلوب' : 'Groups + Knockout'}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'عدد الفرق' : 'Number of Teams'}</label>
              <select value={teamCount} onChange={(e) => setTeamCount(Number(e.target.value) as 4 | 8 | 16)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                <option value={4}>4 {isAr ? 'فرق' : 'Teams'}</option>
                <option value={8}>8 {isAr ? 'فرق' : 'Teams'}</option>
                <option value={16}>16 {isAr ? 'فريقًا' : 'Teams'}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">{loc.stadium}</label>
              <select value={stadiumId} onChange={(e) => setStadiumId(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                {STADIUMS.map((s) => (
                  <option key={s.id} value={s.id}>{isAr ? s.nameAr : s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'فريقك في البطولة' : 'Your Team'}</label>
              <select value={userClubId} onChange={(e) => setUserClubId(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                {selectedIds.map((id) => {
                  const c = getClubById(id);
                  return <option key={id} value={id}>{isAr ? c.nameAr : c.name}</option>;
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'جائزة البطل (€K)' : 'Prize Money (€K)'}</label>
              <input type="number" value={prizeMoney} onChange={(e) => setPrizeMoney(Number(e.target.value))} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white font-mono-nums" />
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-300 mb-2">
              {isAr ? `اختر الأندية المشاركة (${selectedIds.length} / ${teamCount})` : `Select Clubs (${selectedIds.length} / ${teamCount})`}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto">
              {allClubs.map((c) => {
                const active = selectedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggleClub(c.id)}
                    className={`p-2 rounded-lg border text-xs text-start flex items-center gap-2 ${
                      active ? 'bg-emerald-950/70 border-emerald-500 text-white' : 'bg-slate-950/60 border-white/10 text-slate-400'
                    }`}
                  >
                    <ClubBadge club={c} size={22} />
                    <span className="truncate">{isAr ? c.nameAr : c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button onClick={handleBuild} className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white">
            {isAr ? 'إنشاء البطولة وبدء المنافسات' : 'Create & Start Tournament'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface TransfersNewsProps {
  settings: GameSettings;
  userClubId?: string;
  onBack: () => void;
}

export function TransfersAndNewsView({ settings, userClubId = 'egy_ahly', onBack }: TransfersNewsProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const [search, setSearch] = useState('');
  const [news, setNews] = useState<NewsItem[]>(loadNewsFeed());
  const [negotiationMsg, setNegotiationMsg] = useState('');
  const players = getAllPlayers().filter((p) =>
    (p.name + p.nameAr).toLowerCase().includes(search.toLowerCase())
  );
  const userClub = getClubById(userClubId);

  const handleSignPlayer = (playerId: string, fee: number, isLoan: boolean) => {
    const p = players.find((x) => x.id === playerId);
    if (!p) return;
    saveCustomPlayer({ ...p, clubId: userClub.id });
    const item: NewsItem = {
      id: `n_${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      title: `${userClub.name} signs ${p.name} (${isLoan ? 'Loan' : `€${fee}k`})`,
      titleAr: `رسميًا: ${userClub.nameAr} يتعاقد مع ${p.nameAr} (${isLoan ? 'إعارة' : `€${fee}k`})`,
      body: 'Transfer negotiations concluded successfully.',
      bodyAr: 'تمت مفاوضات الانتقال بنجاح بعد الاتفاق مع وكيل اللاعب.',
      category: 'transfer',
      clubId: userClub.id,
    };
    setNews(pushNewsItem(item));
    setNegotiationMsg(isAr ? `تم التعاقد مع ${p.nameAr} لصالح ${userClub.nameAr}!` : `Signed ${p.name} for ${userClub.name}!`);
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl font-bold text-white">{loc.transfersNews}</h1>
        </div>

        {negotiationMsg && <div className="mb-4 px-4 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">{negotiationMsg}</div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transfer Market */}
          <div className="lg:col-span-2 bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-amber-400" />
                {isAr ? `سوق الانتقالات (${userClub.nameAr})` : `Transfer Market (${userClub.name})`}
              </h2>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isAr ? 'ابحث عن لاعب...' : 'Search player...'}
                className="bg-slate-950 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </div>

            <div className="space-y-2 max-h-[460px] overflow-y-auto pe-1">
              {players.slice(0, 45).map((p) => {
                const c = getClubById(p.clubId);
                return (
                  <div key={p.id} className="bg-slate-950/70 border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3">
                      <ClubBadge club={c} size={28} />
                      <div>
                        <div className="font-bold text-white">{isAr ? p.nameAr : p.name}</div>
                        <div className="text-slate-400">{p.position} · OVR {p.overall} · {isAr ? c.nameAr : c.name} · €{p.marketValue}k</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleSignPlayer(p.id, p.marketValue, true)}
                        className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold"
                      >
                        {isAr ? 'إعارة' : 'Loan'}
                      </button>
                      <button
                        onClick={() => handleSignPlayer(p.id, p.marketValue, false)}
                        className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                      >
                        {isAr ? 'شراء العقد' : 'Buy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Football News Feed */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Newspaper className="w-4 h-4 text-emerald-400" />
              {isAr ? 'آخر أخبار الملاعب والانتقالات' : 'Breaking Football News'}
            </h2>
            <div className="space-y-3 max-h-[460px] overflow-y-auto pe-1">
              {news.map((n) => (
                <div key={n.id} className="bg-slate-950/70 border border-white/10 rounded-xl p-3.5">
                  <div className="text-[11px] text-amber-400 font-mono-nums">{n.date}</div>
                  <div className="text-sm font-bold text-white mt-0.5">{isAr ? n.titleAr : n.title}</div>
                  <p className="text-xs text-slate-400 mt-1">{isAr ? n.bodyAr : n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface SettingsAndSavesProps {
  settings: GameSettings;
  onUpdateSettings: (next: GameSettings) => void;
  onLoadSlot: (slot: SaveSlot) => void;
  onBack: () => void;
}

export function SettingsAndSavesView({ settings, onUpdateSettings, onLoadSlot, onBack }: SettingsAndSavesProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const [slots, setSlots] = useState<SaveSlot[]>(loadSaveSlots());

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-400" />
            {loc.settings}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Gameplay & Audio Settings */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-emerald-400">{isAr ? 'إعدادات اللعب والصوت والرسومات' : 'Gameplay, Audio & Graphics'}</h2>

            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'لغة الواجهة' : 'UI Language'}</label>
              <div className="flex gap-2">
                <button onClick={() => onUpdateSettings({ ...settings, language: 'ar' })} className={`flex-1 py-2 rounded-lg text-xs font-bold ${settings.language === 'ar' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-300'}`}>العربية</button>
                <button onClick={() => onUpdateSettings({ ...settings, language: 'en' })} className={`flex-1 py-2 rounded-lg text-xs font-bold ${settings.language === 'en' ? 'bg-emerald-600 text-white' : 'bg-slate-950 text-slate-300'}`}>English</button>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'التعليق الصوتي للمباريات' : 'Match Commentary'}</label>
              <select value={settings.commentaryLanguage} onChange={(e) => onUpdateSettings({ ...settings, commentaryLanguage: e.target.value as 'ar' | 'en' | 'off' })} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                <option value="ar">{isAr ? 'تعليق عربي مباشر' : 'Arabic Live Commentary'}</option>
                <option value="en">{isAr ? 'تعليق إنجليزي مباشر' : 'English Live Commentary'}</option>
                <option value="off">{isAr ? 'إيقاف التعليق' : 'Commentary Off'}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{loc.difficulty}</label>
                <select value={settings.difficulty} onChange={(e) => onUpdateSettings({ ...settings, difficulty: e.target.value as DifficultyLevel })} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  <option value="beginner">{loc.difficulties.beginner}</option>
                  <option value="amateur">{loc.difficulties.amateur}</option>
                  <option value="professional">{loc.difficulties.professional}</option>
                  <option value="world_class">{loc.difficulties.world_class}</option>
                  <option value="legendary">{loc.difficulties.legendary}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'زاوية الكاميرا الافتراضية' : 'Default Camera'}</label>
                <select value={settings.cameraMode} onChange={(e) => onUpdateSettings({ ...settings, cameraMode: e.target.value as CameraMode })} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  <option value="broadcast">Broadcast</option>
                  <option value="tele">Tele</option>
                  <option value="pro">Pro Player</option>
                  <option value="action">Action</option>
                  <option value="overhead">Tactical</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'مستوى صوت الجماهير:' : 'Crowd Volume:'} {Math.round(settings.crowdVolume * 100)}%</label>
              <input type="range" min={0} max={1} step={0.05} value={settings.crowdVolume} onChange={(e) => onUpdateSettings({ ...settings, crowdVolume: Number(e.target.value) })} className="w-full" />
            </div>

            <label className="flex items-center justify-between bg-slate-950/70 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white cursor-pointer">
              <span>{isAr ? 'تفعيل أزرار اللمس وعصا التحكم على الشاشة' : 'Enable On-Screen Touch Controls'}</span>
              <input type="checkbox" checked={settings.touchControlsEnabled} onChange={(e) => onUpdateSettings({ ...settings, touchControlsEnabled: e.target.checked })} />
            </label>
          </div>

          {/* Save Slots */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <h2 className="text-base font-bold text-amber-400">{isAr ? 'خانات الحفظ واستكمال اللعب' : 'Saved Careers & Tournaments'}</h2>
            {slots.length === 0 ? (
              <p className="text-xs text-slate-400">{isAr ? 'لا توجد ملفات حفظ بعد. ابدأ مسيرة لاعب أو مدرب وسيتم الحفظ تلقائيًا.' : 'No save files yet. Start a career or tournament to auto-save.'}</p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {slots.map((s) => (
                  <div key={s.slotId} className="bg-slate-950/70 border border-white/10 rounded-xl p-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-white">{s.label}</div>
                      <div className="text-[11px] text-slate-400">{s.summary}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => onLoadSlot(s)} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white flex items-center gap-1">
                        <Upload className="w-3.5 h-3.5" />
                        {loc.loadGame}
                      </button>
                      <button
                        onClick={() => {
                          deleteSaveSlot(s.slotId);
                          setSlots(loadSaveSlots());
                        }}
                        className="p-1.5 rounded bg-rose-600/20 text-rose-400 hover:bg-rose-600/30"
                        aria-label="Delete save"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
