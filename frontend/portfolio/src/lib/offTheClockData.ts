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
  genre: string;
  tone: Tone;
  idea?: string;
};

export type BucketItem = {
  label: string;
};

export type TripStop = {
  name: string;
  photo: string;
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
  {
    name: "Muay Thai",
    place: "Add where",
    tag: "Art of eight limbs",
    tone: "amber",
    photo: "muay-thai",
    line: "Pads, clinch, and rounds that humble you fast. Add your gym or your first sparring story.",
  },
];

export const soloTrip = {
  title: "1 person, 1 country",
  kicker: "Solo in China, 2026",
  stops: [
    { name: "Hangzhou", photo: "hangzhou" },
    { name: "Zhangjiajie", photo: "zhangjiajie" },
    { name: "Yunnan", photo: "yunnan" },
  ] satisfies TripStop[],
  facts: ["14 days", "~RM11k", "Bullet train, flight, metro"],
  story: "I wanted to know how I'd feel travelling alone, so I put myself somewhere uncomfortable on purpose. The biggest reward wasn't a place, it was the strangers. Yubeng topped it all, my first snow, a whole mountain covered in it, and roads I still can't believe I walked.",
  lessons: [
    "You don't need the whole itinerary. A rough course is enough.",
    "Leave room for the unexpected. Pack every hour and you walk past the view you should have stopped for.",
    "Your feed shows you what fits your algorithm. I met Chinese people open to talking politics and Russians who despise their own country. Neither shows up online, so I believe what I've experienced, not what I've been shown.",
  ],
};

export const reading = {
  now: { title: "The Power of Noticing", author: "Max H. Bazerman", genre: "Psychology", tone: "green" } satisfies Book,
  themes: ["Psychology", "Human behaviour", "Self improvement"],
  shelf: [
    { title: "Book title", author: "Author", genre: "Genre", tone: "amber", idea: "The one idea that changed how you act." },
    { title: "Book title", author: "Author", genre: "Genre", tone: "sky", idea: "The one idea that changed how you act." },
    { title: "Book title", author: "Author", genre: "Genre", tone: "pink", idea: "The one idea that changed how you act." },
  ] satisfies Book[],
};

export const bucketList: BucketItem[] = [
  { label: "Make jewellery at a workshop" },
  { label: "Add your next one" },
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
