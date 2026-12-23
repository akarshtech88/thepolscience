export interface PublicAnswerQuestion {
  id: string;
  track: "psir" | "gs2";
  topicId: string;
  questionText: string;
  paper: string;
  maxMarks: number;
  wordLimit: number;
}

export interface PublicAnswerTopic {
  id: string;
  track: "psir" | "gs2";
  label: string;
  sortOrder: number;
  questions: PublicAnswerQuestion[];
}

export interface PublicDailyScheduleItem {
  id: string;
  programme: string;
  date: string; // YYYY-MM-DD (Asia/Kolkata)
  qNo: string;
  videoUrl: string | null;
  mentorNote: string | null;
  question: PublicAnswerQuestion;
}

export interface PublicPackItem {
  id: string;
  name: string;
  kind: "pay_per_question" | "daily_programme" | "notes";
  description: string | null;
  priceInr: number;
  questionCount: number;
  validityDays: number;
  programmeStart: string | null;
  programmeEnd: string | null;
  badge: string | null;
  sortOrder: number;
}

export interface ActiveUserPackSummary {
  id: string;
  packName: string;
  kind: "pay_per_question" | "daily_programme" | "notes";
  questionsRemaining: number;
  questionsTotal: number;
  expiresAt: string | null;
}

export interface EvaluationResult {
  score: number;
  maxMarks: number;
  band: string;
  wordCount: number;
  dimensions: {
    label: string;
    score: number;
    max: number;
    note: string;
  }[];
  matchedThinkers: string[];
  suggestedThinkers: string[];
  marginNotes: {
    type: "strength" | "gap" | "tip";
    section: string;
    comment: string;
  }[];
  topperBenchmark: {
    topperHighlight: string;
    modelStructure: string[];
  };
  poweredBy: "gemini" | "rubric-engine";
}

export interface AiPolScienceHubContent {
  eyebrow: string;
  heading: string;
  description: string;
  dailyBadge: string;
  dailyTitle: string;
  dailyDescription: string;
  dailyBatchLabel: string;
  dailyBatchDates: string;
  dailyCtaLabel: string;
  coverageBadge: string;
  coverageTitle: string;
  coverageDescription: string;
  coverageBullet1: string;
  coverageBullet2: string;
  coverageCtaLabel: string;
  gsBadge: string;
  gsTitle: string;
  gsDescription: string;
  gsBullet1: string;
  gsBullet2: string;
  gsCtaLabel: string;
}
