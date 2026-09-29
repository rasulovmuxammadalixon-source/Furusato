// Central content + image registry for FURUSATO.
// Every image below is a real, licensed placeholder (Unsplash License —
// free to use, no attribution required). Swap the `src` values for the
// restaurant's own photography whenever it is ready; nothing else needs
// to change.

export const restaurant = {
  name: "FURUSATO",
  tagline: "Japanese Restaurant",
  description:
    "An expression of Japanese cuisine, crafted with intention.",
  phone: "+998 95 005 61 32",
  instagram: "@furusato_tashkent",
  address: "Niyozbek Yoʻli, 3rd Line, 6A, Yunusabad, Tashkent",
  mapUrl: "https://maps.google.com/?q=41.32320342,69.28559133",
  coordinates: { lat: 41.32320342, lng: 69.28559133 },
  hours: [
    { days: "Monday", time: "Closed" },
    { days: "Tuesday — Sunday (Lunch)", time: "12:00 — 15:00" },
    { days: "Tuesday — Sunday (Dinner)", time: "17:30 — 22:00" },
  ],
};

export const heroImage = {
  src: "https://images.unsplash.com/photo-1696449241254-11cf7f18ce32?auto=format&fit=crop&w=2400&q=80",
  alt: "The sushi counter at FURUSATO, chef working behind the bar",
};

export const introImage = {
  src: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=1400&q=80",
  alt: "Sushi arranged on a dark ceramic plate",
};

export const storyImage = {
  src: "https://images.unsplash.com/photo-1601351841251-766245326eee?auto=format&fit=crop&w=2000&q=80",
  alt: "Dining room at FURUSATO, pendant lighting over quiet tables",
};

export const experienceImage = {
  src: "https://images.unsplash.com/photo-1504416285472-eccf03dd31eb?auto=format&fit=crop&w=2400&q=80",
  alt: "Guests dining together at FURUSATO in the evening",
};

export const signatureDishes = [
  {
    id: "otoro",
    name: "Otoro Nigiri",
    description: "Fatty bluefin tuna, aged rice, a trace of wasabi.",
    price: "185 000",
    image:
      "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=80",
    alt: "An assortment of nigiri sushi",
  },
  {
    id: "hamachi",
    name: "Hamachi Sashimi",
    description: "Yellowtail, yuzu kosho, shiso.",
    price: "165 000",
    image:
      "https://images.unsplash.com/photo-1633478062482-790e3b5dd810?auto=format&fit=crop&w=1200&q=80",
    alt: "Sashimi and sushi on a black plate with chopsticks",
  },
  {
    id: "unagi-roll",
    name: "Unagi Roll",
    description: "Grilled eel, cucumber, house nitsume glaze.",
    price: "148 000",
    image:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=1200&q=80",
    alt: "Salmon and avocado sushi rolls on a wooden board",
  },
  {
    id: "wagyu-tataki",
    name: "Wagyu Tataki",
    description: "Seared A5 wagyu, ponzu, crisp garlic.",
    price: "220 000",
    image:
      "https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&w=1200&q=80",
    alt: "Sushi served on a wooden tray",
  },
  {
    id: "shoyu-ramen",
    name: "Shoyu Ramen",
    description: "Slow-built broth, chashu pork, ajitama egg.",
    price: "98 000",
    image:
      "https://images.unsplash.com/photo-1558220831-9ad8f955fb9b?auto=format&fit=crop&w=1200&q=80",
    alt: "Soup served in a white ceramic bowl",
  },
  {
    id: "matcha-mochi",
    name: "Matcha Mochi",
    description: "Ceremonial matcha, sweet red bean, rice flour.",
    price: "62 000",
    image:
      "https://images.unsplash.com/photo-1629684782790-385ed5adb497?auto=format&fit=crop&w=1200&q=80",
    alt: "A dessert served on a white ceramic plate",
  },
];

// Reservation time slots, grouped by service — mirrors FURUSATO's real
// lunch and dinner seatings (Tue–Sun; closed Mondays).
export const reservationTimeSlots = [
  {
    label: "Lunch",
    times: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30"],
  },
  {
    label: "Dinner",
    times: [
      "17:30",
      "18:00",
      "18:30",
      "19:00",
      "19:30",
      "20:00",
      "20:30",
      "21:00",
      "21:30",
    ],
  },
];

export const menuCategories = [
  {
    id: "sushi",
    label: "Sushi",
    items: [
      { id: "otoro-nigiri", name: "Otoro Nigiri", description: "Fatty bluefin tuna, aged rice.", price: "185 000", rating: 4.9, image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=80" },
      { id: "chutoro-nigiri", name: "Chutoro Nigiri", description: "Medium-fat tuna belly.", price: "150 000", rating: 4.7, image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=900&q=80" },
      { id: "hamachi-nigiri", name: "Hamachi Nigiri", description: "Yellowtail, yuzu kosho.", price: "95 000", rating: 4.6, image: "https://images.unsplash.com/photo-1667510293794-d3b02072d154?auto=format&fit=crop&w=900&q=80" },
      { id: "uni-nigiri", name: "Uni Nigiri", description: "Sea urchin, nori, shari rice.", price: "175 000", rating: 4.8, image: "https://images.unsplash.com/photo-1633478062482-790e3b5dd810?auto=format&fit=crop&w=900&q=80" },
      { id: "ebi-nigiri", name: "Ebi Nigiri", description: "Sweet shrimp, lightly torched.", price: "78 000", rating: 4.5, image: "https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    id: "rolls",
    label: "Rolls",
    items: [
      { id: "unagi-roll", name: "Unagi Roll", description: "Grilled eel, cucumber, nitsume glaze.", price: "148 000", rating: 4.8, image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=900&q=80" },
      { id: "spicy-tuna-roll", name: "Spicy Tuna Roll", description: "Bluefin tuna, scallion, chili oil.", price: "112 000", rating: 4.6, image: "https://images.unsplash.com/photo-1681270496598-13c5365730c8?auto=format&fit=crop&w=900&q=80" },
      { id: "softshell-crab-roll", name: "Soft Shell Crab Roll", description: "Tempura crab, avocado, tobiko.", price: "135 000", rating: 4.7, image: "https://images.unsplash.com/photo-1667510293794-d3b02072d154?auto=format&fit=crop&w=900&q=80" },
      { id: "vegetable-roll", name: "Vegetable Roll", description: "Shiitake, avocado, pickled daikon.", price: "82 000", rating: 4.4, image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    id: "sashimi",
    label: "Sashimi",
    items: [
      { id: "hamachi-sashimi", name: "Hamachi Sashimi", description: "Yellowtail, shiso, yuzu kosho.", price: "165 000", rating: 4.8, image: "https://images.unsplash.com/photo-1633478062482-790e3b5dd810?auto=format&fit=crop&w=900&q=80" },
      { id: "maguro-sashimi", name: "Maguro Sashimi", description: "Bluefin tuna, five pieces.", price: "175 000", rating: 4.9, image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=900&q=80" },
      { id: "tai-sashimi", name: "Tai Sashimi", description: "Sea bream, sudachi citrus.", price: "140 000", rating: 4.6, image: "https://images.unsplash.com/photo-1582450871972-ab5ca641643d?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    id: "hot",
    label: "Hot Dishes",
    items: [
      { id: "wagyu-tataki", name: "Wagyu Tataki", description: "Seared A5 wagyu, ponzu, garlic.", price: "220 000", rating: 4.9, image: "https://images.unsplash.com/photo-1633478062482-790e3b5dd810?auto=format&fit=crop&w=900&q=80" },
      { id: "shoyu-ramen", name: "Shoyu Ramen", description: "Chashu pork, ajitama egg.", price: "98 000", rating: 4.7, image: "https://images.unsplash.com/photo-1558220831-9ad8f955fb9b?auto=format&fit=crop&w=900&q=80" },
      { id: "miso-black-cod", name: "Miso Black Cod", description: "48-hour marinated, grilled.", price: "195 000", rating: 4.8, image: "https://images.unsplash.com/photo-1681270496598-13c5365730c8?auto=format&fit=crop&w=900&q=80" },
      { id: "agedashi-tofu", name: "Agedashi Tofu", description: "Silken tofu, dashi, bonito flake.", price: "58 000", rating: 4.4, image: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=900&q=80" },
    ],
  },
  {
    id: "desserts",
    label: "Desserts",
    items: [
      { id: "matcha-mochi", name: "Matcha Mochi", description: "Ceremonial matcha, red bean.", price: "62 000", rating: 4.7, image: "https://images.unsplash.com/photo-1629684782790-385ed5adb497?auto=format&fit=crop&w=900&q=80" },
      { id: "black-sesame-panna-cotta", name: "Black Sesame Panna Cotta", description: "Roasted sesame, honey.", price: "68 000", rating: 4.6, image: "https://images.unsplash.com/photo-1629684782790-385ed5adb497?auto=format&fit=crop&w=900&q=80&sat=-20" },
      { id: "yuzu-sorbet", name: "Yuzu Sorbet", description: "House-made, candied peel.", price: "48 000", rating: 4.5, image: "https://images.unsplash.com/photo-1629684782790-385ed5adb497?auto=format&fit=crop&w=900&q=80&sat=20" },
    ],
  },
  {
    id: "drinks",
    label: "Drinks",
    items: [
      { id: "junmai-daiginjo", name: "Junmai Daiginjo", description: "Cold sake, 180ml carafe.", price: "155 000", rating: 4.8, image: "https://images.unsplash.com/photo-1747171778590-3b6204f7fe87?auto=format&fit=crop&w=900&q=80" },
      { id: "yuzu-highball", name: "Yuzu Highball", description: "Shochu, soda, fresh yuzu.", price: "88 000", rating: 4.5, image: "https://images.unsplash.com/photo-1608060146923-7b8ab13e22bb?auto=format&fit=crop&w=900&q=80" },
      { id: "sencha", name: "Sencha", description: "Hand-steamed green tea, pot.", price: "42 000", rating: 4.4, image: "https://images.unsplash.com/photo-1601351841251-766245326eee?auto=format&fit=crop&w=900&q=80" },
    ],
  },
];

export const galleryImages = [
  {
    id: "gallery-1",
    src: "https://images.unsplash.com/photo-1601351841251-766245326eee?auto=format&fit=crop&w=1800&q=80",
    alt: "Dining room with pendant lighting",
    size: "large",
  },
  {
    id: "gallery-2",
    src: "https://images.unsplash.com/photo-1608060146923-7b8ab13e22bb?auto=format&fit=crop&w=1000&q=80",
    alt: "Guests seated at a table inside the restaurant",
    size: "small",
  },
  {
    id: "gallery-3",
    src: "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=1000&q=80",
    alt: "Sushi on a black ceramic plate",
    size: "small",
  },
  {
    id: "gallery-4",
    src: "https://images.unsplash.com/photo-1512132411229-c30391241dd8?auto=format&fit=crop&w=1200&q=80",
    alt: "Hand picking a vegetable garnish from a plate",
    size: "vertical",
  },
  {
    id: "gallery-5",
    src: "https://images.unsplash.com/photo-1681270496598-13c5365730c8?auto=format&fit=crop&w=2000&q=80",
    alt: "Chopsticks held over a plate of food",
    size: "wide",
  },
  {
    id: "gallery-6",
    src: "https://images.unsplash.com/photo-1538128844159-f08f41bfb169?auto=format&fit=crop&w=1000&q=80",
    alt: "Chef preparing food inside the kitchen",
    size: "small",
  },
  {
    id: "gallery-7",
    src: "https://images.unsplash.com/photo-1747171778590-3b6204f7fe87?auto=format&fit=crop&w=2000&q=80",
    alt: "The restaurant glowing softly after dark",
    size: "wide",
  },
];
