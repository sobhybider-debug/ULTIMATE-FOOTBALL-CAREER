import { useState } from 'react';
import { Award, CheckCircle2, MessageSquare, Mic, TrendingUp } from 'lucide-react';
import { getClubById, getStadiumById } from '../data/database';
import { Language, MatchConfig, MatchResult } from '../types/football';
import ClubBadge from './ClubBadge';

interface PostMatchModalProps {
  config: MatchConfig;
  result: MatchResult;
  language: Language;
  onComplete: (pressImpact: { fanDelta: number; boardDelta: number; moraleDelta: number; fameDelta: number }) => void;
}

export default function PostMatchModal({ config, result, language, onComplete }: PostMatchModalProps) {
  const isAr = language === 'ar';
  const home = getClubById(config.homeClubId);
  const away = getClubById(config.awayClubId);
  const stadium = getStadiumById(config.stadiumId);

  const userWon =
    (config.controlledSide === 'home' && result.homeScore > result.awayScore) ||
    (config.controlledSide === 'away' && result.awayScore > result.homeScore) ||
    (result.wentToPenalties &&
      ((config.controlledSide === 'home' && (result.penaltyHomeScore || 0) > (result.penaltyAwayScore || 0)) ||
        (config.controlledSide === 'away' && (result.penaltyAwayScore || 0) > (result.penaltyHomeScore || 0))));

  const isDraw = result.homeScore === result.awayScore && !result.wentToPenalties;
  const [tab, setTab] = useState<'stats' | 'press'>('stats');
  const [pressAnswered, setPressAnswered] = useState(false);
  const [selectedTone, setSelectedTone] = useState<{
    fanDelta: number;
    boardDelta: number;
    moraleDelta: number;
    fameDelta: number;
    quote: string;
  } | null>(null);

  const statRows = [
    { label: isAr ? 'الاستحواذ' : 'Possession', h: `${result.homeStats.possession}%`, a: `${result.awayStats.possession}%` },
    { label: isAr ? 'التسديدات' : 'Total Shots', h: result.homeStats.shots, a: result.awayStats.shots },
    { label: isAr ? 'على المرمى' : 'On Target', h: result.homeStats.shotsOnTarget, a: result.awayStats.shotsOnTarget },
    { label: isAr ? 'الركنيات' : 'Corners', h: result.homeStats.corners, a: result.awayStats.corners },
    {
      label: isAr ? 'دقة التمرير' : 'Pass Accuracy',
      h: `${Math.min(96, Math.round((result.homeStats.passesCompleted / Math.max(1, result.homeStats.passesAttempted)) * 100))}%`,
      a: `${Math.min(96, Math.round((result.awayStats.passesCompleted / Math.max(1, result.awayStats.passesAttempted)) * 100))}%`,
    },
    { label: isAr ? 'الالتحامات الناجحة' : 'Tackles', h: result.homeStats.tackles, a: result.awayStats.tackles },
    { label: isAr ? 'تصديات الحراس' : 'GK Saves', h: result.homeStats.saves, a: result.awayStats.saves },
    { label: isAr ? 'الأخطاء' : 'Fouls', h: result.homeStats.fouls, a: result.awayStats.fouls },
    { label: isAr ? 'المسافة المقطوعة (كم)' : 'Distance (km)', h: result.homeStats.distanceKm, a: result.awayStats.distanceKm },
  ];

  const pressQuestion = userWon
    ? isAr
      ? 'فوز مستحق وأداء قوي أمام الجماهير! ما سر التفوق التكتيكي اليوم وما رسالتك في سوق الانتقالات القادم؟'
      : 'An impressive victory! What drove the tactical dominance today and what is your message ahead of the next transfer window?'
    : isDraw
    ? isAr
      ? 'نقطة خارج أو داخل الديار بعد مباراة متكافئة.. هل أنت راضٍ عن الأداء أم كانت هناك فرص مهدرة؟'
      : 'A hard-fought draw—are you satisfied with the point or frustrated by missed chances?'
    : isAr
      ? 'هزيمة صعبة وسط غضب بعض الجماهير في المدرجات.. كيف ستتعامل مع الفريق وتعيد الثقة قبل المواجهة القادمة؟'
      : 'A tough defeat with vocal frustration from the stands. How will you respond in the dressing room before the next match?';

  const pressOptions = [
    {
      label: isAr ? 'إشادة باللاعبين والجماهير (دبلوماسي وتحفيزي)' : 'Praise squad spirit & loyal supporters',
      fanDelta: 6,
      boardDelta: 4,
      moraleDelta: 8,
      fameDelta: 3,
      quote: isAr
        ? 'اللاعبون قدموا كل ما لديهم وجماهيرنا هي الوقود الحقيقي لنا في كل ملعب.'
        : 'The players gave everything and our supporters remain our greatest strength.',
    },
    {
      label: isAr ? 'تصريح حازم للمطالبة بصفقات جديدة وتحسين الأداء' : 'Demand sharper standards & transfer reinforcements',
      fanDelta: 2,
      boardDelta: -2,
      moraleDelta: -2,
      fameDelta: 5,
      quote: isAr
        ? 'نحترم المنافسين لكن هذا النادي يحتاج إلى تدعيمات قوية والعمل بتركيز أكبر.'
        : 'We must raise our standards immediately and reinforce key positions in the market.',
    },
    {
      label: isAr ? 'تحمل المسؤولية وتهدئة الأجواء والوعد بالتعويض' : 'Take full responsibility & vow a strong response',
      fanDelta: 4,
      boardDelta: 5,
      moraleDelta: 5,
      fameDelta: 2,
      quote: isAr
        ? 'المسؤولية تقع على عاتقي أولًا، وسنعود أقوى في المباراة القادمة لإسعاد الجماهير.'
        : 'I take responsibility for every tactical decision and we will bounce back stronger.',
    },
  ];

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/92 overflow-y-auto p-4 md:p-8 flex items-start md:items-center justify-center">
      <div className="w-full max-w-4xl bg-slate-900 border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
        {/* Final Score Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-b border-white/10 p-6">
          <div className="text-center text-xs font-semibold text-emerald-400 mb-2">
            {isAr ? config.competitionNameAr : config.competitionName} · {isAr ? stadium.nameAr : stadium.name}
          </div>
          <div className="flex items-center justify-center gap-6 md:gap-10">
            <div className="flex items-center gap-3">
              <ClubBadge club={home} size={48} />
              <div className="text-start">
                <div className="font-bold text-base md:text-lg text-white">{isAr ? home.nameAr : home.name}</div>
                <div className="text-xs text-slate-400">{home.shortName}</div>
              </div>
            </div>

            <div className="text-center">
              <div className="font-mono-nums text-4xl md:text-5xl font-extrabold text-amber-400">
                {result.homeScore} - {result.awayScore}
              </div>
              {result.wentToPenalties && (
                <div className="text-xs font-mono-nums text-emerald-400 mt-1">
                  PEN ({result.penaltyHomeScore} - {result.penaltyAwayScore})
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="text-end">
                <div className="font-bold text-base md:text-lg text-white">{isAr ? away.nameAr : away.name}</div>
                <div className="text-xs text-slate-400">{away.shortName}</div>
              </div>
              <ClubBadge club={away} size={48} />
            </div>
          </div>

          {/* Post-match Fan & Pitch Reaction Strip */}
          <div className="mt-4 text-center text-xs text-slate-300 bg-slate-950/70 rounded-lg py-2 px-4 max-w-xl mx-auto border border-white/10">
            {userWon
              ? isAr
                ? 'اللاعبون يتوجهون لتحية الجماهير وسط احتفالات صاخبة في المدرجات!'
                : 'Players salute the ecstatic home support across the stands!'
              : isDraw
              ? isAr
                ? 'تصفيق متوازن من المدرجات بعد مواجهة تكتيكية متكافئة.'
                : 'Respectful applause from both sets of supporters after a tight contest.'
              : isAr
              ? 'حزن واضح على اللاعبين واعتذار للجماهير وسط صافرات استهجان من بعض المدرجات.'
              : 'Visibly disappointed players apologize to the travelling fans amid boos from the stands.'}
          </div>

          {/* Sub-navigation Tabs */}
          <div className="flex items-center justify-center gap-2 mt-5">
            <button
              onClick={() => setTab('stats')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                tab === 'stats' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {isAr ? 'الإحصائيات والخريطة الحرارية' : 'Match Stats & Heatmap'}
            </button>
            <button
              onClick={() => setTab('press')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors ${
                tab === 'press' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <Mic className="w-4 h-4" />
              {isAr ? 'المؤتمر الصحفي' : 'Press Conference'}
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6">
          {tab === 'stats' ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Stats Table */}
              <div className="lg:col-span-2 space-y-2">
                {statRows.map((row) => (
                  <div key={row.label} className="flex items-center justify-between bg-slate-950/60 border border-white/5 rounded-lg px-4 py-2 text-sm">
                    <span className="font-mono-nums font-bold text-white w-16 text-start">{row.h}</span>
                    <span className="text-xs text-slate-400 font-semibold">{row.label}</span>
                    <span className="font-mono-nums font-bold text-white w-16 text-end">{row.a}</span>
                  </div>
                ))}
              </div>

              {/* MOTM + Events + Pitch Heatmap */}
              <div className="space-y-4">
                <div className="bg-slate-950/80 border border-amber-500/30 rounded-xl p-4">
                  <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    {isAr ? 'رجل المباراة' : 'MAN OF THE MATCH'}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between">
                    <span className="font-bold text-white">{isAr ? result.manOfTheMatch.nameAr : result.manOfTheMatch.name}</span>
                    <span className="font-mono-nums text-lg font-extrabold text-emerald-400">{result.manOfTheMatch.rating}</span>
                  </div>
                  {result.userPlayerRating !== undefined && (
                    <div className="mt-2 pt-2 border-t border-white/10 text-xs text-slate-300 flex justify-between">
                      <span>{isAr ? 'تقييم لاعبك:' : 'Your Rating:'}</span>
                      <span className="font-mono-nums font-bold text-amber-400">{result.userPlayerRating} / 10</span>
                    </div>
                  )}
                </div>

                {/* Mini Pitch Heatmap */}
                <div className="bg-slate-950/80 border border-white/10 rounded-xl p-3">
                  <div className="text-xs font-semibold text-slate-300 mb-2">
                    {isAr ? 'خريطة تحركات الكرة والهجمات' : 'Match Ball Heatmap'}
                  </div>
                  <svg viewBox="-36 -55 72 110" className="w-full h-36 bg-emerald-950 rounded-lg border border-emerald-500/30">
                    <rect x="-34" y="-52.5" width="68" height="105" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                    <line x1="-34" y1="0" x2="34" y2="0" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                    <circle cx="0" cy="0" r="9.15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="1" />
                    {result.heatMapPoints.map((pt, i) => (
                      <circle key={i} cx={pt.x} cy={pt.z} r="2.6" fill="#f59e0b" fillOpacity="0.35" />
                    ))}
                  </svg>
                </div>

                {/* Key Events */}
                <div className="bg-slate-950/80 border border-white/10 rounded-xl p-3 max-h-36 overflow-y-auto">
                  <div className="text-xs font-semibold text-slate-300 mb-2">{isAr ? 'أبرز أحداث المباراة' : 'Key Events'}</div>
                  {result.events.length === 0 ? (
                    <div className="text-xs text-slate-500">{isAr ? 'مباراة نظيفة بدون أحداث مسجلة' : 'No major disciplinary or goal events'}</div>
                  ) : (
                    <div className="space-y-1">
                      {result.events.map((ev, idx) => (
                        <div key={idx} className="text-xs flex items-center justify-between text-slate-300">
                          <span>
                            {ev.type === 'goal' ? '⚽' : ev.type === 'yellow_card' ? '🟨' : ev.type === 'red_card' ? '🟥' : '🔄'}{' '}
                            {isAr ? ev.playerNameAr : ev.playerName}
                          </span>
                          <span className="font-mono-nums text-slate-400">{ev.minute}&apos;</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Press Conference Room */
            <div className="bg-slate-950 border border-white/10 rounded-xl overflow-hidden">
              {/* Sponsor Backdrop */}
              <div className="bg-gradient-to-r from-slate-900 via-emerald-950/60 to-slate-900 border-b border-white/10 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <ClubBadge club={config.controlledSide === 'home' ? home : away} size={38} />
                  <div>
                    <div className="text-xs text-emerald-400 font-bold">{isAr ? 'غرفة المؤتمرات الصحفية' : 'OFFICIAL PRESS ROOM'}</div>
                    <div className="text-xs text-slate-400">ULTIMATE FOOTBALL CAREER · {isAr ? stadium.nameAr : stadium.name}</div>
                  </div>
                </div>
                <Mic className="w-6 h-6 text-amber-400" />
              </div>

              <div className="p-5 space-y-4">
                <div className="flex items-start gap-3 bg-slate-900 border border-white/10 rounded-xl p-4">
                  <MessageSquare className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-white leading-relaxed">{pressQuestion}</p>
                </div>

                {!pressAnswered ? (
                  <div className="space-y-2.5">
                    {pressOptions.map((opt, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSelectedTone(opt);
                          setPressAnswered(true);
                        }}
                        className="w-full text-start p-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-emerald-500/50 transition-colors"
                      >
                        <div className="text-sm font-bold text-white">{opt.label}</div>
                        <div className="text-xs text-slate-400 mt-1">&ldquo;{opt.quote}&rdquo;</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="bg-emerald-950/40 border border-emerald-500/40 rounded-xl p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <div className="text-sm text-emerald-100">
                      {isAr ? 'تم تسجيل تصريحك للإعلام وتحديث ثقة الجماهير ومجلس الإدارة.' : 'Your press statement has been published to the media.'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Continue Button */}
          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={() =>
                onComplete(
                  selectedTone
                    ? {
                        fanDelta: selectedTone.fanDelta,
                        boardDelta: selectedTone.boardDelta,
                        moraleDelta: selectedTone.moraleDelta,
                        fameDelta: selectedTone.fameDelta,
                      }
                    : { fanDelta: userWon ? 3 : 0, boardDelta: userWon ? 3 : 0, moraleDelta: 2, fameDelta: 2 }
                )
              }
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold text-white"
            >
              {isAr ? 'متابعة' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
