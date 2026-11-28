import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  Globe,
  HeartPulse,
  Play,
  Save,
  Star,
  TrendingUp,
  UserPlus,
} from 'lucide-react';
import {
  buildAttributes,
  getAllClubs,
  getClubById,
  getLeagueById,
  LEAGUES,
} from '../data/database';
import { t } from '../data/i18n';
import {
  CountryCode,
  GameSettings,
  HairStyle,
  MatchConfig,
  Player,
  PlayerAttributes,
  PlayerCareerState,
  PositionCode,
} from '../types/football';
import { createInitialLeagueState } from '../utils/seasonEngine';
import { upsertSaveSlot } from '../utils/storage';
import ClubBadge from './ClubBadge';

interface PlayerCreatorProps {
  settings: GameSettings;
  onCreated: (career: PlayerCareerState) => void;
  onBack: () => void;
}

const SKIN_SWATCHES = ['#f5d0b5', '#e0ac69', '#c68642', '#8d5524', '#6b4226'];
const HAIR_COLORS = ['#111827', '#3f2a1d', '#92400e', '#eab308', '#94a3b8'];
const BOOT_SWATCHES = ['#ef4444', '#facc15', '#38bdf8', '#10b981', '#ffffff', '#f97316'];

export function PlayerCareerCreator({ settings, onCreated, onBack }: PlayerCreatorProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const allClubs = getAllClubs();
  const starterClubs = allClubs.filter((c) => c.tier >= 2).length > 0 ? allClubs.filter((c) => c.tier >= 2) : allClubs;

  const [firstName, setFirstName] = useState(isAr ? 'كريم' : 'Karim');
  const [lastName, setLastName] = useState(isAr ? 'العالمي' : 'El Masry');
  const [nationality, setNationality] = useState<CountryCode>('EGY');
  const [age, setAge] = useState(18);
  const [heightCm, setHeightCm] = useState(179);
  const [weightKg, setWeightKg] = useState(73);
  const [skinTone, setSkinTone] = useState('#c68642');
  const [hairStyle, setHairStyle] = useState<HairStyle>('fade');
  const [hairColor, setHairColor] = useState('#111827');
  const [faceShape, setFaceShape] = useState<'oval' | 'square' | 'athletic'>('athletic');
  const [bootColor, setBootColor] = useState('#10b981');
  const [jerseyNumber, setJerseyNumber] = useState(10);
  const [position, setPosition] = useState<PositionCode>('ST');
  const [preferredFoot, setPreferredFoot] = useState<'right' | 'left'>('right');
  const [clubId, setClubId] = useState('egy_zagazig');

  const handleStart = () => {
    const club = getClubById(clubId);
    const startOvr = club.tier >= 4 ? 58 : club.tier === 3 ? 62 : 65;
    const player: Player = {
      id: `pro_${Date.now()}`,
      name: `${firstName} ${lastName}`,
      nameAr: `${firstName} ${lastName}`,
      nationality,
      age,
      position,
      preferredFoot,
      jerseyNumber,
      overall: startOvr,
      potential: 95,
      marketValue: 180,
      salary: 450,
      contractYears: 3,
      clubId: club.id,
      attributes: buildAttributes(startOvr, position, Math.random),
      appearance: {
        skinTone,
        hairStyle,
        hairColor,
        bootColor,
        heightCm,
        weightKg,
        faceShape,
      },
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      yellowCards: 0,
      redCards: 0,
      injuredWeeks: 0,
      morale: 90,
      isUserCreated: true,
    };

    const leagueState = createInitialLeagueState(club.leagueId);
    onCreated({
      player,
      clubId: club.id,
      leagueId: club.leagueId,
      seasonNumber: 1,
      weekNumber: 1,
      fame: 8,
      xp: 0,
      skillPoints: 5,
      agentName: isAr ? 'طارق السعيد (وكيل FIFA)' : 'Tarek El Said (FIFA Agent)',
      agentCommission: 8,
      nationalTeamCalledUp: false,
      internationalCaps: 0,
      internationalGoals: 0,
      awards: [],
      matchRatingsHistory: [],
      transferOffers: [],
      transferRequested: false,
      standings: { [club.leagueId]: leagueState.standings },
      fixtures: leagueState.fixtures,
      seasonStats: { appearances: 0, goals: 0, assists: 0, motm: 0, avgRating: 6.5 },
      history: [],
    });
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white flex items-center gap-2">
            <UserPlus className="w-6 h-6 text-emerald-400" />
            {isAr ? 'إنشاء لاعبك الاحترافي (مسار اللاعب)' : 'Create Your Pro (Player Career)'}
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Identity & Club */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-emerald-400">{isAr ? 'البيانات الشخصية' : 'Identity & Contract'}</h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'الاسم الأول' : 'First Name'}</label>
                <input value={firstName} onChange={(e) => setFirstName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'اللقب' : 'Last Name'}</label>
                <input value={lastName} onChange={(e) => setLastName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'الجنسية' : 'Nationality'}</label>
                <select value={nationality} onChange={(e) => setNationality(e.target.value as CountryCode)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  {(['EGY', 'KSA', 'MAR', 'ENG', 'ESP', 'ITA', 'GER'] as CountryCode[]).map((c) => (
                    <option key={c} value={c}>{loc.countries[c]}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'العمر' : 'Age'}: {age}</label>
                <input type="range" min={16} max={24} value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full mt-2" />
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'النادي الذي تبدأ منه (الأقسام الأدنى)' : 'Starting Club'}</label>
              <select value={clubId} onChange={(e) => setClubId(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                {starterClubs.map((c) => {
                  const lg = getLeagueById(c.leagueId);
                  return (
                    <option key={c.id} value={c.id}>
                      {isAr ? `${c.nameAr} (${lg.nameAr})` : `${c.name} (${lg.name})`}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Position & Physical */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-amber-400">{isAr ? 'المركز والخصائص البدنية' : 'Position & Physique'}</h2>
            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'مركز اللعب' : 'Playing Position'}</label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(loc.positions) as PositionCode[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPosition(p)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-bold border ${
                      position === p ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                    }`}
                  >
                    {p} · {loc.positions[p]}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'القدم المفضلة' : 'Preferred Foot'}</label>
                <select value={preferredFoot} onChange={(e) => setPreferredFoot(e.target.value as 'right' | 'left')} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  <option value="right">{isAr ? 'اليمنى' : 'Right'}</option>
                  <option value="left">{isAr ? 'اليسرى' : 'Left'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'رقم القميص' : 'Shirt Number'}</label>
                <input type="number" min={1} max={99} value={jerseyNumber} onChange={(e) => setJerseyNumber(Number(e.target.value))} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white font-mono-nums" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'الطول (سم)' : 'Height (cm)'}: {heightCm}</label>
                <input type="range" min={165} max={200} value={heightCm} onChange={(e) => setHeightCm(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'الوزن (كجم)' : 'Weight (kg)'}: {weightKg}</label>
                <input type="range" min={60} max={95} value={weightKg} onChange={(e) => setWeightKg(Number(e.target.value))} className="w-full" />
              </div>
            </div>
          </div>

          {/* Appearance Customization */}
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-sky-400">{isAr ? 'تخصيص المظهر والحذاء' : 'Appearance & Gear'}</h2>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'لون البشرة' : 'Skin Tone'}</label>
              <div className="flex gap-2">
                {SKIN_SWATCHES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSkinTone(s)}
                    className={`w-8 h-8 rounded-full border-2 ${skinTone === s ? 'border-emerald-400 scale-110' : 'border-white/20'}`}
                    style={{ backgroundColor: s }}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'تسريحة الشعر' : 'Hair Style'}</label>
                <select value={hairStyle} onChange={(e) => setHairStyle(e.target.value as HairStyle)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  <option value="fade">{isAr ? 'تدرج عصري' : 'Fade'}</option>
                  <option value="short">{isAr ? 'قصير كلاسيكي' : 'Short'}</option>
                  <option value="afro">{isAr ? 'أفرو' : 'Afro'}</option>
                  <option value="mohawk">{isAr ? 'موهوك' : 'Mohawk'}</option>
                  <option value="long">{isAr ? 'طويل' : 'Long'}</option>
                  <option value="bald">{isAr ? 'أصلع' : 'Bald'}</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">{isAr ? 'تخصيص الوجه' : 'Face Shape'}</label>
                <select value={faceShape} onChange={(e) => setFaceShape(e.target.value as typeof faceShape)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                  <option value="athletic">{isAr ? 'رياضي حاد' : 'Athletic'}</option>
                  <option value="oval">{isAr ? 'بيضاوي' : 'Oval'}</option>
                  <option value="square">{isAr ? 'مربع' : 'Square'}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'لون الشعر' : 'Hair Color'}</label>
              <div className="flex gap-2">
                {HAIR_COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setHairColor(c)}
                    className={`w-7 h-7 rounded-full border-2 ${hairColor === c ? 'border-emerald-400 scale-110' : 'border-white/20'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'لون الحذاء الرياضي' : 'Boot Color'}</label>
              <div className="flex gap-2">
                {BOOT_SWATCHES.map((b) => (
                  <button
                    key={b}
                    onClick={() => setBootColor(b)}
                    className={`w-7 h-7 rounded-full border-2 ${bootColor === b ? 'border-amber-400 scale-110' : 'border-white/20'}`}
                    style={{ backgroundColor: b }}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={handleStart}
              className="w-full mt-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white shadow-lg"
            >
              {isAr ? 'توقيع العقد وبدء المسيرة' : 'Sign Contract & Start Career'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PlayerCareerHubProps {
  career: PlayerCareerState;
  settings: GameSettings;
  onUpdateCareer: (next: PlayerCareerState) => void;
  onPlayMatch: (config: MatchConfig) => void;
  onBack: () => void;
}

export function PlayerCareerHub({ career, settings, onUpdateCareer, onPlayMatch, onBack }: PlayerCareerHubProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const club = getClubById(career.clubId);
  const league = getLeagueById(career.leagueId);
  const [tab, setTab] = useState<'overview' | 'attributes' | 'transfers' | 'standings'>('overview');
  const [saveNotice, setSaveNotice] = useState('');

  const nextFixture = career.fixtures.find(
    (f) => !f.played && (f.homeClubId === career.clubId || f.awayClubId === career.clubId)
  );
  const opponent = nextFixture
    ? getClubById(nextFixture.homeClubId === career.clubId ? nextFixture.awayClubId : nextFixture.homeClubId)
    : getClubById('egy_ahly');

  const upgradeAttribute = (key: keyof PlayerAttributes) => {
    if (career.skillPoints <= 0) return;
    const current = career.player.attributes[key];
    if (current >= 99) return;
    const nextAttrs = { ...career.player.attributes, [key]: current + 1 };
    const vals = Object.values(nextAttrs);
    const nextOvr = Math.min(99, Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) + 4);
    onUpdateCareer({
      ...career,
      skillPoints: career.skillPoints - 1,
      player: {
        ...career.player,
        overall: Math.max(career.player.overall, nextOvr),
        marketValue: Math.round(career.player.marketValue * 1.06),
        attributes: nextAttrs,
      },
    });
  };

  const launchNextMatch = (isNationalTeam = false) => {
    const isHome = isNationalTeam ? true : nextFixture?.homeClubId === career.clubId;
    onPlayMatch({
      id: `pc_${Date.now()}`,
      mode: 'player_career',
      homeClubId: isHome ? career.clubId : opponent.id,
      awayClubId: isHome ? opponent.id : career.clubId,
      homeKitType: 'home',
      awayKitType: 'away',
      stadiumId: isHome ? club.stadiumId : opponent.stadiumId,
      weather: career.weekNumber % 5 === 0 ? 'rain' : 'clear',
      timeOfDay: career.weekNumber % 2 === 0 ? 'night' : 'day',
      season: career.weekNumber < 10 ? 'autumn' : 'spring',
      durationMinutes: settings.matchDurationMinutes,
      difficulty: settings.difficulty,
      extraTimeEnabled: isNationalTeam,
      penaltiesEnabled: isNationalTeam,
      varEnabled: true,
      competitionName: isNationalTeam ? 'International Call-Up Match' : league.name,
      competitionNameAr: isNationalTeam ? 'مباراة المنتخب الوطني الدولية' : league.nameAr,
      controlledSide: isHome ? 'home' : 'away',
      proPlayerId: career.player.id,
    });
  };

  const handleManualSave = () => {
    upsertSaveSlot({
      slotId: `player_${career.player.id}`,
      label: `${career.player.nameAr} (${club.nameAr})`,
      type: 'player_career',
      updatedAt: new Date().toISOString(),
      summary: `S${career.seasonNumber} · OVR ${career.player.overall} · ${career.seasonStats.goals}G`,
      data: career,
    });
    setSaveNotice(isAr ? 'تم حفظ مسيرة اللاعب بنجاح!' : 'Player career saved!');
    setTimeout(() => setSaveNotice(''), 2500);
  };

  const attrLabels: Array<{ key: keyof PlayerAttributes; ar: string; en: string }> = [
    { key: 'pace', ar: 'السرعة', en: 'Pace' },
    { key: 'shooting', ar: 'التسديد', en: 'Shooting' },
    { key: 'passing', ar: 'التمرير', en: 'Passing' },
    { key: 'dribbling', ar: 'المراوغة', en: 'Dribbling' },
    { key: 'physical', ar: 'القوة البدنية', en: 'Physical' },
    { key: 'defending', ar: 'الدفاع', en: 'Defending' },
    { key: 'vision', ar: 'الرؤية', en: 'Vision' },
    { key: 'finishing', ar: 'إنهاء الهجمات', en: 'Finishing' },
    { key: 'stamina', ar: 'اللياقة', en: 'Stamina' },
    { key: 'positioning', ar: 'التمركز', en: 'Positioning' },
  ];

  const standings = career.standings[career.leagueId] || [];

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'overview', label: isAr ? 'المسيرة والمباراة' : 'Career Hub' },
              { id: 'attributes', label: isAr ? 'تطوير القدرات' : 'Attributes' },
              { id: 'transfers', label: isAr ? 'العقود والانتقالات' : 'Contracts & Offers' },
              { id: 'standings', label: isAr ? 'جدول الدوري' : 'Standings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-4 py-2 rounded-lg text-xs font-bold ${
                  tab === item.id ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-300 border border-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button onClick={handleManualSave} className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" />
              {loc.saveGame}
            </button>
          </div>
        </div>

        {saveNotice && <div className="mb-4 px-4 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">{saveNotice}</div>}

        {/* Player Banner Summary */}
        <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <ClubBadge club={club} size={58} />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-white">{career.player.nameAr}</span>
                <span className="font-mono-nums text-xs font-bold text-amber-400">#{career.player.jerseyNumber} · {career.player.position}</span>
              </div>
              <div className="text-xs text-slate-400 mt-1">
                {isAr ? club.nameAr : club.name} · {isAr ? league.nameAr : league.name} · {isAr ? `الموسم ${career.seasonNumber} - الأسبوع ${career.weekNumber}` : `Season ${career.seasonNumber} Week ${career.weekNumber}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 font-mono-nums text-center">
            <div>
              <div className="text-[11px] text-slate-400">OVR</div>
              <div className="text-2xl font-extrabold text-emerald-400">{career.player.overall}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'القيمة' : 'VALUE'}</div>
              <div className="text-lg font-bold text-amber-400">€{career.player.marketValue}k</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'الشهرة' : 'FAME'}</div>
              <div className="text-lg font-bold text-sky-400">{career.fame}%</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'أهداف' : 'GOALS'}</div>
              <div className="text-lg font-bold text-white">{career.seasonStats.goals}</div>
            </div>
          </div>
        </div>

        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Next Match Card */}
            <div className="lg:col-span-2 bg-slate-900 border border-white/15 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-emerald-400 mb-3">{isAr ? 'المباراة القادمة في الدوري' : 'NEXT LEAGUE FIXTURE'}</div>
                {career.player.injuredWeeks > 0 ? (
                  <div className="bg-rose-950/50 border border-rose-500/40 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <HeartPulse className="w-6 h-6 text-rose-400" />
                      <div>
                        <div className="font-bold text-white">{isAr ? 'إصابة عضلية — فترة تعافي' : 'Injury Recovery'}</div>
                        <div className="text-xs text-rose-200">
                          {isAr ? `متبقي ${career.player.injuredWeeks} أسبوع للعودة للملاعب` : `${career.player.injuredWeeks} week(s) remaining`}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        onUpdateCareer({
                          ...career,
                          weekNumber: career.weekNumber + 1,
                          player: { ...career.player, injuredWeeks: Math.max(0, career.player.injuredWeeks - 1) },
                        })
                      }
                      className="px-4 py-2 rounded-lg bg-rose-600 text-xs font-bold text-white"
                    >
                      {isAr ? 'استكمال العلاج والتعافي' : 'Advance Recovery'}
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-slate-950/70 border border-white/10 rounded-xl p-5">
                    <div className="flex items-center gap-3">
                      <ClubBadge club={club} size={46} />
                      <span className="font-bold text-white">{isAr ? club.nameAr : club.name}</span>
                    </div>
                    <span className="font-display text-2xl font-bold text-amber-400">VS</span>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-white">{isAr ? opponent.nameAr : opponent.name}</span>
                      <ClubBadge club={opponent} size={46} />
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {career.player.injuredWeeks === 0 && (
                  <button
                    onClick={() => launchNextMatch(false)}
                    className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white flex items-center gap-2"
                  >
                    <Play className="w-4 h-4" />
                    {isAr ? 'العب المباراة الآن (3D)' : 'Play Match (3D)'}
                  </button>
                )}

                {career.nationalTeamCalledUp && (
                  <button
                    onClick={() => launchNextMatch(true)}
                    className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-sm font-bold text-slate-950 flex items-center gap-2"
                  >
                    <Globe className="w-4 h-4" />
                    {isAr ? 'مباراة المنتخب الوطني' : 'National Team Match'}
                  </button>
                )}
              </div>
            </div>

            {/* Awards & National Team Status */}
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <div className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <Award className="w-4 h-4" />
                {isAr ? 'الجوائز والإنجازات' : 'Awards & Honors'}
              </div>
              <div className="text-xs text-slate-300 space-y-2">
                <div className="flex justify-between">
                  <span>{isAr ? 'رجل المباراة (MOTM)' : 'Man of the Match'}</span>
                  <span className="font-mono-nums font-bold text-white">{career.seasonStats.motm}</span>
                </div>
                <div className="flex justify-between">
                  <span>{isAr ? 'مباريات المنتخب الوطني' : 'International Caps'}</span>
                  <span className="font-mono-nums font-bold text-white">{career.internationalCaps}</span>
                </div>
                <div className="flex justify-between">
                  <span>{isAr ? 'استدعاء المنتخب' : 'National Call-up'}</span>
                  <span className={career.nationalTeamCalledUp ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {career.nationalTeamCalledUp ? (isAr ? 'مستدعى ✓' : 'Called Up ✓') : (isAr ? 'قيد المراقبة (OVR 72+)' : 'Scouting (OVR 72+)')}
                  </span>
                </div>
              </div>
              <div className="pt-3 border-t border-white/10">
                <div className="text-xs text-slate-400 mb-2">{isAr ? 'الجوائز الكبرى' : 'Major Trophies'}</div>
                {career.awards.length === 0 ? (
                  <p className="text-xs text-slate-500">{isAr ? 'واصل التألق لحصد هداف الدوري وأفضل لاعب شاب والكرة الذهبية.' : 'Keep scoring to win Golden Boot, Young Player & Ballon d’Or.'}</p>
                ) : (
                  <div className="space-y-1">
                    {career.awards.map((a, i) => (
                      <div key={i} className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5" /> {a}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'attributes' && (
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-emerald-400" />
                  {isAr ? 'تطوير قدرات اللاعب' : 'Player Attribute Progression'}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isAr ? 'ارفع مستواك عبر أداء المباريات والتدريب' : 'Earn Skill Points from match ratings and training drills'}
                </p>
              </div>
              <div className="px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-500/40 font-mono-nums text-sm font-bold text-amber-400">
                {isAr ? 'نقاط التطوير:' : 'Skill Points:'} {career.skillPoints}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {attrLabels.map((item) => {
                const val = career.player.attributes[item.key];
                return (
                  <div key={item.key} className="bg-slate-950/70 border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between text-xs font-bold mb-1.5">
                        <span className="text-white">{isAr ? item.ar : item.en}</span>
                        <span className="font-mono-nums text-emerald-400">{val} / 99</span>
                      </div>
                      <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${val}%` }} />
                      </div>
                    </div>
                    <button
                      disabled={career.skillPoints <= 0 || val >= 99}
                      onClick={() => upgradeAttribute(item.key)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-35 text-xs font-bold text-white"
                    >
                      +1
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'transfers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                {isAr ? 'العقد والوكيل' : 'Contract & Agent'}
              </h3>
              <div className="space-y-2 text-sm text-slate-300">
                <div className="flex justify-between"><span>{isAr ? 'وكيل اللاعب:' : 'Agent:'}</span><span className="text-white font-semibold">{career.agentName}</span></div>
                <div className="flex justify-between"><span>{isAr ? 'الراتب الأسبوعي:' : 'Weekly Salary:'}</span><span className="font-mono-nums text-emerald-400">€{career.player.salary}/w</span></div>
                <div className="flex justify-between"><span>{isAr ? 'مدة العقد المتبقية:' : 'Contract Left:'}</span><span className="font-mono-nums text-white">{career.player.contractYears} {isAr ? 'سنوات' : 'yrs'}</span></div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() =>
                    onUpdateCareer({
                      ...career,
                      player: { ...career.player, contractYears: career.player.contractYears + 2, salary: Math.round(career.player.salary * 1.25) },
                    })
                  }
                  className="flex-1 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                >
                  {isAr ? 'تجديد العقد (+25% راتب)' : 'Renew Contract (+25%)'}
                </button>
                <button
                  onClick={() => {
                    const higherClubs = getAllClubs().filter((c) => c.overallRating > club.overallRating && c.overallRating <= career.player.overall + 18);
                    const bidder = higherClubs[Math.floor(Math.random() * Math.max(1, higherClubs.length))] || getClubById('egy_ahly');
                    onUpdateCareer({
                      ...career,
                      transferRequested: true,
                      transferOffers: [
                        ...career.transferOffers,
                        {
                          id: `offer_${Date.now()}`,
                          fromClubId: bidder.id,
                          toClubId: career.clubId,
                          playerId: career.player.id,
                          fee: Math.round(career.player.marketValue * 1.2),
                          salaryOffer: Math.round(career.player.salary * 1.6),
                          contractYears: 4,
                          isLoan: false,
                          status: 'pending',
                        },
                      ],
                    });
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950"
                >
                  {isAr ? 'طلب الرحيل وجلب عروض' : 'Request Transfer'}
                </button>
              </div>
            </div>

            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5">
              <h3 className="text-base font-bold text-white mb-3">{isAr ? 'عروض الانتقال الواردة' : 'Incoming Club Offers'}</h3>
              {career.transferOffers.length === 0 ? (
                <p className="text-xs text-slate-400">{isAr ? 'لا توجد عروض حالية. تألق في المباريات أو اطلب من وكيلك جلب عروض.' : 'No active offers yet. Impress scouts or ask your agent for a transfer.'}</p>
              ) : (
                <div className="space-y-3">
                  {career.transferOffers.map((off) => {
                    const target = getClubById(off.fromClubId);
                    return (
                      <div key={off.id} className="bg-slate-950/70 border border-white/10 rounded-xl p-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <ClubBadge club={target} size={36} />
                          <div>
                            <div className="text-sm font-bold text-white">{isAr ? target.nameAr : target.name}</div>
                            <div className="text-xs text-slate-400 font-mono-nums">€{off.salaryOffer}/w · {off.contractYears}y</div>
                          </div>
                        </div>
                        <button
                          onClick={() => {
                            const newLeague = createInitialLeagueState(target.leagueId);
                            onUpdateCareer({
                              ...career,
                              clubId: target.id,
                              leagueId: target.leagueId,
                              transferRequested: false,
                              transferOffers: [],
                              standings: { ...career.standings, [target.leagueId]: newLeague.standings },
                              fixtures: newLeague.fixtures,
                              player: { ...career.player, clubId: target.id, salary: off.salaryOffer, contractYears: off.contractYears },
                            });
                          }}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white"
                        >
                          {isAr ? 'قبول الانتقال' : 'Accept'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'standings' && (
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 overflow-x-auto">
            <h3 className="text-base font-bold text-white mb-4">{isAr ? league.nameAr : league.name}</h3>
            <table className="w-full text-xs text-start font-mono-nums">
              <thead>
                <tr className="text-slate-400 border-b border-white/10">
                  <th className="py-2">#</th>
                  <th className="py-2 text-start">{isAr ? 'النادي' : 'Club'}</th>
                  <th className="py-2">P</th>
                  <th className="py-2">W</th>
                  <th className="py-2">D</th>
                  <th className="py-2">L</th>
                  <th className="py-2">GD</th>
                  <th className="py-2">PTS</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((row, idx) => {
                  const c = getClubById(row.clubId);
                  return (
                    <tr key={row.clubId} className={`border-b border-white/5 ${row.clubId === career.clubId ? 'bg-emerald-950/50 font-bold text-emerald-300' : 'text-slate-200'}`}>
                      <td className="py-2 px-1">{idx + 1}</td>
                      <td className="py-2 flex items-center gap-2 font-sans">
                        <ClubBadge club={c} size={22} />
                        <span>{isAr ? c.nameAr : c.name}</span>
                      </td>
                      <td className="py-2">{row.played}</td>
                      <td className="py-2">{row.won}</td>
                      <td className="py-2">{row.drawn}</td>
                      <td className="py-2">{row.lost}</td>
                      <td className="py-2">{row.gf - row.ga}</td>
                      <td className="py-2 text-amber-400 font-bold">{row.points}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
