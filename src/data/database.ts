import {
  Club,
  CountryCode,
  FormationId,
  KitPattern,
  League,
  Player,
  PlayerAttributes,
  PlayStyle,
  PositionCode,
  Stadium,
} from '../types/football';

export const STADIUMS: Stadium[] = [
  // Egypt Stadiums
  {
    id: 'std_cairo',
    name: 'Cairo International Stadium',
    nameAr: 'ستاد القاهرة الدولي',
    city: 'Cairo',
    cityAr: 'القاهرة',
    country: 'EGY',
    capacity: 75000,
    architecture: 'cairo_bowl',
    trackColor: '#b94a38',
    seatPrimary: '#dc2626',
    seatSecondary: '#f8fafc',
    roofColor: '#1e293b',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_borg_el_arab',
    name: 'Borg El Arab Stadium',
    nameAr: 'ستاد برج العرب',
    city: 'Alexandria',
    cityAr: 'الإسكندرية',
    country: 'EGY',
    capacity: 86000,
    architecture: 'modern_arch',
    trackColor: '#2563eb',
    seatPrimary: '#1d4ed8',
    seatSecondary: '#e2e8f0',
    roofColor: '#e2e8f0',
    hasTrack: true,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_air_defense',
    name: '30 June (Air Defense) Stadium',
    nameAr: 'ستاد الدفاع الجوي',
    city: 'Cairo',
    cityAr: 'القاهرة',
    country: 'EGY',
    capacity: 30000,
    architecture: 'modern_arch',
    trackColor: '#3b82f6',
    seatPrimary: '#1e3a8a',
    seatSecondary: '#38bdf8',
    roofColor: '#cbd5e1',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_suez',
    name: 'Suez Stadium',
    nameAr: 'ستاد السويس',
    city: 'Suez',
    cityAr: 'السويس',
    country: 'EGY',
    capacity: 27000,
    architecture: 'cairo_bowl',
    trackColor: '#a84332',
    seatPrimary: '#0f766e',
    seatSecondary: '#f1f5f9',
    roofColor: '#334155',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_al_salam',
    name: 'Al Salam Stadium',
    nameAr: 'ستاد السلام',
    city: 'Cairo',
    cityAr: 'القاهرة',
    country: 'EGY',
    capacity: 30000,
    architecture: 'english_box',
    seatPrimary: '#b91c1c',
    seatSecondary: '#111827',
    roofColor: '#e2e8f0',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
  {
    id: 'std_ismailia',
    name: 'Ismailia Stadium',
    nameAr: 'ستاد الإسماعيلية',
    city: 'Ismailia',
    cityAr: 'الإسماعيلية',
    country: 'EGY',
    capacity: 18525,
    architecture: 'cairo_bowl',
    trackColor: '#9a3412',
    seatPrimary: '#eab308',
    seatSecondary: '#1e3a8a',
    roofColor: '#475569',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_alexandria',
    name: 'Alexandria Stadium',
    nameAr: 'ستاد الإسكندرية',
    city: 'Alexandria',
    cityAr: 'الإسكندرية',
    country: 'EGY',
    capacity: 19676,
    architecture: 'cairo_bowl',
    trackColor: '#b45309',
    seatPrimary: '#15803d',
    seatSecondary: '#f8fafc',
    roofColor: '#334155',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_arab_contractors',
    name: 'Arab Contractors Stadium',
    nameAr: 'ستاد المقاولون العرب',
    city: 'Cairo',
    cityAr: 'القاهرة',
    country: 'EGY',
    capacity: 35000,
    architecture: 'cairo_bowl',
    trackColor: '#9f1239',
    seatPrimary: '#ca8a04',
    seatSecondary: '#18181b',
    roofColor: '#334155',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_petrosport',
    name: 'PetroSport Stadium',
    nameAr: 'ستاد بتروسبورت',
    city: 'New Cairo',
    cityAr: 'القاهرة الجديدة',
    country: 'EGY',
    capacity: 16000,
    architecture: 'english_box',
    seatPrimary: '#1d4ed8',
    seatSecondary: '#f59e0b',
    roofColor: '#94a3b8',
    hasTrack: false,
    floodlightStyle: 'pylons',
  },
  {
    id: 'std_al_masry',
    name: 'Al Masry Club Stadium',
    nameAr: 'ستاد المصري ببورسعيد',
    city: 'Port Said',
    cityAr: 'بورسعيد',
    country: 'EGY',
    capacity: 18000,
    architecture: 'english_box',
    seatPrimary: '#15803d',
    seatSecondary: '#ffffff',
    roofColor: '#1e293b',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
  // Saudi & Morocco Stadiums
  {
    id: 'std_kingdom_arena',
    name: 'Kingdom Arena',
    nameAr: 'ملعب المملكة أرينا',
    city: 'Riyadh',
    cityAr: 'الرياض',
    country: 'KSA',
    capacity: 27000,
    architecture: 'gulf_oasis',
    seatPrimary: '#1d4ed8',
    seatSecondary: '#f8fafc',
    roofColor: '#0f172a',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_al_inma',
    name: 'King Abdullah Sports City',
    nameAr: 'ملعب الجوهرة المشعة',
    city: 'Jeddah',
    cityAr: 'جدة',
    country: 'KSA',
    capacity: 62345,
    architecture: 'gulf_oasis',
    seatPrimary: '#eab308',
    seatSecondary: '#0f172a',
    roofColor: '#e2e8f0',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_mohammed_v',
    name: 'Stade Mohammed V',
    nameAr: 'مركب محمد الخامس',
    city: 'Casablanca',
    cityAr: 'الدار البيضاء',
    country: 'MAR',
    capacity: 45891,
    architecture: 'cairo_bowl',
    trackColor: '#be123c',
    seatPrimary: '#dc2626',
    seatSecondary: '#16a34a',
    roofColor: '#cbd5e1',
    hasTrack: true,
    floodlightStyle: 'pylons',
  },
  // World Famous Stadiums
  {
    id: 'std_bernabeu',
    name: 'Santiago Bernabéu',
    nameAr: 'سانتياغو برنابيو',
    city: 'Madrid',
    cityAr: 'مدريد',
    country: 'ESP',
    capacity: 81044,
    architecture: 'european_mega',
    seatPrimary: '#1e3a8a',
    seatSecondary: '#f8fafc',
    roofColor: '#cbd5e1',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_camp_nou',
    name: 'Spotify Camp Nou',
    nameAr: 'كامب نو',
    city: 'Barcelona',
    cityAr: 'برشلونة',
    country: 'ESP',
    capacity: 99354,
    architecture: 'european_mega',
    seatPrimary: '#1d4ed8',
    seatSecondary: '#b91c1c',
    roofColor: '#334155',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_anfield',
    name: 'Anfield',
    nameAr: 'أنفيلد',
    city: 'Liverpool',
    cityAr: 'ليفربول',
    country: 'ENG',
    capacity: 61276,
    architecture: 'english_box',
    seatPrimary: '#b91c1c',
    seatSecondary: '#f8fafc',
    roofColor: '#dc2626',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
  {
    id: 'std_old_trafford',
    name: 'Old Trafford',
    nameAr: 'أولد ترافورد',
    city: 'Manchester',
    cityAr: 'مانشستر',
    country: 'ENG',
    capacity: 74310,
    architecture: 'english_box',
    seatPrimary: '#dc2626',
    seatSecondary: '#111827',
    roofColor: '#e2e8f0',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
  {
    id: 'std_etihad',
    name: 'Etihad Stadium',
    nameAr: 'ملعب الاتحاد',
    city: 'Manchester',
    cityAr: 'مانشستر',
    country: 'ENG',
    capacity: 53400,
    architecture: 'modern_arch',
    seatPrimary: '#38bdf8',
    seatSecondary: '#0f172a',
    roofColor: '#cbd5e1',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_emirates',
    name: 'Emirates Stadium',
    nameAr: 'ملعب الإمارات',
    city: 'London',
    cityAr: 'لندن',
    country: 'ENG',
    capacity: 60704,
    architecture: 'european_mega',
    seatPrimary: '#dc2626',
    seatSecondary: '#f8fafc',
    roofColor: '#e2e8f0',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_san_siro',
    name: 'San Siro (Giuseppe Meazza)',
    nameAr: 'سان سيرو',
    city: 'Milan',
    cityAr: 'ميلانو',
    country: 'ITA',
    capacity: 75817,
    architecture: 'european_mega',
    seatPrimary: '#1d4ed8',
    seatSecondary: '#dc2626',
    roofColor: '#b91c1c',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
  {
    id: 'std_allianz',
    name: 'Allianz Arena',
    nameAr: 'أليانز أرينا',
    city: 'Munich',
    cityAr: 'ميونخ',
    country: 'GER',
    capacity: 75024,
    architecture: 'european_mega',
    seatPrimary: '#dc2626',
    seatSecondary: '#f8fafc',
    roofColor: '#f1f5f9',
    hasTrack: false,
    floodlightStyle: 'ring',
  },
  {
    id: 'std_signal_iduna',
    name: 'Signal Iduna Park',
    nameAr: 'سيغنال إيدونا بارك',
    city: 'Dortmund',
    cityAr: 'دورتموند',
    country: 'GER',
    capacity: 81365,
    architecture: 'english_box',
    seatPrimary: '#eab308',
    seatSecondary: '#0f172a',
    roofColor: '#facc15',
    hasTrack: false,
    floodlightStyle: 'cantilever',
  },
];

export const LEAGUES: League[] = [
  // Egypt (5 Tiers)
  { id: 'egy_1', name: 'Egyptian Premier League', nameAr: 'الدوري المصري الممتاز', country: 'EGY', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'Egyptian Premier Shield', trophyNameAr: 'درع الدوري المصري الممتاز', color: '#dc2626' },
  { id: 'egy_2', name: 'Egyptian First Division (Professional)', nameAr: 'دوري القسم الأول (المحترفين)', country: 'EGY', tier: 2, promotionSpots: 3, relegationSpots: 3, trophyName: 'First Division Cup', trophyNameAr: 'درع القسم الأول', color: '#ea580c' },
  { id: 'egy_3', name: 'Egyptian Second Division', nameAr: 'دوري القسم الثاني', country: 'EGY', tier: 3, promotionSpots: 3, relegationSpots: 3, trophyName: 'Second Division Shield', trophyNameAr: 'درع القسم الثاني', color: '#d97706' },
  { id: 'egy_4', name: 'Egyptian Third Division', nameAr: 'دوري القسم الثالث', country: 'EGY', tier: 4, promotionSpots: 3, relegationSpots: 3, trophyName: 'Third Division Shield', trophyNameAr: 'درع القسم الثالث', color: '#65a30d' },
  { id: 'egy_5', name: 'Egyptian Fourth Division', nameAr: 'دوري القسم الرابع', country: 'EGY', tier: 5, promotionSpots: 3, relegationSpots: 0, trophyName: 'Fourth Division Shield', trophyNameAr: 'درع القسم الرابع', color: '#0d9488' },

  // Saudi Arabia (5 Tiers)
  { id: 'ksa_1', name: 'Saudi Pro League (Roshn)', nameAr: 'دوري روشن السعودي', country: 'KSA', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'Roshn Pro League Trophy', trophyNameAr: 'كأس دوري روشن السعودي', color: '#16a34a' },
  { id: 'ksa_2', name: 'Yelo First Division League', nameAr: 'دوري يلو للدرجة الأولى', country: 'KSA', tier: 2, promotionSpots: 3, relegationSpots: 3, trophyName: 'Yelo League Shield', trophyNameAr: 'درع دوري يلو', color: '#ca8a04' },
  { id: 'ksa_3', name: 'Saudi Second Division', nameAr: 'دوري الدرجة الثانية السعودي', country: 'KSA', tier: 3, promotionSpots: 3, relegationSpots: 3, trophyName: 'Saudi 2nd Div Shield', trophyNameAr: 'درع الدرجة الثانية', color: '#0284c7' },
  { id: 'ksa_4', name: 'Saudi Third Division', nameAr: 'دوري الدرجة الثالثة السعودي', country: 'KSA', tier: 4, promotionSpots: 3, relegationSpots: 3, trophyName: 'Saudi 3rd Div Shield', trophyNameAr: 'درع الدرجة الثالثة', color: '#7c3aed' },
  { id: 'ksa_5', name: 'Saudi Fourth Division', nameAr: 'دوري الدرجة الرابعة السعودي', country: 'KSA', tier: 5, promotionSpots: 3, relegationSpots: 0, trophyName: 'Saudi 4th Div Shield', trophyNameAr: 'درع الدرجة الرابعة', color: '#475569' },

  // England (5 Tiers)
  { id: 'eng_1', name: 'Premier League', nameAr: 'الدوري الإنجليزي الممتاز', country: 'ENG', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'Premier League Trophy', trophyNameAr: 'كأس البريميرليغ', color: '#7c3aed' },
  { id: 'eng_2', name: 'EFL Championship', nameAr: 'دوري التشامبيونشيب', country: 'ENG', tier: 2, promotionSpots: 3, relegationSpots: 3, trophyName: 'Championship Trophy', trophyNameAr: 'كأس التشامبيونشيب', color: '#2563eb' },
  { id: 'eng_3', name: 'EFL League One', nameAr: 'الدوري الإنجليزي الدرجة الأولى', country: 'ENG', tier: 3, promotionSpots: 3, relegationSpots: 4, trophyName: 'League One Trophy', trophyNameAr: 'كأس الليغ وان', color: '#0891b2' },
  { id: 'eng_4', name: 'EFL League Two', nameAr: 'الدوري الإنجليزي الدرجة الثانية', country: 'ENG', tier: 4, promotionSpots: 4, relegationSpots: 2, trophyName: 'League Two Trophy', trophyNameAr: 'كأس الليغ تو', color: '#059669' },
  { id: 'eng_5', name: 'National League', nameAr: 'الدوري الوطني الإنجليزي', country: 'ENG', tier: 5, promotionSpots: 2, relegationSpots: 0, trophyName: 'National League Trophy', trophyNameAr: 'كأس الدوري الوطني', color: '#64748b' },

  // Spain (5 Tiers)
  { id: 'esp_1', name: 'La Liga EA Sports', nameAr: 'الدوري الإسباني (لا ليغا)', country: 'ESP', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'La Liga Trophy', trophyNameAr: 'كأس الليغا الإسبانية', color: '#ef4444' },
  { id: 'esp_2', name: 'Segunda División', nameAr: 'الدوري الإسباني الدرجة الثانية', country: 'ESP', tier: 2, promotionSpots: 3, relegationSpots: 4, trophyName: 'Segunda Trophy', trophyNameAr: 'كأس الدرجة الثانية', color: '#f97316' },
  { id: 'esp_3', name: 'Primera Federación', nameAr: 'الاتحاد الإسباني الدرجة الأولى', country: 'ESP', tier: 3, promotionSpots: 4, relegationSpots: 4, trophyName: 'Primera Fed Cup', trophyNameAr: 'كأس الاتحاد الأولى', color: '#eab308' },
  { id: 'esp_4', name: 'Segunda Federación', nameAr: 'الاتحاد الإسباني الدرجة الثانية', country: 'ESP', tier: 4, promotionSpots: 4, relegationSpots: 4, trophyName: 'Segunda Fed Cup', trophyNameAr: 'كأس الاتحاد الثانية', color: '#84cc16' },
  { id: 'esp_5', name: 'Tercera Federación', nameAr: 'الاتحاد الإسباني الدرجة الثالثة', country: 'ESP', tier: 5, promotionSpots: 4, relegationSpots: 0, trophyName: 'Tercera Fed Cup', trophyNameAr: 'كأس الاتحاد الثالثة', color: '#64748b' },

  // Italy (4 Tiers)
  { id: 'ita_1', name: 'Serie A', nameAr: 'الدوري الإيطالي (سيري أ)', country: 'ITA', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'Scudetto', trophyNameAr: 'كأس الإسكوديتو', color: '#2563eb' },
  { id: 'ita_2', name: 'Serie B', nameAr: 'الدوري الإيطالي الدرجة الثانية', country: 'ITA', tier: 2, promotionSpots: 3, relegationSpots: 4, trophyName: 'Serie B Trophy', trophyNameAr: 'كأس سيري ب', color: '#0284c7' },
  { id: 'ita_3', name: 'Serie C', nameAr: 'الدوري الإيطالي الدرجة الثالثة', country: 'ITA', tier: 3, promotionSpots: 3, relegationSpots: 4, trophyName: 'Serie C Trophy', trophyNameAr: 'كأس سيري ج', color: '#0d9488' },
  { id: 'ita_4', name: 'Serie D', nameAr: 'الدوري الإيطالي الدرجة الرابعة', country: 'ITA', tier: 4, promotionSpots: 4, relegationSpots: 0, trophyName: 'Serie D Trophy', trophyNameAr: 'كأس سيري د', color: '#475569' },

  // Germany (4 Tiers)
  { id: 'ger_1', name: 'Bundesliga', nameAr: 'الدوري الألماني (بوندسليغا)', country: 'GER', tier: 1, promotionSpots: 0, relegationSpots: 3, trophyName: 'Meisterschale', trophyNameAr: 'درع البوندسليغا', color: '#dc2626' },
  { id: 'ger_2', name: '2. Bundesliga', nameAr: 'الدوري الألماني الدرجة الثانية', country: 'GER', tier: 2, promotionSpots: 3, relegationSpots: 3, trophyName: '2. Bundesliga Shield', trophyNameAr: 'درع البوندسليغا 2', color: '#e11d48' },
  { id: 'ger_3', name: '3. Liga', nameAr: 'الدوري الألماني الدرجة الثالثة', country: 'GER', tier: 3, promotionSpots: 3, relegationSpots: 4, trophyName: '3. Liga Trophy', trophyNameAr: 'كأس الدرجة الثالثة', color: '#f59e0b' },
  { id: 'ger_4', name: 'Regionalliga', nameAr: 'الدوري الألماني الإقليمي', country: 'GER', tier: 4, promotionSpots: 4, relegationSpots: 0, trophyName: 'Regionalliga Cup', trophyNameAr: 'كأس الإقليمي', color: '#475569' },

  // Morocco (3 Tiers)
  { id: 'mar_1', name: 'Botola Pro Inwi', nameAr: 'البطولة الاحترافية الأولى', country: 'MAR', tier: 1, promotionSpots: 0, relegationSpots: 2, trophyName: 'Botola Pro Shield', trophyNameAr: 'درع البطولة الاحترافية', color: '#b91c1c' },
  { id: 'mar_2', name: 'Botola Pro 2', nameAr: 'البطولة الاحترافية الثانية', country: 'MAR', tier: 2, promotionSpots: 2, relegationSpots: 2, trophyName: 'Botola 2 Shield', trophyNameAr: 'درع البطولة الثانية', color: '#16a34a' },
  { id: 'mar_3', name: 'National & Amateurs', nameAr: 'الأقسام الوطنية والهواة', country: 'MAR', tier: 3, promotionSpots: 2, relegationSpots: 0, trophyName: 'Amateurs Cup', trophyNameAr: 'كأس الهواة', color: '#0d9488' },
];

export const CONTINENTAL_CUPS = [
  { id: 'cup_egy', name: 'Egypt Cup', nameAr: 'كأس مصر', country: 'EGY' as CountryCode },
  { id: 'cup_egy_super', name: 'Egyptian Super Cup', nameAr: 'كأس السوبر المصري', country: 'EGY' as CountryCode },
  { id: 'cup_caf_cl', name: 'CAF Champions League', nameAr: 'دوري أبطال إفريقيا', country: 'INT' as CountryCode },
  { id: 'cup_caf_conf', name: 'CAF Confederation Cup', nameAr: 'كأس الكونفدرالية الإفريقية', country: 'INT' as CountryCode },
  { id: 'cup_ksa_king', name: "King's Cup", nameAr: 'كأس الملك السعودي', country: 'KSA' as CountryCode },
  { id: 'cup_afc_cl', name: 'AFC Champions League Elite', nameAr: 'دوري أبطال آسيا للنخبة', country: 'INT' as CountryCode },
  { id: 'cup_eng_fa', name: 'Emirates FA Cup', nameAr: 'كأس الاتحاد الإنجليزي', country: 'ENG' as CountryCode },
  { id: 'cup_uefa_cl', name: 'UEFA Champions League', nameAr: 'دوري أبطال أوروبا', country: 'INT' as CountryCode },
  { id: 'cup_uefa_el', name: 'UEFA Europa League', nameAr: 'الدوري الأوروبي', country: 'INT' as CountryCode },
  { id: 'cup_uefa_ecl', name: 'UEFA Conference League', nameAr: 'دوري المؤتمر الأوروبي', country: 'INT' as CountryCode },
  { id: 'cup_esp_copa', name: 'Copa del Rey', nameAr: 'كأس ملك إسبانيا', country: 'ESP' as CountryCode },
  { id: 'cup_ita_coppa', name: 'Coppa Italia', nameAr: 'كأس إيطاليا', country: 'ITA' as CountryCode },
  { id: 'cup_ger_dfb', name: 'DFB-Pokal', nameAr: 'كأس ألمانيا', country: 'GER' as CountryCode },
  { id: 'cup_mar_throne', name: 'Moroccan Throne Cup', nameAr: 'كأس العرش المغربي', country: 'MAR' as CountryCode },
  { id: 'cup_club_wc', name: 'FIFA Club World Cup', nameAr: 'كأس العالم للأندية', country: 'INT' as CountryCode },
  { id: 'cup_world_cup', name: 'FIFA World Cup', nameAr: 'كأس العالم للمنتخبات', country: 'INT' as CountryCode },
  { id: 'cup_afcon', name: 'Africa Cup of Nations', nameAr: 'كأس الأمم الإفريقية', country: 'INT' as CountryCode },
  { id: 'cup_asian', name: 'AFC Asian Cup', nameAr: 'كأس الأمم الآسيوية', country: 'INT' as CountryCode },
  { id: 'cup_euro', name: 'UEFA Euro Championship', nameAr: 'بطولة أمم أوروبا', country: 'INT' as CountryCode },
];

interface ClubSeed {
  id: string;
  name: string;
  nameAr: string;
  shortName: string;
  country: CountryCode;
  leagueId: string;
  tier: number;
  rep: number;
  budget: number;
  stadiumId: string;
  p: string;
  s: string;
  ap: string;
  as: string;
  pat?: KitPattern;
  form?: FormationId;
  style?: PlayStyle;
  chant?: string;
}

function makeClub(c: ClubSeed): Club {
  const ovr = Math.min(92, Math.max(48, Math.round(44 + c.rep * 0.48)));
  return {
    id: c.id,
    name: c.name,
    nameAr: c.nameAr,
    shortName: c.shortName,
    country: c.country,
    leagueId: c.leagueId,
    tier: c.tier,
    reputation: c.rep,
    budget: c.budget,
    stadiumId: c.stadiumId,
    homeKit: {
      primary: c.p,
      secondary: c.s,
      shorts: c.s === '#ffffff' ? c.p : c.s,
      socks: c.p,
      pattern: c.pat || 'solid',
    },
    awayKit: {
      primary: c.ap,
      secondary: c.as,
      shorts: c.ap,
      socks: c.as,
      pattern: 'solid',
    },
    formation: c.form || '4-3-3',
    playStyle: c.style || 'balanced',
    chantName: c.chant || c.nameAr,
    rivals: [],
    overallRating: ovr,
    attackRating: Math.min(94, ovr + 1),
    midfieldRating: ovr,
    defenseRating: Math.max(46, ovr - 1),
  };
}

const CLUB_SEEDS: ClubSeed[] = [
  // ================= EGYPT TIER 1: الدوري المصري الممتاز =================
  { id: 'egy_ahly', name: 'Al Ahly SC', nameAr: 'النادي الأهلي', shortName: 'AHL', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 82, budget: 35000, stadiumId: 'std_cairo', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#ef4444', pat: 'solid', form: '4-3-3', style: 'high_press', chant: 'أهلي يا بطل إفريقيا' },
  { id: 'egy_zamalek', name: 'Zamalek SC', nameAr: 'نادي الزمالك', shortName: 'ZAM', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 79, budget: 24000, stadiumId: 'std_cairo', p: '#ffffff', s: '#dc2626', ap: '#1e3a8a', as: '#ffffff', pat: 'hoops', form: '4-2-3-1', style: 'possession', chant: 'الزمالك مدرسة الفن والهندسة' },
  { id: 'egy_pyramids', name: 'Pyramids FC', nameAr: 'بيراميدز', shortName: 'PYR', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 78, budget: 42000, stadiumId: 'std_air_defense', p: '#1d4ed8', s: '#ffffff', ap: '#0f172a', as: '#38bdf8', pat: 'solid', form: '4-3-3', style: 'possession' },
  { id: 'egy_masry', name: 'Al Masry SC', nameAr: 'المصري البورسعيدي', shortName: 'MAS', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 72, budget: 12000, stadiumId: 'std_al_masry', p: '#15803d', s: '#ffffff', ap: '#ffffff', as: '#15803d', pat: 'solid', form: '4-2-3-1', style: 'counter_attack' },
  { id: 'egy_ismaily', name: 'Ismaily SC', nameAr: 'الإسماعيلي', shortName: 'ISM', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 69, budget: 8000, stadiumId: 'std_ismailia', p: '#facc15', s: '#1e3a8a', ap: '#1e3a8a', as: '#facc15', pat: 'solid', form: '4-3-3', style: 'possession' },
  { id: 'egy_ittihad_alex', name: 'Al Ittihad Alexandria', nameAr: 'الاتحاد السكندري', shortName: 'ITT', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 70, budget: 9000, stadiumId: 'std_alexandria', p: '#16a34a', s: '#ffffff', ap: '#ffffff', as: '#16a34a', pat: 'stripes', form: '4-4-2', style: 'balanced' },
  { id: 'egy_ceramica', name: 'Ceramica Cleopatra', nameAr: 'سيراميكا كليوباترا', shortName: 'CER', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 71, budget: 14000, stadiumId: 'std_arab_contractors', p: '#b91c1c', s: '#f59e0b', ap: '#f8fafc', as: '#b91c1c', pat: 'sash', form: '4-2-3-1', style: 'high_press' },
  { id: 'egy_modern', name: 'Modern Sport FC', nameAr: 'مودرن سبورت', shortName: 'MOD', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 70, budget: 13000, stadiumId: 'std_al_salam', p: '#e11d48', s: '#0f172a', ap: '#0f172a', as: '#e11d48', pat: 'solid', form: '4-3-3', style: 'balanced' },
  { id: 'egy_enppi', name: 'ENPPI SC', nameAr: 'إنبي', shortName: 'ENP', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 68, budget: 9500, stadiumId: 'std_petrosport', p: '#1d4ed8', s: '#f8fafc', ap: '#f59e0b', as: '#1e3a8a', pat: 'solid', form: '3-5-2', style: 'counter_attack' },
  { id: 'egy_smouha', name: 'Smouha SC', nameAr: 'سموحة', shortName: 'SMO', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 68, budget: 8500, stadiumId: 'std_alexandria', p: '#2563eb', s: '#ffffff', ap: '#1e293b', as: '#60a5fa', pat: 'solid', form: '4-4-2', style: 'balanced' },
  { id: 'egy_zed', name: 'ZED FC', nameAr: 'زد إف سي', shortName: 'ZED', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 69, budget: 15000, stadiumId: 'std_cairo', p: '#16a34a', s: '#111827', ap: '#f8fafc', as: '#16a34a', pat: 'halves', form: '4-3-3', style: 'high_press' },
  { id: 'egy_bank', name: 'National Bank of Egypt', nameAr: 'البنك الأهلي المصري', shortName: 'NBE', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 68, budget: 11000, stadiumId: 'std_cairo', p: '#15803d', s: '#facc15', ap: '#ffffff', as: '#15803d', pat: 'solid', form: '4-2-3-1', style: 'balanced' },
  { id: 'egy_talaea', name: "Tala'ea El Gaish", nameAr: 'طلائع الجيش', shortName: 'GEI', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 66, budget: 7000, stadiumId: 'std_al_salam', p: '#dc2626', s: '#111827', ap: '#f1f5f9', as: '#dc2626', pat: 'stripes', form: '5-3-2', style: 'counter_attack' },
  { id: 'egy_pharco', name: 'Pharco FC', nameAr: 'فاركو', shortName: 'PHA', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 66, budget: 8000, stadiumId: 'std_borg_el_arab', p: '#ea580c', s: '#1e293b', ap: '#ffffff', as: '#ea580c', pat: 'solid', form: '4-5-1', style: 'counter_attack' },
  { id: 'egy_gouna', name: 'El Gouna FC', nameAr: 'الجونة', shortName: 'GOU', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 65, budget: 7500, stadiumId: 'std_suez', p: '#111827', s: '#ffffff', ap: '#ffffff', as: '#111827', pat: 'solid', form: '4-4-2', style: 'balanced' },
  { id: 'egy_mahalla', name: 'Ghazl El Mahalla', nameAr: 'غزل المحلة', shortName: 'GHZ', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 65, budget: 6000, stadiumId: 'std_alexandria', p: '#38bdf8', s: '#ffffff', ap: '#1e3a8a', as: '#ffffff', pat: 'stripes', form: '4-4-2', style: 'counter_attack' },
  { id: 'egy_petrojet', name: 'Petrojet FC', nameAr: 'بتروجيت', shortName: 'PET', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 64, budget: 7000, stadiumId: 'std_suez', p: '#dc2626', s: '#1d4ed8', ap: '#f8fafc', as: '#1d4ed8', pat: 'solid', form: '4-2-3-1', style: 'balanced' },
  { id: 'egy_haras', name: 'Haras El Hodood', nameAr: 'حرس الحدود', shortName: 'HAR', country: 'EGY', leagueId: 'egy_1', tier: 1, rep: 64, budget: 6500, stadiumId: 'std_borg_el_arab', p: '#b91c1c', s: '#111827', ap: '#f8fafc', as: '#b91c1c', pat: 'stripes', form: '5-3-2', style: 'park_the_bus' },

  // ================= EGYPT TIER 2: دوري المحترفين (القسم الأول) =================
  { id: 'egy_mokawloon', name: 'Al Mokawloon Al Arab', nameAr: 'المقاولون العرب', shortName: 'MOK', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 63, budget: 6500, stadiumId: 'std_arab_contractors', p: '#eab308', s: '#111827', ap: '#111827', as: '#eab308', pat: 'stripes' },
  { id: 'egy_wadi_degla', name: 'Wadi Degla SC', nameAr: 'وادي دجلة', shortName: 'WAD', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 62, budget: 7000, stadiumId: 'std_al_salam', p: '#facc15', s: '#18181b', ap: '#18181b', as: '#facc15', pat: 'solid' },
  { id: 'egy_aswan', name: 'Aswan SC', nameAr: 'نادي أسوان', shortName: 'ASW', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 59, budget: 3500, stadiumId: 'std_suez', p: '#2563eb', s: '#ffffff', ap: '#ffffff', as: '#2563eb', pat: 'solid' },
  { id: 'egy_tersana', name: 'Tersana SC', nameAr: 'الترسانة', shortName: 'TER', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 60, budget: 4000, stadiumId: 'std_cairo', p: '#1e3a8a', s: '#ffffff', ap: '#ffffff', as: '#1e3a8a', pat: 'solid' },
  { id: 'egy_mansoura', name: 'El Mansoura SC', nameAr: 'المنصورة', shortName: 'MAN', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 58, budget: 3200, stadiumId: 'std_alexandria', p: '#ea580c', s: '#111827', ap: '#ffffff', as: '#ea580c', pat: 'solid' },
  { id: 'egy_tanta', name: 'Tanta SC', nameAr: 'طنطا', shortName: 'TAN', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 58, budget: 3000, stadiumId: 'std_alexandria', p: '#facc15', s: '#1d4ed8', ap: '#1d4ed8', as: '#facc15', pat: 'solid' },
  { id: 'egy_baladiyat', name: 'Baladiyat El Mahalla', nameAr: 'بلدية المحلة', shortName: 'BAL', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 59, budget: 3400, stadiumId: 'std_alexandria', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626', pat: 'stripes' },
  { id: 'egy_dakhleya', name: 'El Dakhleya SC', nameAr: 'الداخلية', shortName: 'DAK', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 59, budget: 4000, stadiumId: 'std_petrosport', p: '#b91c1c', s: '#1e293b', ap: '#ffffff', as: '#b91c1c', pat: 'solid' },
  { id: 'egy_canal', name: 'El Qanah FC', nameAr: 'القناة', shortName: 'QAN', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 58, budget: 4200, stadiumId: 'std_ismailia', p: '#0284c7', s: '#ffffff', ap: '#ffffff', as: '#0284c7', pat: 'solid' },
  { id: 'egy_suez_montakhab', name: 'Montakhab El Suez', nameAr: 'منتخب السويس', shortName: 'MSZ', country: 'EGY', leagueId: 'egy_2', tier: 2, rep: 57, budget: 3100, stadiumId: 'std_suez', p: '#2563eb', s: '#facc15', ap: '#ffffff', as: '#2563eb', pat: 'solid' },

  // ================= EGYPT TIER 3: دوري القسم الثاني =================
  { id: 'egy_olympi', name: 'El Olympi Club', nameAr: 'الأوليمبي السكندري', shortName: 'OLY', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 54, budget: 2000, stadiumId: 'std_alexandria', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626', pat: 'solid' },
  { id: 'egy_damanhour', name: 'Alaab Damanhour', nameAr: 'ألعاب دمنهور', shortName: 'DAM', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 52, budget: 1500, stadiumId: 'std_alexandria', p: '#38bdf8', s: '#1e3a8a', ap: '#ffffff', as: '#38bdf8', pat: 'solid' },
  { id: 'egy_kafr', name: 'Kafr El Sheikh SC', nameAr: 'كفر الشيخ', shortName: 'KFR', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 52, budget: 1400, stadiumId: 'std_alexandria', p: '#16a34a', s: '#ffffff', ap: '#ffffff', as: '#16a34a', pat: 'solid' },
  { id: 'egy_minya', name: 'El Minya SC', nameAr: 'نادي المنيا', shortName: 'MIN', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 53, budget: 1600, stadiumId: 'std_arab_contractors', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626', pat: 'solid' },
  { id: 'egy_fayoum', name: 'Fayoum FC', nameAr: 'نادي الفيوم', shortName: 'FAY', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 51, budget: 1300, stadiumId: 'std_petrosport', p: '#2563eb', s: '#ffffff', ap: '#ffffff', as: '#2563eb', pat: 'solid' },
  { id: 'egy_sohag', name: 'Sohag SC', nameAr: 'نادي سوهاج', shortName: 'SOH', country: 'EGY', leagueId: 'egy_3', tier: 3, rep: 51, budget: 1200, stadiumId: 'std_suez', p: '#15803d', s: '#facc15', ap: '#ffffff', as: '#15803d', pat: 'solid' },

  // ================= EGYPT TIER 4: دوري القسم الثالث =================
  { id: 'egy_sharkia', name: 'El Sharkia SC', nameAr: 'الشرقية', shortName: 'SHK', country: 'EGY', leagueId: 'egy_4', tier: 4, rep: 48, budget: 900, stadiumId: 'std_ismailia', p: '#16a34a', s: '#ffffff', ap: '#ffffff', as: '#16a34a', pat: 'solid' },
  { id: 'egy_damietta', name: 'Damietta SC', nameAr: 'نادي دمياط', shortName: 'DMT', country: 'EGY', leagueId: 'egy_4', tier: 4, rep: 47, budget: 800, stadiumId: 'std_al_masry', p: '#1d4ed8', s: '#ffffff', ap: '#ffffff', as: '#1d4ed8', pat: 'solid' },
  { id: 'egy_port_fouad', name: 'Port Fouad SC', nameAr: 'بورفؤاد', shortName: 'PFU', country: 'EGY', leagueId: 'egy_4', tier: 4, rep: 47, budget: 850, stadiumId: 'std_al_masry', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626', pat: 'solid' },
  { id: 'egy_banha', name: 'Banha SC', nameAr: 'نادي بنها', shortName: 'BNH', country: 'EGY', leagueId: 'egy_4', tier: 4, rep: 46, budget: 750, stadiumId: 'std_al_salam', p: '#ea580c', s: '#111827', ap: '#ffffff', as: '#ea580c', pat: 'solid' },

  // ================= EGYPT TIER 5: دوري القسم الرابع =================
  { id: 'egy_zagazig', name: 'Markaz Shabab Zagazig', nameAr: 'شباب الزقازيق', shortName: 'ZAG', country: 'EGY', leagueId: 'egy_5', tier: 5, rep: 42, budget: 400, stadiumId: 'std_ismailia', p: '#0d9488', s: '#ffffff', ap: '#ffffff', as: '#0d9488', pat: 'solid' },
  { id: 'egy_belbeis', name: 'Belbeis SC', nameAr: 'نادي بلبيس', shortName: 'BLB', country: 'EGY', leagueId: 'egy_5', tier: 5, rep: 41, budget: 350, stadiumId: 'std_al_salam', p: '#b91c1c', s: '#ffffff', ap: '#ffffff', as: '#b91c1c', pat: 'solid' },
  { id: 'egy_mit_ghamr', name: 'Mit Ghamr SC', nameAr: 'نادي ميت غمر', shortName: 'MTG', country: 'EGY', leagueId: 'egy_5', tier: 5, rep: 40, budget: 320, stadiumId: 'std_alexandria', p: '#2563eb', s: '#ffffff', ap: '#ffffff', as: '#2563eb', pat: 'solid' },
  { id: 'egy_menouf', name: 'Menouf SC', nameAr: 'نادي منوف', shortName: 'MNF', country: 'EGY', leagueId: 'egy_5', tier: 5, rep: 40, budget: 300, stadiumId: 'std_alexandria', p: '#15803d', s: '#ffffff', ap: '#ffffff', as: '#15803d', pat: 'solid' },

  // ================= SAUDI ARABIA (TIERS 1-5) =================
  { id: 'ksa_hilal', name: 'Al Hilal SFC', nameAr: 'الهلال السعودي', shortName: 'HIL', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 87, budget: 180000, stadiumId: 'std_kingdom_arena', p: '#1d4ed8', s: '#ffffff', ap: '#ffffff', as: '#1d4ed8', pat: 'solid', form: '4-2-3-1', style: 'high_press' },
  { id: 'ksa_nassr', name: 'Al Nassr FC', nameAr: 'النصر السعودي', shortName: 'NAS', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 85, budget: 165000, stadiumId: 'std_kingdom_arena', p: '#facc15', s: '#1d4ed8', ap: '#1e3a8a', as: '#facc15', pat: 'solid', form: '4-2-3-1', style: 'high_press' },
  { id: 'ksa_ittihad', name: 'Al Ittihad Club', nameAr: 'الاتحاد السعودي', shortName: 'ITH', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 84, budget: 140000, stadiumId: 'std_al_inma', p: '#eab308', s: '#111827', ap: '#ffffff', as: '#111827', pat: 'stripes', form: '4-3-3', style: 'counter_attack' },
  { id: 'ksa_ahli', name: 'Al Ahli Saudi FC', nameAr: 'الأهلي السعودي', shortName: 'AHS', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 83, budget: 135000, stadiumId: 'std_al_inma', p: '#16a34a', s: '#ffffff', ap: '#0f172a', as: '#16a34a', pat: 'solid', form: '4-3-3', style: 'possession' },
  { id: 'ksa_qadsiah', name: 'Al Qadsiah FC', nameAr: 'القادسية', shortName: 'QAD', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 78, budget: 75000, stadiumId: 'std_kingdom_arena', p: '#dc2626', s: '#facc15', ap: '#ffffff', as: '#dc2626', pat: 'solid' },
  { id: 'ksa_shabab', name: 'Al Shabab FC', nameAr: 'الشباب', shortName: 'SHB', country: 'KSA', leagueId: 'ksa_1', tier: 1, rep: 77, budget: 45000, stadiumId: 'std_kingdom_arena', p: '#ffffff', s: '#111827', ap: '#111827', as: '#ffffff', pat: 'solid' },
  // KSA Tiers 2-5
  { id: 'ksa_neom', name: 'NEOM SC', nameAr: 'نادي نيوم', shortName: 'NEO', country: 'KSA', leagueId: 'ksa_2', tier: 2, rep: 73, budget: 55000, stadiumId: 'std_al_inma', p: '#0ea5e9', s: '#0f172a', ap: '#ffffff', as: '#0ea5e9' },
  { id: 'ksa_hazem', name: 'Al Hazem', nameAr: 'الحزم', shortName: 'HAZ', country: 'KSA', leagueId: 'ksa_2', tier: 2, rep: 66, budget: 12000, stadiumId: 'std_kingdom_arena', p: '#eab308', s: '#1e3a8a', ap: '#ffffff', as: '#1e3a8a' },
  { id: 'ksa_faisaly', name: 'Al Faisaly', nameAr: 'الفيصلي', shortName: 'FAI', country: 'KSA', leagueId: 'ksa_2', tier: 2, rep: 67, budget: 14000, stadiumId: 'std_kingdom_arena', p: '#7f1d1d', s: '#ffffff', ap: '#ffffff', as: '#7f1d1d' },
  { id: 'ksa_najma', name: 'Al Najma', nameAr: 'النجمة', shortName: 'NAJ', country: 'KSA', leagueId: 'ksa_3', tier: 3, rep: 57, budget: 4000, stadiumId: 'std_kingdom_arena', p: '#16a34a', s: '#ffffff', ap: '#ffffff', as: '#16a34a' },
  { id: 'ksa_diriyah', name: 'Al Diriyah', nameAr: 'الدرعية', shortName: 'DIR', country: 'KSA', leagueId: 'ksa_3', tier: 3, rep: 58, budget: 5000, stadiumId: 'std_kingdom_arena', p: '#854d0e', s: '#ffffff', ap: '#ffffff', as: '#854d0e' },
  { id: 'ksa_rawdah', name: 'Al Rawdah', nameAr: 'الروضة', shortName: 'RAW', country: 'KSA', leagueId: 'ksa_4', tier: 4, rep: 50, budget: 1500, stadiumId: 'std_al_inma', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626' },
  { id: 'ksa_ansar', name: 'Al Ansar', nameAr: 'الأنصار', shortName: 'ANS', country: 'KSA', leagueId: 'ksa_4', tier: 4, rep: 51, budget: 1800, stadiumId: 'std_al_inma', p: '#15803d', s: '#ffffff', ap: '#ffffff', as: '#15803d' },
  { id: 'ksa_majd', name: 'Al Majd', nameAr: 'المجد', shortName: 'MAJ', country: 'KSA', leagueId: 'ksa_5', tier: 5, rep: 44, budget: 800, stadiumId: 'std_al_inma', p: '#2563eb', s: '#ffffff', ap: '#ffffff', as: '#2563eb' },
  { id: 'ksa_qilwah', name: 'Qilwah Club', nameAr: 'نادي قلوة', shortName: 'QIL', country: 'KSA', leagueId: 'ksa_5', tier: 5, rep: 43, budget: 700, stadiumId: 'std_al_inma', p: '#059669', s: '#ffffff', ap: '#ffffff', as: '#059669' },

  // ================= ENGLAND (TIERS 1-5) =================
  { id: 'eng_liverpool', name: 'Liverpool FC', nameAr: 'ليفربول', shortName: 'LIV', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 93, budget: 220000, stadiumId: 'std_anfield', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#10b981', form: '4-3-3', style: 'high_press' },
  { id: 'eng_mancity', name: 'Manchester City', nameAr: 'مانشستر سيتي', shortName: 'MCI', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 94, budget: 300000, stadiumId: 'std_etihad', p: '#38bdf8', s: '#ffffff', ap: '#1e1b4b', as: '#eab308', form: '4-3-3', style: 'possession' },
  { id: 'eng_arsenal', name: 'Arsenal FC', nameAr: 'أرسنال', shortName: 'ARS', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 91, budget: 210000, stadiumId: 'std_emirates', p: '#ef4444', s: '#ffffff', ap: '#facc15', as: '#1e3a8a', form: '4-3-3', style: 'possession' },
  { id: 'eng_chelsea', name: 'Chelsea FC', nameAr: 'تشيلسي', shortName: 'CHE', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 88, budget: 200000, stadiumId: 'std_emirates', p: '#1d4ed8', s: '#ffffff', ap: '#f8fafc', as: '#1d4ed8', form: '4-2-3-1', style: 'high_press' },
  { id: 'eng_manutd', name: 'Manchester United', nameAr: 'مانشستر يونايتد', shortName: 'MUN', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 87, budget: 190000, stadiumId: 'std_old_trafford', p: '#dc2626', s: '#111827', ap: '#1e3a8a', as: '#ffffff', form: '4-2-3-1', style: 'counter_attack' },
  { id: 'eng_villa', name: 'Aston Villa', nameAr: 'أستون فيلا', shortName: 'AVL', country: 'ENG', leagueId: 'eng_1', tier: 1, rep: 84, budget: 120000, stadiumId: 'std_old_trafford', p: '#7f1d1d', s: '#38bdf8', ap: '#ffffff', as: '#7f1d1d' },
  { id: 'eng_leeds', name: 'Leeds United', nameAr: 'ليدز يونايتد', shortName: 'LEE', country: 'ENG', leagueId: 'eng_2', tier: 2, rep: 76, budget: 45000, stadiumId: 'std_old_trafford', p: '#ffffff', s: '#1d4ed8', ap: '#1d4ed8', as: '#facc15' },
  { id: 'eng_sunderland', name: 'Sunderland AFC', nameAr: 'سندرلاند', shortName: 'SUN', country: 'ENG', leagueId: 'eng_2', tier: 2, rep: 74, budget: 35000, stadiumId: 'std_anfield', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#dc2626', pat: 'stripes' },
  { id: 'eng_birmingham', name: 'Birmingham City', nameAr: 'برمنغهام سيتي', shortName: 'BIR', country: 'ENG', leagueId: 'eng_3', tier: 3, rep: 68, budget: 18000, stadiumId: 'std_anfield', p: '#1d4ed8', s: '#ffffff', ap: '#ffffff', as: '#1d4ed8' },
  { id: 'eng_wrexham', name: 'Wrexham AFC', nameAr: 'ريكسهام', shortName: 'WRX', country: 'ENG', leagueId: 'eng_3', tier: 3, rep: 67, budget: 16000, stadiumId: 'std_anfield', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#eab308' },
  { id: 'eng_notts', name: 'Notts County', nameAr: 'نوتس كاونتي', shortName: 'NOT', country: 'ENG', leagueId: 'eng_4', tier: 4, rep: 60, budget: 6000, stadiumId: 'std_anfield', p: '#111827', s: '#ffffff', ap: '#facc15', as: '#111827', pat: 'stripes' },
  { id: 'eng_oldham', name: 'Oldham Athletic', nameAr: 'أولدهام أثلتيك', shortName: 'OLD', country: 'ENG', leagueId: 'eng_5', tier: 5, rep: 54, budget: 2500, stadiumId: 'std_old_trafford', p: '#1d4ed8', s: '#ffffff', ap: '#ea580c', as: '#111827' },

  // ================= SPAIN (TIERS 1-5) =================
  { id: 'esp_realmadrid', name: 'Real Madrid', nameAr: 'ريال مدريد', shortName: 'RMA', country: 'ESP', leagueId: 'esp_1', tier: 1, rep: 96, budget: 320000, stadiumId: 'std_bernabeu', p: '#ffffff', s: '#eab308', ap: '#ea580c', as: '#111827', form: '4-3-3', style: 'counter_attack' },
  { id: 'esp_barcelona', name: 'FC Barcelona', nameAr: 'برشلونة', shortName: 'FCB', country: 'ESP', leagueId: 'esp_1', tier: 1, rep: 94, budget: 240000, stadiumId: 'std_camp_nou', p: '#1d4ed8', s: '#b91c1c', ap: '#111827', as: '#b91c1c', pat: 'stripes', form: '4-3-3', style: 'high_press' },
  { id: 'esp_atletico', name: 'Atlético Madrid', nameAr: 'أتلتيكو مدريد', shortName: 'ATM', country: 'ESP', leagueId: 'esp_1', tier: 1, rep: 89, budget: 175000, stadiumId: 'std_bernabeu', p: '#dc2626', s: '#ffffff', ap: '#1e3a8a', as: '#ffffff', pat: 'stripes', form: '5-3-2', style: 'counter_attack' },
  { id: 'esp_bilbao', name: 'Athletic Club', nameAr: 'أتلتيك بيلباو', shortName: 'ATH', country: 'ESP', leagueId: 'esp_1', tier: 1, rep: 84, budget: 95000, stadiumId: 'std_camp_nou', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#dc2626', pat: 'stripes' },
  { id: 'esp_deportivo', name: 'Deportivo La Coruña', nameAr: 'ديبورتيفو لا كورونيا', shortName: 'DEP', country: 'ESP', leagueId: 'esp_2', tier: 2, rep: 72, budget: 25000, stadiumId: 'std_bernabeu', p: '#1d4ed8', s: '#ffffff', ap: '#ffffff', as: '#1d4ed8', pat: 'stripes' },
  { id: 'esp_malaga', name: 'Málaga CF', nameAr: 'ملقا', shortName: 'MAL', country: 'ESP', leagueId: 'esp_2', tier: 2, rep: 71, budget: 22000, stadiumId: 'std_camp_nou', p: '#38bdf8', s: '#ffffff', ap: '#1e293b', as: '#38bdf8', pat: 'stripes' },
  { id: 'esp_murcia', name: 'Real Murcia', nameAr: 'ريال مورسيا', shortName: 'MUR', country: 'ESP', leagueId: 'esp_3', tier: 3, rep: 63, budget: 7000, stadiumId: 'std_bernabeu', p: '#b91c1c', s: '#ffffff', ap: '#ffffff', as: '#b91c1c' },
  { id: 'esp_numancia', name: 'CD Numancia', nameAr: 'نومانسيا', shortName: 'NUM', country: 'ESP', leagueId: 'esp_4', tier: 4, rep: 56, budget: 3000, stadiumId: 'std_bernabeu', p: '#dc2626', s: '#1d4ed8', ap: '#ffffff', as: '#dc2626' },
  { id: 'esp_palencia', name: 'Palencia CF', nameAr: 'بالينسيا', shortName: 'PAL', country: 'ESP', leagueId: 'esp_5', tier: 5, rep: 49, budget: 1000, stadiumId: 'std_bernabeu', p: '#7c3aed', s: '#ffffff', ap: '#ffffff', as: '#7c3aed' },

  // ================= ITALY (TIERS 1-4) =================
  { id: 'ita_inter', name: 'Inter Milan', nameAr: 'إنتر ميلان', shortName: 'INT', country: 'ITA', leagueId: 'ita_1', tier: 1, rep: 92, budget: 195000, stadiumId: 'std_san_siro', p: '#1d4ed8', s: '#111827', ap: '#ffffff', as: '#1d4ed8', pat: 'stripes', form: '3-5-2', style: 'balanced' },
  { id: 'ita_milan', name: 'AC Milan', nameAr: 'إيه سي ميلان', shortName: 'MIL', country: 'ITA', leagueId: 'ita_1', tier: 1, rep: 89, budget: 170000, stadiumId: 'std_san_siro', p: '#dc2626', s: '#111827', ap: '#ffffff', as: '#dc2626', pat: 'stripes', form: '4-2-3-1', style: 'high_press' },
  { id: 'ita_juventus', name: 'Juventus FC', nameAr: 'يوفنتوس', shortName: 'JUV', country: 'ITA', leagueId: 'ita_1', tier: 1, rep: 89, budget: 185000, stadiumId: 'std_san_siro', p: '#ffffff', s: '#111827', ap: '#facc15', as: '#111827', pat: 'stripes' },
  { id: 'ita_napoli', name: 'SSC Napoli', nameAr: 'نابولي', shortName: 'NAP', country: 'ITA', leagueId: 'ita_1', tier: 1, rep: 88, budget: 150000, stadiumId: 'std_san_siro', p: '#0ea5e9', s: '#ffffff', ap: '#1e293b', as: '#0ea5e9' },
  { id: 'ita_palermo', name: 'Palermo FC', nameAr: 'باليرمو', shortName: 'PAL', country: 'ITA', leagueId: 'ita_2', tier: 2, rep: 72, budget: 28000, stadiumId: 'std_san_siro', p: '#ec4899', s: '#111827', ap: '#ffffff', as: '#ec4899' },
  { id: 'ita_catania', name: 'Catania FC', nameAr: 'كاتانيا', shortName: 'CAT', country: 'ITA', leagueId: 'ita_3', tier: 3, rep: 62, budget: 6000, stadiumId: 'std_san_siro', p: '#ef4444', s: '#38bdf8', ap: '#ffffff', as: '#ef4444', pat: 'stripes' },
  { id: 'ita_livorno', name: 'US Livorno', nameAr: 'ليفورنو', shortName: 'LIV', country: 'ITA', leagueId: 'ita_4', tier: 4, rep: 55, budget: 2200, stadiumId: 'std_san_siro', p: '#7f1d1d', s: '#ffffff', ap: '#ffffff', as: '#7f1d1d' },

  // ================= GERMANY (TIERS 1-4) =================
  { id: 'ger_bayern', name: 'Bayern Munich', nameAr: 'بايرن ميونخ', shortName: 'BAY', country: 'GER', leagueId: 'ger_1', tier: 1, rep: 94, budget: 260000, stadiumId: 'std_allianz', p: '#dc2626', s: '#ffffff', ap: '#111827', as: '#dc2626', form: '4-2-3-1', style: 'high_press' },
  { id: 'ger_dortmund', name: 'Borussia Dortmund', nameAr: 'بوروسيا دورتموند', shortName: 'BVB', country: 'GER', leagueId: 'ger_1', tier: 1, rep: 89, budget: 175000, stadiumId: 'std_signal_iduna', p: '#facc15', s: '#111827', ap: '#111827', as: '#facc15', form: '4-2-3-1', style: 'high_press' },
  { id: 'ger_leverkusen', name: 'Bayer Leverkusen', nameAr: 'باير ليفركوزن', shortName: 'B04', country: 'GER', leagueId: 'ger_1', tier: 1, rep: 90, budget: 165000, stadiumId: 'std_allianz', p: '#111827', s: '#dc2626', ap: '#ffffff', as: '#dc2626', pat: 'sash', form: '3-4-3', style: 'possession' },
  { id: 'ger_schalke', name: 'FC Schalke 04', nameAr: 'شالكه 04', shortName: 'S04', country: 'GER', leagueId: 'ger_2', tier: 2, rep: 74, budget: 30000, stadiumId: 'std_signal_iduna', p: '#1d4ed8', s: '#ffffff', ap: '#ffffff', as: '#1d4ed8' },
  { id: 'ger_1860', name: 'TSV 1860 Munich', nameAr: 'ميونخ 1860', shortName: 'M60', country: 'GER', leagueId: 'ger_3', tier: 3, rep: 63, budget: 7500, stadiumId: 'std_allianz', p: '#38bdf8', s: '#ffffff', ap: '#111827', as: '#facc15' },
  { id: 'ger_offenbach', name: 'Kickers Offenbach', nameAr: 'كيكرز أوفنباخ', shortName: 'OFC', country: 'GER', leagueId: 'ger_4', tier: 4, rep: 55, budget: 2500, stadiumId: 'std_signal_iduna', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626' },

  // ================= MOROCCO (TIERS 1-3) =================
  { id: 'mar_wydad', name: 'Wydad AC', nameAr: 'الوداد الرياضي', shortName: 'WAC', country: 'MAR', leagueId: 'mar_1', tier: 1, rep: 78, budget: 18000, stadiumId: 'std_mohammed_v', p: '#dc2626', s: '#ffffff', ap: '#ffffff', as: '#dc2626', form: '4-3-3', style: 'high_press' },
  { id: 'mar_raja', name: 'Raja CA', nameAr: 'الرجاء الرياضي', shortName: 'RCA', country: 'MAR', leagueId: 'mar_1', tier: 1, rep: 79, budget: 19000, stadiumId: 'std_mohammed_v', p: '#16a34a', s: '#ffffff', ap: '#111827', as: '#16a34a', form: '4-2-3-1', style: 'possession' },
  { id: 'mar_far', name: 'AS FAR Rabat', nameAr: 'الجيش الملكي', shortName: 'FAR', country: 'MAR', leagueId: 'mar_1', tier: 1, rep: 77, budget: 17000, stadiumId: 'std_mohammed_v', p: '#111827', s: '#dc2626', ap: '#ffffff', as: '#16a34a', pat: 'hoops' },
  { id: 'mar_berkane', name: 'RS Berkane', nameAr: 'نهضة بركان', shortName: 'RSB', country: 'MAR', leagueId: 'mar_1', tier: 1, rep: 75, budget: 14000, stadiumId: 'std_mohammed_v', p: '#ea580c', s: '#111827', ap: '#ffffff', as: '#ea580c' },
  { id: 'mar_kacm', name: 'KACM Marrakech', nameAr: 'الكوكب المراكشي', shortName: 'KAC', country: 'MAR', leagueId: 'mar_2', tier: 2, rep: 62, budget: 4500, stadiumId: 'std_mohammed_v', p: '#b91c1c', s: '#ffffff', ap: '#ffffff', as: '#b91c1c' },
  { id: 'mar_kenitra', name: 'KAC Kénitra', nameAr: 'النادي القنيطري', shortName: 'KEN', country: 'MAR', leagueId: 'mar_3', tier: 3, rep: 55, budget: 2000, stadiumId: 'std_mohammed_v', p: '#15803d', s: '#ffffff', ap: '#ffffff', as: '#15803d' },
];

export const INITIAL_CLUBS: Club[] = CLUB_SEEDS.map(makeClub);

// Star players for iconic clubs (plus auto-generated full 18-man squads for all clubs)
const STAR_PLAYERS: Array<{
  clubId: string;
  name: string;
  nameAr: string;
  pos: PositionCode;
  num: number;
  ovr: number;
  nat: CountryCode;
  skin: string;
  hair: string;
}> = [
  // Al Ahly
  { clubId: 'egy_ahly', name: 'Mohamed El Shenawy', nameAr: 'محمد الشناوي', pos: 'GK', num: 1, ovr: 82, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_ahly', name: 'Mohamed Abdelmonem', nameAr: 'ياسر إبراهيم', pos: 'CB', num: 6, ovr: 79, nat: 'EGY', skin: '#b57b45', hair: '#111827' },
  { clubId: 'egy_ahly', name: 'Emam Ashour', nameAr: 'إمام عاشور', pos: 'CM', num: 22, ovr: 82, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_ahly', name: 'Hussein El Shahat', nameAr: 'حسين الشحات', pos: 'RW', num: 14, ovr: 80, nat: 'EGY', skin: '#b57b45', hair: '#111827' },
  { clubId: 'egy_ahly', name: 'Wessam Abou Ali', nameAr: 'وسام أبو علي', pos: 'ST', num: 9, ovr: 82, nat: 'EGY', skin: '#e0ac69', hair: '#27272a' },
  // Zamalek
  { clubId: 'egy_zamalek', name: 'Mohamed Awad', nameAr: 'محمد عواد', pos: 'GK', num: 1, ovr: 78, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_zamalek', name: 'Ahmed Sayed Zizo', nameAr: 'أحمد سيد زيزو', pos: 'RW', num: 25, ovr: 83, nat: 'EGY', skin: '#e0ac69', hair: '#1c1917' },
  { clubId: 'egy_zamalek', name: 'Abdallah El Said', nameAr: 'عبد الله السعيد', pos: 'CAM', num: 19, ovr: 79, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_zamalek', name: 'Seifeddine Jaziri', nameAr: 'سيف الدين الجزيري', pos: 'ST', num: 30, ovr: 78, nat: 'EGY', skin: '#b57b45', hair: '#111827' },
  // Pyramids
  { clubId: 'egy_pyramids', name: 'Ahmed El Shenawy', nameAr: 'أحمد الشناوي', pos: 'GK', num: 1, ovr: 79, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_pyramids', name: 'Mostafa Fathi', nameAr: 'مصطفى فتحي', pos: 'RW', num: 11, ovr: 80, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'egy_pyramids', name: 'Fiston Mayele', nameAr: 'فيستون ماييلي', pos: 'ST', num: 9, ovr: 81, nat: 'EGY', skin: '#6b4226', hair: '#111827' },
  // Saudi Giants
  { clubId: 'ksa_hilal', name: 'Yassine Bounou', nameAr: 'ياسين بونو', pos: 'GK', num: 37, ovr: 86, nat: 'MAR', skin: '#e0ac69', hair: '#27272a' },
  { clubId: 'ksa_hilal', name: 'Salem Al Dawsari', nameAr: 'سالم الدوسري', pos: 'LW', num: 29, ovr: 84, nat: 'KSA', skin: '#c68642', hair: '#111827' },
  { clubId: 'ksa_hilal', name: 'Aleksandar Mitrovic', nameAr: 'ألكسندر ميتروفيتش', pos: 'ST', num: 9, ovr: 86, nat: 'KSA', skin: '#f1c27d', hair: '#111827' },
  { clubId: 'ksa_nassr', name: 'Cristiano Ronaldo', nameAr: 'كريستيانو رونالدو', pos: 'ST', num: 7, ovr: 88, nat: 'KSA', skin: '#e0ac69', hair: '#111827' },
  { clubId: 'ksa_nassr', name: 'Sadio Mané', nameAr: 'ساديو ماني', pos: 'LW', num: 10, ovr: 85, nat: 'KSA', skin: '#5a3825', hair: '#111827' },
  { clubId: 'ksa_ittihad', name: 'Karim Benzema', nameAr: 'كريم بنزيما', pos: 'ST', num: 9, ovr: 87, nat: 'KSA', skin: '#e0ac69', hair: '#111827' },
  { clubId: 'ksa_ahli', name: 'Riyad Mahrez', nameAr: 'رياض محرز', pos: 'RW', num: 7, ovr: 85, nat: 'KSA', skin: '#c68642', hair: '#111827' },
  // Liverpool / Man City / Real Madrid / Barca / Bayern
  { clubId: 'eng_liverpool', name: 'Mohamed Salah', nameAr: 'محمد صلاح', pos: 'RW', num: 11, ovr: 91, nat: 'EGY', skin: '#c68642', hair: '#111827' },
  { clubId: 'eng_liverpool', name: 'Virgil van Dijk', nameAr: 'فيرجيل فان دايك', pos: 'CB', num: 4, ovr: 90, nat: 'ENG', skin: '#b57b45', hair: '#111827' },
  { clubId: 'eng_mancity', name: 'Omar Marmoush', nameAr: 'عمر مرموش', pos: 'LW', num: 7, ovr: 86, nat: 'EGY', skin: '#e0ac69', hair: '#111827' },
  { clubId: 'eng_mancity', name: 'Erling Haaland', nameAr: 'إيرلينغ هالاند', pos: 'ST', num: 9, ovr: 92, nat: 'ENG', skin: '#f5d0b5', hair: '#eab308' },
  { clubId: 'esp_realmadrid', name: 'Kylian Mbappé', nameAr: 'كيليان مبابي', pos: 'ST', num: 9, ovr: 92, nat: 'ESP', skin: '#8d5524', hair: '#111827' },
  { clubId: 'esp_realmadrid', name: 'Vinícius Júnior', nameAr: 'فينيسيوس جونيور', pos: 'LW', num: 7, ovr: 91, nat: 'ESP', skin: '#6b4226', hair: '#111827' },
  { clubId: 'esp_realmadrid', name: 'Jude Bellingham', nameAr: 'جود بيلينغهام', pos: 'CAM', num: 5, ovr: 90, nat: 'ESP', skin: '#b57b45', hair: '#111827' },
  { clubId: 'esp_barcelona', name: 'Lamine Yamal', nameAr: 'لامين يامال', pos: 'RW', num: 19, ovr: 89, nat: 'ESP', skin: '#c68642', hair: '#111827' },
  { clubId: 'esp_barcelona', name: 'Pedri', nameAr: 'بيدري', pos: 'CM', num: 8, ovr: 88, nat: 'ESP', skin: '#f1c27d', hair: '#27272a' },
  { clubId: 'ger_bayern', name: 'Harry Kane', nameAr: 'هاري كين', pos: 'ST', num: 9, ovr: 90, nat: 'GER', skin: '#f5d0b5', hair: '#92400e' },
  { clubId: 'mar_raja', name: 'Anas Zniti', nameAr: 'أنس الزنيتي', pos: 'GK', num: 1, ovr: 76, nat: 'MAR', skin: '#e0ac69', hair: '#111827' },
  { clubId: 'mar_wydad', name: 'Yahya Jabrane', nameAr: 'يحيى جبران', pos: 'CDM', num: 5, ovr: 76, nat: 'MAR', skin: '#c68642', hair: '#111827' },
];

const ARABIC_FIRST = ['أحمد', 'محمد', 'محمود', 'عمر', 'كريم', 'مصطفى', 'طارق', 'يوسف', 'حسام', 'زياد', 'مروان', 'رامي', 'أشرف', 'وليد', 'خالد', 'إبراهيم'];
const ARABIC_LAST = ['حسن', 'فتحي', 'سعيد', 'عادل', 'سليمان', 'شريف', 'حمدي', 'توفيق', 'زكي', 'نبيل', 'عطية', 'صبحي', 'جمال', 'منصور', 'السيد', 'علي'];
const EN_FIRST = ['Ahmed', 'Mohamed', 'Mahmoud', 'Omar', 'Karim', 'Mostafa', 'Tarek', 'Youssef', 'Hossam', 'Ziad', 'Marwan', 'Ramy', 'Ashraf', 'Walid', 'Khaled', 'Ibrahim'];
const EN_LAST = ['Hassan', 'Fathi', 'Said', 'Adel', 'Soliman', 'Sherif', 'Hamdy', 'Tawfik', 'Zaki', 'Nabil', 'Attia', 'Sobhy', 'Gamal', 'Mansour', 'El Sayed', 'Ali'];

const EURO_FIRST = ['Lucas', 'Mateo', 'Liam', 'Noah', 'Julian', 'Marco', 'Lorenzo', 'Hugo', 'Daniel', 'Nico', 'Leon', 'Thomas', 'Oliver', 'Gabriel', 'Sandro', 'Felix'];
const EURO_LAST = ['Silva', 'Moreno', 'Müller', 'Rossi', 'Walker', 'Bauer', 'Costa', 'Esposito', 'Bennett', 'Schulz', 'Navarro', 'Conti', 'Clarke', 'Wagner', 'Ramos', 'Ricci'];

const SKIN_TONES = ['#f5d0b5', '#e0ac69', '#c68642', '#8d5524', '#6b4226'];
const HAIR_STYLES: Array<'short' | 'fade' | 'afro' | 'long' | 'bald' | 'mohawk'> = ['short', 'fade', 'fade', 'short', 'mohawk', 'afro'];
const BOOT_COLORS = ['#ef4444', '#facc15', '#38bdf8', '#10b981', '#ffffff', '#f97316'];

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function buildAttributes(ovr: number, pos: PositionCode, rand: () => number): PlayerAttributes {
  const j = (base: number) => Math.max(35, Math.min(99, Math.round(base + (rand() - 0.5) * 10)));
  const isFwd = pos === 'ST' || pos === 'LW' || pos === 'RW' || pos === 'CAM';
  const isDef = pos === 'CB' || pos === 'LB' || pos === 'RB' || pos === 'CDM';
  const isGk = pos === 'GK';
  return {
    pace: j(isGk ? ovr - 22 : isFwd ? ovr + 4 : ovr),
    shooting: j(isGk ? ovr - 30 : isFwd ? ovr + 4 : isDef ? ovr - 12 : ovr - 3),
    passing: j(pos === 'CM' || pos === 'CAM' ? ovr + 5 : ovr - 2),
    dribbling: j(isGk ? ovr - 28 : isFwd ? ovr + 3 : ovr - 2),
    physical: j(pos === 'CB' || pos === 'ST' ? ovr + 3 : ovr - 2),
    defending: j(isDef ? ovr + 5 : isGk ? ovr - 25 : isFwd ? ovr - 22 : ovr - 6),
    vision: j(pos === 'CAM' || pos === 'CM' ? ovr + 5 : ovr - 4),
    finishing: j(pos === 'ST' ? ovr + 6 : isFwd ? ovr + 2 : ovr - 14),
    stamina: j(ovr + 1),
    positioning: j(ovr + 2),
  };
}

const SQUAD_POSITIONS: PositionCode[] = [
  'GK', 'RB', 'CB', 'CB', 'LB', 'CDM', 'CM', 'CM', 'RW', 'ST', 'LW',
  'GK', 'CB', 'LB', 'CM', 'CAM', 'RW', 'ST',
];

export function generateSquadForClub(club: Club): Player[] {
  let seed = 0;
  for (let i = 0; i < club.id.length; i++) seed += club.id.charCodeAt(i) * (i + 7);
  const rand = seededRand(seed);
  const isArab = club.country === 'EGY' || club.country === 'KSA' || club.country === 'MAR';

  const stars = STAR_PLAYERS.filter((sp) => sp.clubId === club.id);
  const usedNumbers = new Set<number>(stars.map((s) => s.num));
  const players: Player[] = [];

  stars.forEach((sp, idx) => {
    const val = Math.round(Math.pow(Math.max(1, sp.ovr - 50), 2.3) * 8);
    players.push({
      id: `${club.id}_star_${idx}`,
      name: sp.name,
      nameAr: sp.nameAr,
      nationality: sp.nat,
      age: 24 + (idx % 7),
      position: sp.pos,
      preferredFoot: idx % 3 === 0 ? 'left' : 'right',
      jerseyNumber: sp.num,
      overall: sp.ovr,
      potential: Math.min(96, sp.ovr + 3),
      marketValue: val,
      salary: Math.max(500, Math.round(val * 0.65)),
      contractYears: 2 + (idx % 4),
      clubId: club.id,
      attributes: buildAttributes(sp.ovr, sp.pos, rand),
      appearance: {
        skinTone: sp.skin,
        hairStyle: HAIR_STYLES[idx % HAIR_STYLES.length],
        hairColor: sp.hair,
        bootColor: BOOT_COLORS[idx % BOOT_COLORS.length],
        heightCm: sp.pos === 'GK' ? 190 : 176 + (idx % 12),
        weightKg: 74 + (idx % 10),
        faceShape: 'athletic',
      },
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      yellowCards: 0,
      redCards: 0,
      injuredWeeks: 0,
      morale: 84,
    });
  });

  let numCursor = 1;
  SQUAD_POSITIONS.forEach((pos, idx) => {
    // Check if star already covers first XI slot
    if (idx < 11 && players.some((p) => p.position === pos && players.indexOf(p) < stars.length)) {
      const existing = players.find((p) => p.position === pos);
      if (existing && players.filter((p) => p.position === pos).length >= SQUAD_POSITIONS.slice(0, idx + 1).filter((x) => x === pos).length) {
        return;
      }
    }

    while (usedNumbers.has(numCursor)) numCursor++;
    const jersey = numCursor++;
    usedNumbers.add(jersey);

    const ovr = Math.max(42, Math.min(91, Math.round(club.overallRating + (idx < 11 ? 1 : -3) + (rand() - 0.5) * 6)));
    const firstIdx = Math.floor(rand() * 16);
    const lastIdx = Math.floor(rand() * 16);
    const name = isArab ? `${EN_FIRST[firstIdx]} ${EN_LAST[lastIdx]}` : `${EURO_FIRST[firstIdx]} ${EURO_LAST[lastIdx]}`;
    const nameAr = isArab ? `${ARABIC_FIRST[firstIdx]} ${ARABIC_LAST[lastIdx]}` : `${EURO_FIRST[firstIdx]} ${EURO_LAST[lastIdx]}`;
    const val = Math.round(Math.pow(Math.max(1, ovr - 45), 2.1) * 5);

    players.push({
      id: `${club.id}_p_${idx}`,
      name,
      nameAr,
      nationality: club.country,
      age: 19 + Math.floor(rand() * 14),
      position: pos,
      preferredFoot: rand() < 0.25 ? 'left' : 'right',
      jerseyNumber: jersey,
      overall: ovr,
      potential: Math.min(95, ovr + Math.floor(rand() * 8)),
      marketValue: val,
      salary: Math.max(250, Math.round(val * 0.55)),
      contractYears: 1 + Math.floor(rand() * 4),
      clubId: club.id,
      attributes: buildAttributes(ovr, pos, rand),
      appearance: {
        skinTone: isArab ? SKIN_TONES[1 + Math.floor(rand() * 2)] : SKIN_TONES[Math.floor(rand() * SKIN_TONES.length)],
        hairStyle: HAIR_STYLES[Math.floor(rand() * HAIR_STYLES.length)],
        hairColor: isArab ? '#111827' : rand() < 0.3 ? '#92400e' : '#111827',
        bootColor: BOOT_COLORS[Math.floor(rand() * BOOT_COLORS.length)],
        heightCm: pos === 'GK' ? 189 : 174 + Math.floor(rand() * 14),
        weightKg: 70 + Math.floor(rand() * 14),
        faceShape: 'oval',
      },
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      yellowCards: 0,
      redCards: 0,
      injuredWeeks: 0,
      morale: 76,
    });
  });

  return players.slice(0, 18);
}

// Runtime database store supporting user-added custom clubs & players
const CUSTOM_DB_KEY = 'ufc_custom_database_v1';

interface CustomDbPayload {
  clubs: Club[];
  players: Player[];
}

export function loadCustomDatabase(): CustomDbPayload {
  try {
    const raw = localStorage.getItem(CUSTOM_DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { clubs: [], players: [] };
}

export function saveCustomClub(club: Club) {
  const db = loadCustomDatabase();
  db.clubs = [...db.clubs.filter((c) => c.id !== club.id), club];
  localStorage.setItem(CUSTOM_DB_KEY, JSON.stringify(db));
}

export function saveCustomPlayer(player: Player) {
  const db = loadCustomDatabase();
  db.players = [...db.players.filter((p) => p.id !== player.id), player];
  localStorage.setItem(CUSTOM_DB_KEY, JSON.stringify(db));
}

export function getAllClubs(): Club[] {
  const custom = loadCustomDatabase();
  return [...INITIAL_CLUBS, ...custom.clubs];
}

export function getClubById(clubId: string): Club {
  return getAllClubs().find((c) => c.id === clubId) || INITIAL_CLUBS[0];
}

export function getStadiumById(stadiumId: string): Stadium {
  return STADIUMS.find((s) => s.id === stadiumId) || STADIUMS[0];
}

export function getLeagueById(leagueId: string): League {
  return LEAGUES.find((l) => l.id === leagueId) || LEAGUES[0];
}

export function getClubsByLeague(leagueId: string): Club[] {
  return getAllClubs().filter((c) => c.leagueId === leagueId);
}

const squadCache = new Map<string, Player[]>();

export function getClubSquad(clubId: string): Player[] {
  const custom = loadCustomDatabase();
  const customPlayers = custom.players.filter((p) => p.clubId === clubId);
  if (!squadCache.has(clubId)) {
    const club = getClubById(clubId);
    squadCache.set(clubId, generateSquadForClub(club));
  }
  return [...customPlayers, ...(squadCache.get(clubId) || [])];
}

export function getAllPlayers(): Player[] {
  const allClubs = getAllClubs();
  const list: Player[] = [];
  for (const club of allClubs) {
    list.push(...getClubSquad(club.id));
  }
  return list;
}
