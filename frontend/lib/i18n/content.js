// Locale versions of content that guests actually read — dish names,
// descriptions, and opening-hours labels.
//
// Design: `menuCategories` in lib/data.js is the single source of truth
// for id, price, image and rating (and English name/description, since
// that's also what admins edit in /admin/menu). RU and JA below only
// supply a translated name/description per item id; mergeLocale() merges
// them onto the English base so price/image/rating can never drift out
// of sync between languages.
//
// Note: this only covers the *default* menu. Items added later through
// the admin panel (/admin/menu) have no id in these override maps, so
// mergeLocale() just leaves them in English — see lib/api.js.

import { menuCategories as menuCategoriesEn, signatureDishes as signatureDishesEn } from "../data";

function mergeLocale(categoriesEn, overridesByCategory) {
  return categoriesEn.map((cat) => {
    const overrides = overridesByCategory[cat.id] || {};
    return {
      ...cat,
      label: overrides.__label || cat.label,
      items: cat.items.map((item) => ({
        ...item,
        ...(overrides[item.id] || {}),
      })),
    };
  });
}

const ruOverrides = {
  sushi: {
    __label: "Суши",
    "otoro-nigiri": { name: "Нигири Оторо", description: "Жирный тунец, выдержанный рис." },
    "chutoro-nigiri": { name: "Нигири Чуторо", description: "Тунец средней жирности." },
    "hamachi-nigiri": { name: "Нигири Хамачи", description: "Желтохвост, юдзу-кошо." },
    "uni-nigiri": { name: "Нигири Уни", description: "Морской ёж, нори, рис сяри." },
    "ebi-nigiri": { name: "Нигири Эби", description: "Сладкая креветка, слегка обожжённая." },
  },
  rolls: {
    __label: "Роллы",
    "unagi-roll": { name: "Ролл Унаги", description: "Угорь на гриле, огурец, соус нидумэ." },
    "spicy-tuna-roll": { name: "Спайси тунец ролл", description: "Тунец, зелёный лук, чили-масло." },
    "softshell-crab-roll": { name: "Ролл с мягкопанцирным крабом", description: "Краб темпура, авокадо, тобико." },
    "vegetable-roll": { name: "Овощной ролл", description: "Шиитаке, авокадо, маринованный дайкон." },
  },
  sashimi: {
    __label: "Сашими",
    "hamachi-sashimi": { name: "Сашими Хамачи", description: "Желтохвост, шисо, юдзу-кошо." },
    "maguro-sashimi": { name: "Сашими Магуро", description: "Тунец, пять кусочков." },
    "tai-sashimi": { name: "Сашими Тай", description: "Морской лещ, судати." },
  },
  hot: {
    __label: "Горячие блюда",
    "wagyu-tataki": { name: "Татаки из вагю", description: "Обжаренная вагю А5, понзу, чеснок." },
    "shoyu-ramen": { name: "Рамен Сёю", description: "Свинина чашу, яйцо адзитама." },
    "miso-black-cod": { name: "Чёрная треска мисо", description: "Маринована 48 часов, на гриле." },
    "agedashi-tofu": { name: "Тофу Агедаши", description: "Нежный тофу, даси, хлопья бонито." },
  },
  desserts: {
    __label: "Десерты",
    "matcha-mochi": { name: "Моти с матча", description: "Церемониальная матча, сладкая фасоль." },
    "black-sesame-panna-cotta": { name: "Панна-котта с чёрным кунжутом", description: "Обжаренный кунжут, мёд." },
    "yuzu-sorbet": { name: "Юдзу сорбет", description: "Домашний, с цукатами из цедры." },
  },
  drinks: {
    __label: "Напитки",
    "junmai-daiginjo": { name: "Дзюммай Дайгинджо", description: "Холодное сакэ, графин 180 мл." },
    "yuzu-highball": { name: "Хайбол с юдзу", description: "Сётю, содовая, свежий юдзу." },
    "sencha": { name: "Сенча", description: "Зелёный чай ручной обработки, чайник." },
  },
};

const jaOverrides = {
  sushi: {
    __label: "寿司",
    "otoro-nigiri": { name: "大トロ握り", description: "脂の乗った本鮪、熟成シャリ。" },
    "chutoro-nigiri": { name: "中トロ握り", description: "中程度に脂の乗った鮪の腹身。" },
    "hamachi-nigiri": { name: "ハマチ握り", description: "ハマチ、柚子胡椒。" },
    "uni-nigiri": { name: "雲丹握り", description: "雲丹、海苔、シャリ。" },
    "ebi-nigiri": { name: "海老握り", description: "甘海老、軽く炙り。" },
  },
  rolls: {
    __label: "巻き寿司",
    "unagi-roll": { name: "うなぎ巻き", description: "炭火焼うなぎ、胡瓜、自家製煮詰めダレ。" },
    "spicy-tuna-roll": { name: "スパイシーツナ巻き", description: "鮪、青葱、チリオイル。" },
    "softshell-crab-roll": { name: "ソフトシェルクラブ巻き", description: "天ぷらガニ、アボカド、とびこ。" },
    "vegetable-roll": { name: "野菜巻き", description: "椎茸、アボカド、大根の漬物。" },
  },
  sashimi: {
    __label: "刺身",
    "hamachi-sashimi": { name: "ハマチ刺身", description: "ハマチ、紫蘇、柚子胡椒。" },
    "maguro-sashimi": { name: "鮪刺身", description: "本鮪、五切れ。" },
    "tai-sashimi": { name: "鯛刺身", description: "鯛、酢橘。" },
  },
  hot: {
    __label: "温かい料理",
    "wagyu-tataki": { name: "和牛タタキ", description: "A5和牛の炙り、ポン酢、にんにく。" },
    "shoyu-ramen": { name: "醤油ラーメン", description: "チャーシュー、味玉。" },
    "miso-black-cod": { name: "銀鱈の味噌焼き", description: "48時間漬け込み、炭火焼き。" },
    "agedashi-tofu": { name: "揚げ出し豆腐", description: "絹豆腐、出汁、鰹節。" },
  },
  desserts: {
    __label: "デザート",
    "matcha-mochi": { name: "抹茶餅", description: "献立用抹茶、餡、米粉。" },
    "black-sesame-panna-cotta": { name: "黒胡麻パンナコッタ", description: "焙煎胡麻、蜂蜜。" },
    "yuzu-sorbet": { name: "柚子シャーベット", description: "自家製、柚子の砂糖漬け添え。" },
  },
  drinks: {
    __label: "お飲み物",
    "junmai-daiginjo": { name: "純米大吟醸", description: "冷酒、180ml徳利。" },
    "yuzu-highball": { name: "柚子ハイボール", description: "焼酎、ソーダ、生柚子。" },
    "sencha": { name: "煎茶", description: "手蒸し緑茶、急須にて。" },
  },
};

export const menuCategoriesByLocale = {
  en: menuCategoriesEn,
  ru: mergeLocale(menuCategoriesEn, ruOverrides),
  ja: mergeLocale(menuCategoriesEn, jaOverrides),
};

export const signatureDishesByLocale = {
  en: signatureDishesEn,

  ru: [
    { ...signatureDishesEn[0], name: "Нигири Оторо", description: "Жирный тунец, выдержанный рис, капля васаби." },
    { ...signatureDishesEn[1], name: "Сашими Хамачи", description: "Желтохвост, юдзу-кошо, шисо." },
    { ...signatureDishesEn[2], name: "Ролл Унаги", description: "Угорь на гриле, огурец, фирменный соус нидумэ." },
    { ...signatureDishesEn[3], name: "Татаки из вагю", description: "Обжаренная вагю А5, понзу, хрустящий чеснок." },
    { ...signatureDishesEn[4], name: "Рамен Сёю", description: "Насыщенный бульон, свинина чашу, яйцо адзитама." },
    { ...signatureDishesEn[5], name: "Моти с матча", description: "Церемониальная матча, сладкая красная фасоль, рисовая мука." },
  ],

  ja: [
    { ...signatureDishesEn[0], name: "大トロ握り", description: "脂の乗った本鮪の大トロ、熟成シャリ、微かな山葵。" },
    { ...signatureDishesEn[1], name: "ハマチ刺身", description: "ハマチ、柚子胡椒、紫蘇。" },
    { ...signatureDishesEn[2], name: "うなぎ巻き", description: "炭火焼うなぎ、胡瓜、自家製煮詰めダレ。" },
    { ...signatureDishesEn[3], name: "和牛タタキ", description: "A5和牛の炙り、ポン酢、香ばしいにんにく。" },
    { ...signatureDishesEn[4], name: "醤油ラーメン", description: "じっくり炊いたスープ、チャーシュー、味玉。" },
    { ...signatureDishesEn[5], name: "抹茶餅", description: "献立用抹茶、甘い餡、米粉。" },
  ],
};

// restaurant.hours from lib/data.js, translated. Address, phone, map and
// Instagram stay identical across locales — a physical address is safest
// left unchanged so it still matches what a taxi driver or maps app expects.
export const hoursByLocale = {
  en: [
    { days: "Monday", time: "Closed" },
    { days: "Tuesday — Sunday (Lunch)", time: "12:00 — 15:00" },
    { days: "Tuesday — Sunday (Dinner)", time: "17:30 — 22:00" },
  ],
  ru: [
    { days: "Понедельник", time: "Выходной" },
    { days: "Вторник — Воскресенье (обед)", time: "12:00 — 15:00" },
    { days: "Вторник — Воскресенье (ужин)", time: "17:30 — 22:00" },
  ],
  ja: [
    { days: "月曜日", time: "定休日" },
    { days: "火曜日〜日曜日（ランチ）", time: "12:00〜15:00" },
    { days: "火曜日〜日曜日（ディナー）", time: "17:30〜22:00" },
  ],
};
