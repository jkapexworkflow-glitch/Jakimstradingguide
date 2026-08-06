import raw from "@/data/apex.json";

export interface ApexVideo {
  title: string;
  url: string;
  channel: string;
  duration?: string;
  why?: string;
  reinforces?: string;
  sourcingNote?: string;
}

export interface ApexWorkbook {
  objectives: string[];
  takeaways: string[];
  mistakes: string[];
  questions: string[];
  exercises: string[];
  journal: string;
  chart: string;
}

export interface ApexBook {
  id: string;
  num: number;
  title: string;
  author: string;
  year: string;
  tier: string;
  tierKey: string;
  tierLabel: string;
  difficulty: string;
  primaryTopic: string;
  readingTime: string;
  whyMatters: string;
  coreLessons: string[];
  institutionalRelevance: string;
  strengths: string;
  weaknesses: string;
  whoShouldRead: string;
  keyConcepts: string[];
  practicalApplication: string;
  tgRelationship?: string;
  videos: ApexVideo[];
  workbook: ApexWorkbook;
  optional: boolean;
  topics: string[];
}

export interface ApexTopic {
  slug: string;
  name: string;
  icon: string;
  intro: string;
}

export interface ApexTier {
  tier: string;
  label: string;
  prereq: string;
  gained: string;
  bookNums: number[];
}

export interface ApexScheduleMonth {
  month: number;
  focus: string;
  books: string;
  milestone: string;
}

interface ApexData {
  books: ApexBook[];
  topics: ApexTopic[];
  roadmap: ApexTier[];
  videoOrder: { ep: string; label: string }[];
  schedule: ApexScheduleMonth[];
  sourcingDisclosure: { title: string; paragraphs: string[] };
  bibliographyVideos: string[];
}

const data = raw as unknown as ApexData;

export const books = data.books;
export const topics = data.topics;
export const roadmap = data.roadmap;
export const videoOrder = data.videoOrder;
export const schedule = data.schedule;
export const sourcingDisclosure = data.sourcingDisclosure;
export const bibliographyVideos = data.bibliographyVideos;

export const getBook = (id: string) => books.find((b) => b.id === id);
export const getBookByNum = (num: number) => books.find((b) => b.num === num);
export const getTopic = (slug: string) => topics.find((t) => t.slug === slug);
export const booksForTopic = (slug: string) => books.filter((b) => b.topics.includes(slug));

export interface FlatVideo extends ApexVideo {
  bookId: string;
  bookTitle: string;
  bookNum: number;
  tierKey: string;
}

export const allVideos: FlatVideo[] = books.flatMap((b) =>
  b.videos.map((v) => ({
    ...v,
    bookId: b.id,
    bookTitle: b.title,
    bookNum: b.num,
    tierKey: b.tierKey,
  })),
);

export const channels = Array.from(new Set(allVideos.map((v) => v.channel))).sort();

export function youtubeId(url: string): string | null {
  const m =
    url.match(/[?&]v=([\w-]{6,})/) ??
    url.match(/youtu\.be\/([\w-]{6,})/) ??
    url.match(/embed\/([\w-]{6,})/);
  return m ? (m[1] ?? null) : null;
}

export const tierMeta: Record<string, { label: string; text: string; dot: string; order: number }> =
  {
    FOUNDATION: {
      label: "Foundation",
      text: "text-tier-foundation",
      dot: "bg-tier-foundation",
      order: 1,
    },
    INTERMEDIATE: {
      label: "Intermediate",
      text: "text-tier-intermediate",
      dot: "bg-tier-intermediate",
      order: 2,
    },
    ADVANCED: { label: "Advanced", text: "text-tier-advanced", dot: "bg-tier-advanced", order: 3 },
    MASTERY: { label: "Mastery", text: "text-tier-mastery", dot: "bg-tier-mastery", order: 4 },
  };

export const tierOf = (key: string) =>
  tierMeta[key] ?? { label: key, text: "text-muted-foreground", dot: "bg-muted", order: 9 };

export const totalObjectives = books.reduce((n, b) => n + b.workbook.objectives.length, 0);
