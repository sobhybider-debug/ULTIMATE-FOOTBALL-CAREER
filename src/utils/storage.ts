import {
  CustomTournamentState,
  GameSettings,
  ManagerCareerState,
  NewsItem,
  PlayerCareerState,
  SaveSlot,
} from '../types/football';

const SETTINGS_KEY = 'ufc_settings_v1';
const SAVES_KEY = 'ufc_save_slots_v1';
const NEWS_KEY = 'ufc_news_feed_v1';

export const DEFAULT_SETTINGS: GameSettings = {
  language: 'ar',
  commentaryLanguage: 'ar',
  difficulty: 'professional',
  matchDurationMinutes: 4,
  cameraMode: 'broadcast',
  cameraSensitivity: 1.0,
  graphicsQuality: 'high',
  soundEnabled: true,
  crowdVolume: 0.55,
  assistLevel: 'medium',
  touchControlsEnabled: typeof window !== 'undefined' ? window.innerWidth < 900 : false,
  touchLayout: 'default',
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function loadSaveSlots(): SaveSlot[] {
  try {
    const raw = localStorage.getItem(SAVES_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

export function upsertSaveSlot(slot: SaveSlot) {
  const slots = loadSaveSlots().filter((s) => s.slotId !== slot.slotId);
  slots.unshift(slot);
  localStorage.setItem(SAVES_KEY, JSON.stringify(slots.slice(0, 12)));
}

export function deleteSaveSlot(slotId: string) {
  const slots = loadSaveSlots().filter((s) => s.slotId !== slotId);
  localStorage.setItem(SAVES_KEY, JSON.stringify(slots));
}

export function autoSavePlayerCareer(state: PlayerCareerState) {
  upsertSaveSlot({
    slotId: 'autosave_player_career',
    label: `Auto-Save · ${state.player.nameAr}`,
    type: 'player_career',
    updatedAt: new Date().toISOString(),
    summary: `S${state.seasonNumber} W${state.weekNumber} · OVR ${state.player.overall} · ${state.seasonStats.goals}G`,
    data: state,
  });
}

export function autoSaveManagerCareer(state: ManagerCareerState) {
  upsertSaveSlot({
    slotId: 'autosave_manager_career',
    label: `Auto-Save · ${state.managerNameAr}`,
    type: 'manager_career',
    updatedAt: new Date().toISOString(),
    summary: `S${state.seasonNumber} W${state.weekNumber} · Trust ${state.fanTrust}%`,
    data: state,
  });
}

export function autoSaveTournament(state: CustomTournamentState) {
  upsertSaveSlot({
    slotId: `tournament_${state.id}`,
    label: state.name,
    type: 'tournament',
    updatedAt: new Date().toISOString(),
    summary: `${state.teamIds.length} Teams · Round ${state.currentRound}`,
    data: state,
  });
}

export const INITIAL_NEWS: NewsItem[] = [
  {
    id: 'news_1',
    date: '2026-11-28',
    title: 'Egyptian Premier League Title Race Heats Up at Cairo Stadium',
    titleAr: 'اشتعال المنافسة على درع الدوري المصري الممتاز في ستاد القاهرة',
    body: 'Al Ahly, Zamalek, and Pyramids prepare for a decisive run of fixtures as promotion battles intensify across Divisions 1–4.',
    bodyAr: 'يستعد الأهلي والزمالك وبيراميدز لجولة حاسمة من الدوري وسط صراع مشتعل على الصعود في الأقسام المصرية الأربعة.',
    category: 'match',
    clubId: 'egy_ahly',
  },
  {
    id: 'news_2',
    date: '2026-11-27',
    title: 'Roshn Saudi League Clubs Eye European & Arab Stars',
    titleAr: 'أندية دوري روشن السعودي تواصل مراقبة أبرز نجوم الكرة العالمية والعربية',
    body: 'Massive transfer budgets in Riyadh and Jeddah promise blockbuster winter negotiations.',
    bodyAr: 'ميزانيات ضخمة في الرياض وجدة تعد بميركاتو شتوي ناري وصفقات من العيار الثقيل.',
    category: 'transfer',
    clubId: 'ksa_hilal',
  },
  {
    id: 'news_3',
    date: '2026-11-26',
    title: 'Mohamed Salah & Omar Marmoush Shine in Premier League',
    titleAr: 'تألق لافت لمحمد صلاح وعمر مرموش في الدوري الإنجليزي الممتاز',
    body: 'Egyptian stars continue to lead goalscoring charts in England ahead of international duty.',
    bodyAr: 'يواصل النجمان المصريان تصدر المشهد التهديفي في البريميرليغ قبل معسكر المنتخب الوطني.',
    category: 'national_team',
    clubId: 'eng_liverpool',
  },
];

export function loadNewsFeed(): NewsItem[] {
  try {
    const raw = localStorage.getItem(NEWS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return INITIAL_NEWS;
}

export function pushNewsItem(item: NewsItem) {
  const list = [item, ...loadNewsFeed()].slice(0, 30);
  try {
    localStorage.setItem(NEWS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
  return list;
}
