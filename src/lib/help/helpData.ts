export interface HelpStepItem {
  step: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  requiresAuthModal?: boolean;
}

export interface HelpFaqItem {
  id: string;
  q: string;
  a: string;
}

export interface HelpTopicGroup {
  key: string;
  label: string;
  faqs: HelpFaqItem[];
}

export interface HelpSupportContent {
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  commonSearches: string[];
  firstSessionTitle: string;
  firstSessionSubtitle: string;
  firstSessionSteps: HelpStepItem[];
  topics: HelpTopicGroup[];
  contactEmail: string;
  queryTopics: string[];
}

export const helpSupportData: HelpSupportContent = {
  title: "Help & Support",
  subtitle:
    "How each part of PolScience works, what to do in your first session, and answers to the questions UPSC aspirants ask most.",
  searchPlaceholder: "Search help, e.g. upload answer, scoring, current tracker",
  commonSearches: [
    "Uploading an answer",
    "How scoring works",
    "Current Tracker",
    "Signing in",
    "Study Desk",
  ],
  firstSessionTitle: "New here? Your first session, in order",
  firstSessionSubtitle:
    "Four quick steps take you from signing in to your first evaluated answer.",
  firstSessionSteps: [
    {
      step: "01",
      title: "Sign in",
      description:
        "Use Continue with Google. Your evaluated answers and progress stay tied to that account.",
      actionLabel: "Sign in",
      href: "/resources",
      requiresAuthModal: true,
    },
    {
      step: "02",
      title: "Open Study Desk",
      description:
        "Pick PSIR Optional, UGC NET / JRF, or GS Paper 2 and open short notes in full-screen flipbook view.",
      actionLabel: "Open Study Desk",
      href: "/resources?track=psir&subtab=notes",
    },
    {
      step: "03",
      title: "Read, then test",
      description:
        "Review topic notes first, then drill PYQ frameworks, active-recall flashcards, and MCQs.",
      actionLabel: "Browse PYQs",
      href: "/resources?track=psir&subtab=pyqs",
    },
    {
      step: "04",
      title: "Write & get evaluated",
      description:
        "Write your answer on paper (or type it), upload your PDF/photo, and get instant Mains evaluation.",
      actionLabel: "Open Answer Evaluation",
      href: "/answer-evaluation",
    },
  ],
  topics: [
    {
      key: "getting-started",
      label: "Getting started",
      faqs: [
        {
          id: "gs-1",
          q: "What is PolScience, and who is it for?",
          a: "PolScience is a structured UPSC CSE & UGC NET learning and answer-evaluation platform from the desk of Shashank Tyagi Sir — combining PSIR short notes, PYQ frameworks, flashcards, MCQs, Daily Current Tracker, and Mains Answer Evaluation.",
        },
        {
          id: "gs-2",
          q: "Is PolScience free to use?",
          a: "Yes! All Study Desk short notes, PYQ frameworks, flashcards, MCQs, Daily Current Tracker, and Mains Answer Evaluation are free once you sign in with Google.",
        },
        {
          id: "gs-3",
          q: "Is this only for PSIR Optional, or for GS Paper 2 as well?",
          a: "Both! Study Desk covers PSIR Optional, UGC NET / JRF, and GS Paper 2 (Polity & IR). Answer Evaluation includes Daily Answer Writing (PSIR), Complete PSIR Coverage, and GS Polity & IR Daily Writing.",
        },
      ],
    },
    {
      key: "account-signin",
      label: "Account & sign-in",
      faqs: [
        {
          id: "as-1",
          q: "How do I create an account or sign in?",
          a: "Click Sign In and choose Continue with Google. No separate password is required, and your profile and evaluation history are created automatically.",
        },
        {
          id: "as-2",
          q: "Where can I see my evaluation history and profile?",
          a: "Click your profile avatar in the top-right corner and open User Profile (/profile) to view your details and recent evaluated answers.",
        },
      ],
    },
    {
      key: "study-desk",
      label: "Study Desk & Books",
      faqs: [
        {
          id: "sd-1",
          q: "How do I read the PDF short notes?",
          a: "Open Study Desk (/resources), select your track (PSIR Optional, UGC NET / JRF, or GS Paper 2), and click Open Book on any volume to launch the full-screen flipbook reader.",
        },
        {
          id: "sd-2",
          q: "What are the PYQs, Flashcards, and MCQs tabs for?",
          a: "Books hold the core short notes and kits; PYQs give Mains answer structures; Flashcards help active recall of thinkers and quotes; MCQs test conceptual accuracy.",
        },
      ],
    },
    {
      key: "ai-polscience",
      label: "Answer Evaluation",
      faqs: [
        {
          id: "ai-1",
          q: "What file formats and size limits are supported for uploading an answer?",
          a: "You can upload a clear PDF, JPG, PNG, or WebP up to 5 MB and up to 4 PDF pages. You can also switch to Type mode to type your answer directly.",
        },
        {
          id: "ai-2",
          q: "How scoring works: what basis does Answer Evaluation grade on?",
          a: "Every submission is evaluated on Shashank Tyagi Sir's Mains Framework — checked against the Model Answer, Marking Scheme (exact section-wise mark split), Topper Reference (if attached), and the question's word limit.",
        },
        {
          id: "ai-3",
          q: "What happens if an evaluation fails or my photo is blurry?",
          a: "If handwriting is unreadable, the examiner reports that clearly so you can upload a sharper scan or retype your answer.",
        },
        {
          id: "ai-4",
          q: "Can a human mentor double-check my evaluation?",
          a: "Yes — right below your scorecard you will see a Request manual review button that flags your submission for mentor review.",
        },
      ],
    },
    {
      key: "current-tracker",
      label: "Current Tracker",
      faqs: [
        {
          id: "ct-1",
          q: "Which newspapers does Current Tracker cover?",
          a: "Current Tracker curates daily UPSC-relevant briefs from The Hindu Editorial, The Indian Express (Editorial & Explained), and PIB — filtered into PSIR Tracker and GS Tracker.",
        },
        {
          id: "ct-2",
          q: "How do I practice Mains answers from Current Tracker?",
          a: "Each brief includes 5 exam-ready bullets, thinker linkages, Core Debate, and an Expected Mains Question with a direct Practice in Answer Evaluation button.",
        },
      ],
    },
    {
      key: "technical",
      label: "Technical problems",
      faqs: [
        {
          id: "tp-1",
          q: "My PDF says it exceeds 4 pages or 5 MB — what should I do?",
          a: "UPSC Mains 10/15-mark answers fit in 2–3 pages. Compress the PDF or upload clear photos/scans of only your written answer sheets (max 4 pages, 5 MB).",
        },
        {
          id: "tp-2",
          q: "Does PolScience work on mobile phones?",
          a: "Yes — Study Desk, Answer Evaluation (including camera photo uploads), and Current Tracker all work smoothly on mobile browsers.",
        },
      ],
    },
  ],
  contactEmail: "support@thepolscience.com",
  queryTopics: [
    "Answer Evaluation",
    "Current Tracker",
    "Study Desk & PDF Books",
    "Account & Google sign-in",
    "Technical problem",
    "General query",
  ],
};
