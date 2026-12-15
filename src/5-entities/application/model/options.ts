/**
 * Ponuđeni odgovori. Tekst je na ćirilici (latinica se pravi preslovljavanjem),
 * a redosled i nazivi u PDF-u prate Пријавни формулар.
 */

/** Primarna oblast: [tekst u formi, tekst u formularu]. */
export const THEMES = [
  ["Уређење јавног простора", "Унапређење јавног простора"],
  ["Екологија", "Екологија"],
  ["Култура и уметност", "Култура и уметност"],
  ["Образовање", "Образовање"],
  ["Спорт", "Спорт"],
  ["Нешто друго", "Друго"],
] as const;

/** Ikonice oblasti (24×24, linija). */
export const THEME_ICONS: Record<string, string> = {
  "Уређење јавног простора": "M3 12h18M5 12v7M19 12v7M4 8h16M8 8V5M16 8V5",
  Екологија: "M5 19c8 0 14-6 14-15C10 4 5 9 5 15zM5 19l7-7",
  "Култура и уметност":
    "M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.6 0-1.2-1-1.4-1-2.4 0-.8.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5zM7.5 11h.01M10 7h.01M15 7.5h.01",
  Образовање: "M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4zM20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z",
  Спорт: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18zM3.5 9.5h17M3.5 14.5h17M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18",
  "Нешто друго": "M12 5v14M5 12h14",
};

/** Najveća gradska naselja i sela: brzi izbor jednim klikom. */
export const POPULAR_PLACES = [
  "Центар",
  "Аеродром",
  "Станово",
  "Ердоглија",
  "Бресница",
  "Вашариште",
  "Ердеч",
  "Пивара",
  "Сушица",
  "Илина вода",
  "Шумарице",
  "Бубањ",
  "Грошница",
  "Маршић",
] as const;

/** Sva naselja i sela za predloge dok se kuca (ostala se mogu upisati ručno). */
export const ALL_PLACES = [
  ...POPULAR_PLACES,
  "Багремар",
  "Белошевац",
  "Велики парк",
  "Виногради",
  "Денино брдо",
  "Кошутњак",
  "Мала Ваге",
  "Метино брдо",
  "Палилуле",
  "Петровац",
  "Теферич",
  "Ботуње",
  "Букоровац",
  "Десимировац",
  "Добрача",
  "Драча",
  "Ђурисело",
  "Јовановац",
  "Корићани",
  "Корман",
  "Лужнице",
  "Мечковац",
  "Опорница",
  "Пајазитово",
  "Ресник",
  "Цветојевац",
  "Шљивовац",
] as const;

export const TARGET_GROUPS = ["Деца", "Млади", "Старији", "Породице", "Комшије", "Особе са инвалидитетом", "Животиње"] as const;

export const INVOLVE = [
  "Питаћемо их шта им треба",
  "Позваћемо их да раде са нама",
  "Акција или журка",
  "Плакати и летци",
  "Друштвене мреже",
] as const;

/** Oblik organizovanja: [tekst u formi, tekst u formularu]. */
export const FORMS = [
  ["Неформална група (бар 3 особе)", "Неформална група од најмање 3 особе"],
  ["Удружење грађана", "Удружење грађана"],
] as const;

export const ASSOCIATION = FORMS[1][0];

export const DURATIONS = [
  ["Тек смо почели", "Тек основани"],
  ["Мање од годину", "Мање од годину дана"],
  ["Од 1 до 5 година", "Од 1 до 5 година"],
  ["Од 5 до 10 година", "Од 5 до 10 година"],
] as const;

export const DECISIONS = ["Сви се заједно договоримо", "Гласамо", "Неко води, остали помажу"] as const;

export const HEARD = [
  ["Неко нам је препоручио", "Препорука"],
  ["Интернет и друштвене мреже", "Интернет / друштвене мреже"],
  ["ТВ, радио или новине", "Медији"],
  ["Нешто друго", "Друго"],
] as const;

/** Projekat traje najviše 7 meseci i završava se do 31. avgusta 2027. */
export const MONTHS = ["Фебруар", "Март", "Април", "Мај", "Јун", "Јул", "Август"] as const;

/** Vrste troškova (boja kartice u formi). */
export const COST_KINDS = ["Материјал", "Алат", "Штампа", "Превоз", "Храна и пиће", "Услуга", "Нешто друго"] as const;

/** Član tima. ADULT je uslov konkursa (bar jedan punoletan). */
export const AGES = ["До 15", "15–17", "18+"] as const;
export const ADULT = AGES[2];
export const GENDERS = ["Женски", "Мушки", "Не желим да кажем"] as const;
export const JOB_KINDS = ["Ученик/ца", "Студент/киња", "Запослен/а", "Пензионер/ка", "Нешто друго"] as const;

export const MAX_MEMBERS = 20;

export const MAX_BUDGET_ROWS = 10;
