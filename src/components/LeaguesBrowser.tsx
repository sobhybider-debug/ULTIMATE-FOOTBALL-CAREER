import { useState } from 'react';
import { ArrowLeft, Building2, Plus, Trophy, Users } from 'lucide-react';
import {
  buildAttributes,
  CONTINENTAL_CUPS,
  getClubsByLeague,
  getClubSquad,
  LEAGUES,
  saveCustomClub,
  saveCustomPlayer,
  STADIUMS,
} from '../data/database';
import { t } from '../data/i18n';
import { Club, CountryCode, GameSettings, PositionCode } from '../types/football';
import ClubBadge from './ClubBadge';

interface LeaguesBrowserProps {
  settings: GameSettings;
  onBack: () => void;
}

const COUNTRIES: CountryCode[] = ['EGY', 'KSA', 'ENG', 'ESP', 'ITA', 'GER', 'MAR'];

export default function LeaguesBrowser({ settings, onBack }: LeaguesBrowserProps) {
  const isAr = settings.language === 'ar';
  const loc = t(settings.language);
  const [country, setCountry] = useState<CountryCode>('EGY');
  const countryLeagues = LEAGUES.filter((l) => l.country === country);
  const [selectedLeagueId, setSelectedLeagueId] = useState(countryLeagues[0]?.id || 'egy_1');
  const clubs = getClubsByLeague(selectedLeagueId);
  const [selectedClubId, setSelectedClubId] = useState(clubs[0]?.id || 'egy_ahly');
  const [tab, setTab] = useState<'leagues' | 'stadiums' | 'cups' | 'editor'>('leagues');

  // Custom Club/Player Database Editor state
  const [newClubName, setNewClubName] = useState('');
  const [newClubNameAr, setNewClubNameAr] = useState('');
  const [newClubColor, setNewClubColor] = useState('#10b981');
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerPos, setNewPlayerPos] = useState<PositionCode>('ST');
  const [newPlayerOvr, setNewPlayerOvr] = useState(74);
  const [editorMsg, setEditorMsg] = useState('');

  const activeClub = clubs.find((c) => c.id === selectedClubId) || clubs[0];
  const squad = activeClub ? getClubSquad(activeClub.id) : [];

  const handleCountryChange = (c: CountryCode) => {
    setCountry(c);
    const firstLeague = LEAGUES.find((l) => l.country === c);
    if (firstLeague) {
      setSelectedLeagueId(firstLeague.id);
      const firstClub = getClubsByLeague(firstLeague.id)[0];
      if (firstClub) setSelectedClubId(firstClub.id);
    }
  };

  const handleCreateClub = () => {
    if (!newClubName.trim()) return;
    const id = `custom_${Date.now()}`;
    const club: Club = {
      id,
      name: newClubName.trim(),
      nameAr: newClubNameAr.trim() || newClubName.trim(),
      shortName: newClubName.trim().slice(0, 3).toUpperCase(),
      country,
      leagueId: selectedLeagueId,
      tier: LEAGUES.find((l) => l.id === selectedLeagueId)?.tier || 1,
      reputation: 70,
      budget: 15000,
      stadiumId: STADIUMS[0].id,
      homeKit: { primary: newClubColor, secondary: '#ffffff', shorts: '#0f172a', socks: newClubColor, pattern: 'solid' },
      awayKit: { primary: '#ffffff', secondary: newClubColor, shorts: newClubColor, socks: '#ffffff', pattern: 'solid' },
      formation: '4-3-3',
      playStyle: 'balanced',
      chantName: newClubNameAr || newClubName,
      rivals: [],
      overallRating: 75,
      attackRating: 76,
      midfieldRating: 75,
      defenseRating: 74,
    };
    saveCustomClub(club);
    setSelectedClubId(id);
    setNewClubName('');
    setNewClubNameAr('');
    setEditorMsg(isAr ? 'تمت إضافة النادي إلى قاعدة البيانات بنجاح!' : 'Custom club added to database!');
  };

  const handleAddPlayer = () => {
    if (!newPlayerName.trim() || !activeClub) return;
    const pid = `cp_${Date.now()}`;
    saveCustomPlayer({
      id: pid,
      name: newPlayerName.trim(),
      nameAr: newPlayerName.trim(),
      nationality: country,
      age: 21,
      position: newPlayerPos,
      preferredFoot: 'right',
      jerseyNumber: 99,
      overall: newPlayerOvr,
      potential: Math.min(95, newPlayerOvr + 6),
      marketValue: newPlayerOvr * 80,
      salary: newPlayerOvr * 40,
      contractYears: 3,
      clubId: activeClub.id,
      attributes: buildAttributes(newPlayerOvr, newPlayerPos, Math.random),
      appearance: {
        skinTone: '#c68642',
        hairStyle: 'fade',
        hairColor: '#111827',
        bootColor: '#f59e0b',
        heightCm: 180,
        weightKg: 75,
        faceShape: 'athletic',
      },
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      yellowCards: 0,
      redCards: 0,
      injuredWeeks: 0,
      morale: 85,
    });
    setNewPlayerName('');
    setEditorMsg(isAr ? `تمت إضافة اللاعب إلى ${activeClub.nameAr}!` : `Player added to ${activeClub.name}!`);
  };

  return (
    <div className="fixed inset-0 z-30 bg-slate-950/94 overflow-y-auto p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <button
            onClick={onBack}
            className="px-4 py-2 rounded-lg bg-slate-900 border border-white/15 text-sm font-semibold text-white hover:bg-slate-800 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            {loc.backToMenu}
          </button>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'leagues', label: isAr ? 'الدوريات والأندية' : 'Leagues & Clubs' },
              { id: 'stadiums', label: isAr ? 'الملاعب الحقيقية' : 'Real Stadiums' },
              { id: 'cups', label: isAr ? 'البطولات والكؤوس' : 'Cups & Continental' },
              { id: 'editor', label: isAr ? 'تحديث قاعدة البيانات' : 'Database Editor' },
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
          </div>
        </div>

        {tab === 'leagues' && (
          <div className="space-y-5">
            {/* Country Filter */}
            <div className="flex flex-wrap gap-2">
              {COUNTRIES.map((c) => (
                <button
                  key={c}
                  onClick={() => handleCountryChange(c)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold border ${
                    country === c ? 'bg-emerald-600 border-emerald-400 text-white' : 'bg-slate-900 border-white/10 text-slate-300'
                  }`}
                >
                  {loc.countries[c]}
                </button>
              ))}
            </div>

            {/* Tier Selector */}
            <div className="flex flex-wrap gap-2">
              {countryLeagues.map((l) => (
                <button
                  key={l.id}
                  onClick={() => {
                    setSelectedLeagueId(l.id);
                    const first = getClubsByLeague(l.id)[0];
                    if (first) setSelectedClubId(first.id);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-bold border ${
                    selectedLeagueId === l.id ? 'bg-amber-500 border-amber-400 text-slate-950' : 'bg-slate-900 border-white/10 text-slate-300'
                  }`}
                >
                  {isAr ? l.nameAr : l.name}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Clubs List */}
              <div className="bg-slate-900 border border-white/15 rounded-2xl p-4 space-y-2 max-h-[520px] overflow-y-auto">
                <div className="text-xs font-bold text-slate-400 mb-2">
                  {isAr ? `الأندية (${clubs.length})` : `Clubs (${clubs.length})`}
                </div>
                {clubs.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setSelectedClubId(c.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-start transition-colors ${
                      activeClub?.id === c.id
                        ? 'bg-emerald-950/60 border-emerald-500 text-white'
                        : 'bg-slate-950/60 border-white/5 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <ClubBadge club={c} size={34} />
                      <div>
                        <div className="text-sm font-bold">{isAr ? c.nameAr : c.name}</div>
                        <div className="text-[11px] text-slate-400">{c.formation} · €{(c.budget / 1000).toFixed(1)}M</div>
                      </div>
                    </div>
                    <span className="font-mono-nums text-sm font-extrabold text-amber-400">{c.overallRating}</span>
                  </button>
                ))}
              </div>

              {/* Squad Viewer */}
              <div className="lg:col-span-2 bg-slate-900 border border-white/15 rounded-2xl p-5">
                {activeClub && (
                  <>
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4">
                      <div className="flex items-center gap-3">
                        <ClubBadge club={activeClub} size={52} />
                        <div>
                          <h2 className="text-xl font-bold text-white">{isAr ? activeClub.nameAr : activeClub.name}</h2>
                          <p className="text-xs text-slate-400">
                            {isAr ? 'التشكيلة الأساسية:' : 'Formation:'} {activeClub.formation} · {isAr ? 'الميزانية:' : 'Budget:'} €{(activeClub.budget / 1000).toFixed(1)}M
                          </p>
                        </div>
                      </div>
                      <div className="text-end font-mono-nums">
                        <div className="text-xs text-slate-400">OVR</div>
                        <div className="text-2xl font-extrabold text-emerald-400">{activeClub.overallRating}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[400px] overflow-y-auto pe-1">
                      {squad.map((p) => (
                        <div key={p.id} className="flex items-center justify-between bg-slate-950/70 border border-white/10 rounded-lg px-3 py-2 text-xs">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono-nums font-bold text-amber-400 w-6">#{p.jerseyNumber}</span>
                            <div>
                              <div className="font-bold text-white">{isAr ? p.nameAr : p.name}</div>
                              <div className="text-slate-400">{p.position} · {p.age}y · €{p.marketValue}k</div>
                            </div>
                          </div>
                          <span className="font-mono-nums font-bold text-emerald-400 text-sm">{p.overall}</span>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'stadiums' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STADIUMS.map((s) => (
              <div key={s.id} className="bg-slate-900 border border-white/15 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <Building2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-mono-nums text-amber-400">{s.capacity.toLocaleString()} {isAr ? 'متفرج' : 'Seats'}</span>
                </div>
                <div className="text-base font-bold text-white">{isAr ? s.nameAr : s.name}</div>
                <div className="text-xs text-slate-400 mt-1">{isAr ? s.cityAr : s.city} · {loc.countries[s.country]}</div>
                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-300">
                  <span className="w-4 h-4 rounded border border-white/20" style={{ backgroundColor: s.seatPrimary }} />
                  <span>{s.hasTrack ? (isAr ? 'مضمار أولمبي' : 'Olympic Track') : (isAr ? 'مدرجات قريبة من الملعب' : 'Pitch-Side Stands')}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'cups' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONTINENTAL_CUPS.map((cup) => (
              <div key={cup.id} className="bg-slate-900 border border-white/15 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="text-sm font-bold text-white">{isAr ? cup.nameAr : cup.name}</div>
                  <div className="text-xs text-slate-400">{loc.countries[cup.country]}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'editor' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-400" />
                {isAr ? 'إضافة نادٍ جديد إلى الدوري المحدد' : 'Add Custom Club'}
              </h3>
              <input
                value={newClubName}
                onChange={(e) => setNewClubName(e.target.value)}
                placeholder={isAr ? 'اسم النادي بالإنجليزية' : 'Club Name (English)'}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              />
              <input
                value={newClubNameAr}
                onChange={(e) => setNewClubNameAr(e.target.value)}
                placeholder={isAr ? 'اسم النادي بالعربية' : 'Club Name (Arabic)'}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              />
              <div className="flex items-center gap-3">
                <label className="text-xs text-slate-300">{isAr ? 'لون الطقم:' : 'Kit Color:'}</label>
                <input type="color" value={newClubColor} onChange={(e) => setNewClubColor(e.target.value)} className="w-10 h-8 bg-transparent" />
              </div>
              <button onClick={handleCreateClub} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white">
                {isAr ? 'حفظ النادي الجديد' : 'Save Club'}
              </button>
            </div>

            <div className="bg-slate-900 border border-white/15 rounded-2xl p-5 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-amber-400" />
                {isAr ? `إضافة لاعب إلى ${activeClub?.nameAr}` : `Add Player to ${activeClub?.name}`}
              </h3>
              <input
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                placeholder={isAr ? 'اسم اللاعب' : 'Player Name'}
                className="w-full bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={newPlayerPos}
                  onChange={(e) => setNewPlayerPos(e.target.value as PositionCode)}
                  className="bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                >
                  {(Object.keys(loc.positions) as PositionCode[]).map((p) => (
                    <option key={p} value={p}>{loc.positions[p]}</option>
                  ))}
                </select>
                <input
                  type="number"
                  min={45}
                  max={96}
                  value={newPlayerOvr}
                  onChange={(e) => setNewPlayerOvr(Number(e.target.value))}
                  className="bg-slate-950 border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <button onClick={handleAddPlayer} className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-sm font-bold text-slate-950">
                {isAr ? 'إضافة اللاعب للفريق' : 'Add Player'}
              </button>
              {editorMsg && <p className="text-xs text-emerald-400 font-semibold">{editorMsg}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
