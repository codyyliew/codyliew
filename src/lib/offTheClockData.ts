export type Tone = "green" | "amber" | "sky" | "pink";

export type Adventure = {
  name: string;
  place: string;
  tag: string;
  tone: Tone;
  photo: string;
  line: string;
};

export type Book = {
  title: string;
  author: string;
  tone: Tone;
  idea: string;
};

export type BucketItem = {
  label: string;
  done: boolean;
};

export type GalleryShot = {
  photo: string;
  caption: string;
};

export const pieces: { label: string; tone: Tone }[] = [
  { label: "Summit chaser", tone: "green" },
  { label: "Coffee first", tone: "amber" },
  { label: "Bouldering", tone: "sky" },
  { label: "Psychology nerd", tone: "pink" },
  { label: "Boardgame brain", tone: "green" },
  { label: "Long-term investor", tone: "amber" },
  { label: "Nature over city", tone: "sky" },
  { label: "Solo traveller", tone: "pink" },
  { label: "Jewellery-curious", tone: "green" },
];

export const outdoors: Adventure[] = [
  {
    name: "Mount Kinabalu",
    place: "Sabah, Malaysia",
    tag: "Summit",
    tone: "green",
    photo: "kinabalu",
    line: "Where the air gets thin and the legs get honest. Add your summit story.",
  },
  {
    name: "Yubeng Village",
    place: "Yunnan, China",
    tag: "6-hr trek",
    tone: "sky",
    photo: "yubeng",
    line: "No roads in. Six hours on foot to a village at the edge of the map.",
  },
  {
    name: "Via ferrata",
    place: "Add where",
    tag: "Cliffside",
    tone: "amber",
    photo: "via-ferrata",
    line: "Steel cable, a rock face, and nowhere to go but up. Add the moment it got real.",
  },
  {
    name: "Bungee jump",
    place: "Add where",
    tag: "Free fall",
    tone: "pink",
    photo: "bungee",
    line: "The step off is the hard part. Add what went through your head.",
  },
  {
    name: "Bouldering",
    place: "Weekly habit",
    tag: "Problem solving",
    tone: "green",
    photo: "bouldering",
    line: "Chess, but with your whole body. Add your hardest grade or favourite gym.",
  },
];

export const soloTrip = {
  title: "One person. One country. No plan B.",
  kicker: "Solo in China, 2026",
  photo: "china-solo",
  story: "Add the story: why you went alone, the wrong turn that turned into the best day, the moment you felt most far from home.",
  lessons: [
    "Lesson one: add it",
    "Lesson two: add it",
    "Lesson three: add it",
  ],
};

export const reading = {
  now: "Add what you're reading now",
  themes: ["Psychology", "Human behaviour", "Self improvement"],
  shelf: [
    { title: "Book title", author: "Author", tone: "amber", idea: "The one idea that changed how you act." },
    { title: "Book title", author: "Author", tone: "sky", idea: "The one idea that changed how you act." },
    { title: "Book title", author: "Author", tone: "pink", idea: "The one idea that changed how you act." },
  ] satisfies Book[],
};

export const mindGames = [
  {
    name: "Investing",
    hook: "Patience is a position.",
    note: "Add your approach in two lines: how you think about risk and time.",
    tone: "green",
  },
  {
    name: "Boardgames",
    hook: "Brain on, phone off.",
    note: "Add your top 3: the ones where planning three turns ahead wins.",
    tone: "sky",
  },
] satisfies { name: string; hook: string; note: string; tone: Tone }[];

export const coffee = {
  hook: "Nothing happens before coffee.",
  order: "Add your usual order",
  spot: "Add a favourite spot or brew method",
};

export const bucketList: BucketItem[] = [
  { label: "Summit Mount Kinabalu", done: true },
  { label: "Hike Yubeng Village", done: true },
  { label: "Bungee jump", done: true },
  { label: "Via ferrata", done: true },
  { label: "Travel solo in China", done: true },
  { label: "Make jewellery at a workshop", done: false },
  { label: "Add your next one", done: false },
];

export const gallery: GalleryShot[] = [
  { photo: "gallery-1", caption: "Add a caption" },
  { photo: "gallery-2", caption: "Add a caption" },
  { photo: "gallery-3", caption: "Add a caption" },
  { photo: "gallery-4", caption: "Add a caption" },
  { photo: "gallery-5", caption: "Add a caption" },
  { photo: "gallery-6", caption: "Add a caption" },
];

export const visited: { code: string; note?: string }[] = [
  { code: "MYS", note: "Home. Mount Kinabalu." },
  { code: "CHN", note: "Yubeng, and the 2026 solo trip." },
  { code: "JPN" },
  { code: "KOR" },
  { code: "TWN" },
  { code: "IND" },
  { code: "THA" },
  { code: "GBR" },
  { code: "HKG" },
];
