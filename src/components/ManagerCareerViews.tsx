import { useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  ClipboardList,
  DollarSign,
  Dumbbell,
  Play,
  Save,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import {
  getAllClubs,
  getClubById,
  getClubSquad,
  getLeagueById,
} from '../data/database';
import { FORMATIONS } from '../data/formations';
import { t } from '../data/i18n';
import {
  CountryCode,
  FormationId,
  GameSettings,
  ManagerCareerState,
  MatchConfig,
  PlayStyle,
  PositionCode,
  TrainingDrillType,
  YouthProspect,
} from '../types/football';
import { createInitialLeagueState } from '../utils/seasonEngine';
import { upsertSaveSlot } from '../utils/storage';
import ClubBadge from './ClubBadge';

interface ManagerCreatorProps {
  settings: GameSettings;
  onCreated: (career: ManagerCareerState) => void;
  onBack: () => void;
}

export function ManagerCareerCreator({ settings, onCreated, onBack }: ManagerCreatorProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const allClubs = getAllClubs();

  const [managerName, setManagerName] = useState(isAr ? 'حسام البدري جونيور' : 'Coach Tarek');
  const [nationality, setNationality] = useState<CountryCode>('EGY');
  const [suitColor, setSuitColor] = useState('#0f172a');
  const [clubId, setClubId] = useState('egy_mokawloon');

  const selectedClub = getClubById(clubId);

  const handleStart = () => {
    const squad = getClubSquad(selectedClub.id);
    const leagueState = createInitialLeagueState(selectedClub.leagueId);
    const targetPos = selectedClub.tier === 1 && selectedClub.reputation >= 80 ? 2 : selectedClub.tier >= 2 ? 3 : 8;

    onCreated({
      managerName,
      managerNameAr: managerName,
      nationality,
      appearance: { skinTone: '#c68642', hairColor: '#111827', suitColor },
      clubId: selectedClub.id,
      leagueId: selectedClub.leagueId,
      seasonNumber: 1,
      weekNumber: 1,
      contractYears: 2,
      salary: 3500,
      boardConfidence: 75,
      fanTrust: 72,
      popularity: 45,
      boardObjective: `Finish Top ${targetPos} in the league`,
      boardObjectiveAr: `إنهاء الدوري ضمن المراكز الـ ${targetPos} الأولى`,
      targetPosition: targetPos,
      formation: selectedClub.formation,
      playStyle: selectedClub.playStyle,
      startingLineupIds: squad.slice(0, 11).map((p) => p.id),
      trainingFocus: 'shooting',
      youthAcademy: [
        { id: 'yp_1', name: 'Ziad Samir', nameAr: 'زياد سمير', age: 17, position: 'CAM', currentRating: 61, potential: 86, nationality: selectedClub.country },
        { id: 'yp_2', name: 'Youssef Adel', nameAr: 'يوسف عادل', age: 16, position: 'ST', currentRating: 59, potential: 88, nationality: selectedClub.country },
        { id: 'yp_3', name: 'Mazen Ashraf', nameAr: 'مازن أشرف', age: 17, position: 'CB', currentRating: 60, potential: 84, nationality: selectedClub.country },
      ],
      standings: { [selectedClub.leagueId]: leagueState.standings },
      fixtures: leagueState.fixtures,
      trophies: [],
      nationalTeamOffers: [],
      jobOffers: [],
      playerDisputes: [
        {
          playerId: squad[2]?.id || 'p1',
          issue: 'Wants clearer tactical role in starting XI',
          issueAr: 'يطلب دورًا تكتيكيًا أوضح في التشكيلة الأساسية',
          resolved: false,
        },
      ],
      isSacked: false,
    });
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-white">{loc.managerCareer}</h1>
        </div>

        <div className="bg-slate-900 border border-white/15 rounded-2xl p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'اسم المدير الفني' : 'Manager Name'}</label>
              <input value={managerName} onChange={(e) => setManagerName(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">{isAr ? 'الجنسية' : 'Nationality'}</label>
              <select value={nationality} onChange={(e) => setNationality(e.target.value as CountryCode)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white">
                {(['EGY', 'KSA', 'MAR', 'ENG', 'ESP', 'ITA', 'GER'] as CountryCode[]).map((c) => (
                  <option key={c} value={c}>{loc.countries[c]}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'لون البدلة الرسمية على خط الملعب' : 'Touchline Suit'}</label>
            <div className="flex gap-3">
              {['#0f172a', '#1e3a8a', '#374151', '#451a03'].map((col) => (
                <button
                  key={col}
                  onClick={() => setSuitColor(col)}
                  className={`w-9 h-9 rounded-lg border-2 ${suitColor === col ? 'border-emerald-400 scale-110' : 'border-white/20'}`}
                  style={{ backgroundColor: col }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1.5">{isAr ? 'اختر النادي الذي تتولى تدريبه' : 'Select Club to Manage'}</label>
            <select value={clubId} onChange={(e) => setClubId(e.target.value)} className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white">
              {allClubs.map((c) => {
                const lg = getLeagueById(c.leagueId);
                return (
                  <option key={c.id} value={c.id}>
                    {isAr ? `${c.nameAr} — ${lg.nameAr} (OVR ${c.overallRating})` : `${c.name} — ${lg.name} (OVR ${c.overallRating})`}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="bg-slate-950/70 border border-white/10 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ClubBadge club={selectedClub} size={46} />
              <div>
                <div className="font-bold text-white">{isAr ? selectedClub.nameAr : selectedClub.name}</div>
                <div className="text-xs text-slate-400">{isAr ? 'الميزانية:' : 'Budget:'} €{(selectedClub.budget / 1000).toFixed(1)}M · {selectedClub.formation}</div>
              </div>
            </div>
            <div className="font-mono-nums text-xl font-extrabold text-amber-400">OVR {selectedClub.overallRating}</div>
          </div>

          <button onClick={handleStart} className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white shadow-lg">
            {isAr ? 'توقيع عقد التدريب والبدء' : 'Sign Manager Contract'}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ManagerCareerHubProps {
  career: ManagerCareerState;
  settings: GameSettings;
  onUpdateCareer: (next: ManagerCareerState) => void;
  onPlayMatch: (config: MatchConfig) => void;
  onOpenTransfers: () => void;
  onBack: () => void;
}

export function ManagerCareerHub({ career, settings, onUpdateCareer, onPlayMatch, onOpenTransfers, onBack }: ManagerCareerHubProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const club = getClubById(career.clubId);
  const league = getLeagueById(career.leagueId);
  const squad = getClubSquad(club.id);

  const [tab, setTab] = useState<'office' | 'tactics' | 'academy' | 'board' | 'standings'>('office');
  const [notice, setNotice] = useState('');

  const nextFixture = career.fixtures.find(
    (f) => !f.played && (f.homeClubId === career.clubId || f.awayClubId === career.clubId)
  );
  const opponent = nextFixture
    ? getClubById(nextFixture.homeClubId === career.clubId ? nextFixture.awayClubId : nextFixture.homeClubId)
    : getClubById('egy_zamalek');

  const launchMatch = () => {
    const isHome = nextFixture ? nextFixture.homeClubId === career.clubId : true;
    onPlayMatch({
      id: `mc_${Date.now()}`,
      mode: 'manager_career',
      homeClubId: isHome ? career.clubId : opponent.id,
      awayClubId: isHome ? opponent.id : career.clubId,
      homeKitType: 'home',
      awayKitType: 'away',
      stadiumId: isHome ? club.stadiumId : opponent.stadiumId,
      weather: career.weekNumber % 4 === 0 ? 'rain' : 'clear',
      timeOfDay: 'night',
      season: career.weekNumber < 12 ? 'autumn' : 'spring',
      durationMinutes: settings.matchDurationMinutes,
      difficulty: settings.difficulty,
      extraTimeEnabled: false,
      penaltiesEnabled: false,
      varEnabled: true,
      competitionName: league.name,
      competitionNameAr: league.nameAr,
      controlledSide: isHome ? 'home' : 'away',
      homeFormation: career.formation,
      awayFormation: opponent.formation,
      homePlayStyle: career.playStyle,
      awayPlayStyle: opponent.playStyle,
    });
  };

  const scoutYouth = () => {
    const positions: PositionCode[] = ['ST', 'CAM', 'RW', 'CM', 'CB', 'GK'];
    const names = [
      ['Adham Tarek', 'أدهم طارق'],
      ['Belal Sherif', 'بلال شريف'],
      ['Seif Hesham', 'سيف هشام'],
      ['Omar Gamal', 'عمر جمال'],
    ];
    const pick = names[Math.floor(Math.random() * names.length)];
    const prospect: YouthProspect = {
      id: `yp_${Date.now()}`,
      name: pick[0],
      nameAr: pick[1],
      age: 15 + Math.floor(Math.random() * 3),
      position: positions[Math.floor(Math.random() * positions.length)],
      currentRating: 57 + Math.floor(Math.random() * 8),
      potential: 82 + Math.floor(Math.random() * 14),
      nationality: club.country,
    };
    onUpdateCareer({
      ...career,
      youthAcademy: [prospect, ...career.youthAcademy].slice(0, 8),
    });
    setNotice(isAr ? `تم اكتشاف موهبة جديدة: ${prospect.nameAr}!` : `New youth talent scouted: ${prospect.name}!`);
  };

  const promoteProspect = (yp: YouthProspect) => {
    onUpdateCareer({
      ...career,
      youthAcademy: career.youthAcademy.filter((x) => x.id !== yp.id),
      fanTrust: Math.min(100, career.fanTrust + 3),
    });
    setNotice(isAr ? `تم تصعيد ${yp.nameAr} إلى الفريق الأول!` : `Promoted ${yp.name} to First Team!`);
  };

  const handleSave = () => {
    upsertSaveSlot({
      slotId: `manager_${career.clubId}`,
      label: `${career.managerNameAr} · ${club.nameAr}`,
      type: 'manager_career',
      updatedAt: new Date().toISOString(),
      summary: `S${career.seasonNumber} W${career.weekNumber} · Board ${career.boardConfidence}%`,
      data: career,
    });
    setNotice(isAr ? 'تم حفظ مسيرة المدرب!' : 'Manager career saved!');
  };

  if (career.isSacked) {
    return (
      <div className="fixed inset-0 z-30 bg-slate-950/95 flex items-center justify-center p-6">
        <div className="max-w-md bg-slate-900 border border-rose-500/40 rounded-2xl p-6 text-center space-y-4">
          <h2 className="text-2xl font-bold text-rose-400">{isAr ? 'قرار إقالة من مجلس الإدارة' : 'Sacked by the Board'}</h2>
          <p className="text-sm text-slate-300">
            {isAr ? 'تراجعت ثقة مجلس الإدارة والجماهير بسبب النتائج الأخيرة.' : 'Poor results led to a loss of confidence from the board.'}
          </p>
          <button onClick={onBack} className="px-6 py-2.5 rounded-xl bg-emerald-600 text-sm font-bold text-white">
            {loc.backToMenu}
          </button>
        </div>
      </div>
    );
  }

  const standings = career.standings[career.leagueId] || [];

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button onClick={onBack} className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'office', label: isAr ? 'المكتب الفني' : 'Manager Office' },
              { id: 'tactics', label: isAr ? 'الخطة والتشكيل' : 'Tactics & XI' },
              { id: 'academy', label: isAr ? 'التدريب والأكاديمية' : 'Training & Youth' },
              { id: 'board', label: isAr ? 'الإدارة والعروض' : 'Board & Offers' },
              { id: 'standings', label: isAr ? 'الترتيب' : 'Standings' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id as typeof tab)}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold ${
                  tab === item.id ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-slate-300 border border-white/10'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950 flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" />
              {loc.saveGame}
            </button>
          </div>
        </div>

        {notice && <div className="mb-4 px-4 py-2 rounded-lg bg-emerald-600/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold">{notice}</div>}

        {/* Header Summary */}
        <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <ClubBadge club={club} size={56} />
            <div>
              <div className="text-lg font-bold text-white">{isAr ? club.nameAr : club.name} · {career.managerNameAr}</div>
              <div className="text-xs text-slate-400">{isAr ? league.nameAr : league.name} · {isAr ? `الهدف: ${career.boardObjectiveAr}` : career.boardObjective}</div>
            </div>
          </div>

          <div className="flex items-center gap-5 font-mono-nums text-center">
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'الإدارة' : 'BOARD'}</div>
              <div className="text-lg font-bold text-emerald-400">{career.boardConfidence}%</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'الجماهير' : 'FANS'}</div>
              <div className="text-lg font-bold text-sky-400">{career.fanTrust}%</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">{isAr ? 'الميزانية' : 'BUDGET'}</div>
              <div className="text-lg font-bold text-amber-400">€{(club.budget / 1000).toFixed(1)}M</div>
            </div>
          </div>
        </div>

        {tab === 'office' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-slate-900 border border-white/15 rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <div className="text-xs font-bold text-emerald-400 mb-3">{isAr ? 'المباراة الرسمية القادمة' : 'NEXT FIXTURE'}</div>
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
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={launchMatch} className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  {isAr ? 'إدارة المباراة واللعب (3D)' : 'Play Match (3D)'}
                </button>
                <button onClick={onOpenTransfers} className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/10 text-sm font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-amber-400" />
                  {isAr ? 'سوق الانتقالات والمفاوضات' : 'Transfer Market'}
                </button>
              </div>
            </div>

            {/* Player Disputes & Morale */}
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                <Users className="w-4 h-4" />
                {isAr ? 'غرفة الملابس وخلافات اللاعبين' : 'Dressing Room & Disputes'}
              </h3>
              {career.playerDisputes.map((d, idx) => (
                <div key={idx} className="bg-slate-950/70 border border-white/10 rounded-xl p-3 text-xs space-y-2">
                  <div className="text-slate-200">{isAr ? d.issueAr : d.issue}</div>
                  {!d.resolved ? (
                    <button
                      onClick={() => {
                        const updated = career.playerDisputes.map((x, i) => (i === idx ? { ...x, resolved: true } : x));
                        onUpdateCareer({ ...career, playerDisputes: updated, fanTrust: Math.min(100, career.fanTrust + 2) });
                      }}
                      className="px-3 py-1 rounded bg-emerald-600 text-white font-bold"
                    >
                      {isAr ? 'عقد جلسة وحل الخلاف' : 'Resolve Issue'}
                    </button>
                  ) : (
                    <span className="text-emerald-400 font-bold">{isAr ? 'تمت تسوية الخلاف ✓' : 'Resolved ✓'}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'tactics' && (
          <div className="bg-slate-900 border border-white/15 rounded-2xl p-6 space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  {loc.formation}
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(FORMATIONS) as FormationId[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => onUpdateCareer({ ...career, formation: f })}
                      className={`py-2 rounded-lg text-xs font-mono-nums font-bold border ${
                        career.formation === f ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-bold text-amber-400 mb-3 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  {loc.tactics}
                </h3>
                <select
                  value={career.playStyle}
                  onChange={(e) => onUpdateCareer({ ...career, playStyle: e.target.value as PlayStyle })}
                  className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2.5 text-sm text-white"
                >
                  <option value="balanced">{isAr ? 'متوازن' : 'Balanced'}</option>
                  <option value="high_press">{isAr ? 'ضغط عالٍ وهجوم مستمر' : 'High Press'}</option>
                  <option value="possession">{isAr ? 'تيكي تاكا واستحواذ' : 'Possession'}</option>
                  <option value="counter_attack">{isAr ? 'تحولات وهجمات مرتدة' : 'Counter Attack'}</option>
                  <option value="park_the_bus">{isAr ? 'تنظيم دفاعي صارم' : 'Defensive Block'}</option>
                </select>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-white mb-3">{isAr ? 'قائمة الفريق الأساسية والاحتياط' : 'Squad Selection'}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {squad.map((p, idx) => (
                  <div key={p.id} className="bg-slate-950/70 border border-white/10 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono-nums text-amber-400 font-bold me-2">#{p.jerseyNumber}</span>
                      <span className="font-bold text-white">{isAr ? p.nameAr : p.name}</span>
                      <span className="text-slate-400 ms-2">{p.position}</span>
                    </div>
                    <span className={`font-mono-nums font-bold ${idx < 11 ? 'text-emerald-400' : 'text-slate-400'}`}>
                      {idx < 11 ? 'XI' : 'SUB'} · {p.overall}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'academy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-emerald-400" />
                {isAr ? 'جدول التدريب الأسبوعي' : 'Weekly Training Focus'}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['shooting', isAr ? 'التسديد وإنهاء الهجمات' : 'Shooting'],
                    ['passing', isAr ? 'التمرير والرؤية' : 'Passing'],
                    ['dribbling', isAr ? 'المراوغة والسرعة' : 'Dribbling'],
                    ['defending', isAr ? 'التنظيم الدفاعي' : 'Defending'],
                    ['goalkeeping', isAr ? 'حراسة المرمى' : 'Goalkeeping'],
                    ['set_pieces', isAr ? 'الكرات الثابتة' : 'Set Pieces'],
                  ] as Array<[TrainingDrillType, string]>
                ).map(([id, label]) => (
                  <button
                    key={id}
                    onClick={() => {
                      onUpdateCareer({ ...career, trainingFocus: id });
                      setNotice(isAr ? `تم ضبط التركيز التدريبي على: ${label}` : `Training focus set to ${label}`);
                    }}
                    className={`py-2.5 px-3 rounded-lg text-xs font-bold border ${
                      career.trainingFocus === id ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-950 border-white/10 text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  {isAr ? 'أكاديمية الناشئين' : 'Youth Academy'}
                </h3>
                <button onClick={scoutYouth} className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-xs font-bold text-slate-950">
                  {isAr ? 'استكشاف موهبة جديدة' : 'Scout Talent'}
                </button>
              </div>
              <div className="space-y-2">
                {career.youthAcademy.map((yp) => (
                  <div key={yp.id} className="bg-slate-950/70 border border-white/10 rounded-xl p-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-bold text-white">{isAr ? yp.nameAr : yp.name}</div>
                      <div className="text-slate-400">{yp.position} · {yp.age}y · OVR {yp.currentRating} (POT {yp.potential})</div>
                    </div>
                    <button onClick={() => promoteProspect(yp)} className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold">
                      {isAr ? 'تصعيد للفريق الأول' : 'Promote'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'board' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-emerald-400" />
                {isAr ? 'عقد المدرب والشعبية' : 'Manager Status & National Teams'}
              </h3>
              <div className="text-xs text-slate-300 space-y-2">
                <div className="flex justify-between"><span>{isAr ? 'شعبية المدرب:' : 'Manager Popularity:'}</span><span className="font-mono-nums text-amber-400 font-bold">{career.popularity}%</span></div>
                <div className="flex justify-between"><span>{isAr ? 'الراتب الأسبوعي:' : 'Weekly Salary:'}</span><span className="font-mono-nums text-emerald-400 font-bold">€{career.salary}/w</span></div>
                <div className="flex justify-between"><span>{isAr ? 'هدف مجلس الإدارة:' : 'Board Objective:'}</span><span className="text-white font-semibold">{isAr ? career.boardObjectiveAr : career.boardObjective}</span></div>
              </div>
              {career.popularity >= 65 && (
                <div className="pt-3 border-t border-white/10">
                  <div className="text-xs font-bold text-emerald-400 mb-2">{isAr ? 'عرض تدريب منتخب وطني متاح!' : 'National Team Offer Available!'}</div>
                  <button
                    onClick={() => onUpdateCareer({ ...career, nationalTeamId: club.country })}
                    className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold"
                  >
                    {isAr ? 'قبول قيادة المنتخب الوطني بجانب النادي' : 'Accept National Team Role'}
                  </button>
                </div>
              )}
            </div>

            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5">
              <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-400" />
                {isAr ? 'سجل بطولات المدرب' : 'Manager Trophy Cabinet'}
              </h3>
              {career.trophies.length === 0 ? (
                <p className="text-xs text-slate-400">{isAr ? 'أكمل الموسم في الصدارة لتحقيق أول لقب رسمي في سجلك.' : 'Finish top of the league or cup to add silverware here.'}</p>
              ) : (
                <div className="space-y-2">
                  {career.trophies.map((tr, i) => (
                    <div key={i} className="text-xs font-bold text-amber-300 bg-slate-950/70 rounded-lg p-2.5">
                      🏆 {isAr ? tr.nameAr : tr.name} ({tr.clubName} · S{tr.season})
                    </div>
                  ))}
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
