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
  searchPlaceholder: "Search help, e.g. upload answer, pack validity, scoring",
  commonSearches: [
    "Uploading an answer",
    "How scoring works",
    "Pack validity",
    "Signing in",
    "Refunds",
  ],
  firstSessionTitle: "New here? Your first session, in order",
  firstSessionSubtitle:
    "Four quick steps take you from signing in to your first AI-evaluated answer.",
  firstSessionSteps: [
    {
      step: "01",
      title: "Sign in",
      description:
        "Use Continue with Google. Your active packs, balance, and evaluated answers stay tied to that account.",
      actionLabel: "Sign in",
      href: "/resources",
      requiresAuthModal: true,
    },
    {
      step: "02",
      title: "Open Study Desk",
      description:
        "Pick PSIR Optional, UGC NET / JRF, or GS Paper 2 and open handwritten books in full-screen flipbook view.",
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
        "Write your answer on paper (or type it), upload your PDF/photo, and get instant AI PolScience scoring.",
      actionLabel: "Open AI PolScience",
      href: "/ai-polscience",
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
          a: "PolScience is a structured UPSC CSE & UGC NET learning and answer-evaluation platform from the desk of Shashank Tyagi — combining handwritten PSIR books, PYQ frameworks, flashcards, MCQs, and AI PolScience Mains evaluation.",
        },
        {
          id: "gs-2",
          q: "Which features are free, and which need an evaluation pack?",
          a: "All handwritten Study Desk books, PYQ frameworks, flashcards, and MCQs in /resources are free once you sign in with Google. AI PolScience answer evaluations use question credits from a Pay-Per-Question or Daily Answer Writing pack.",
        },
        {
          id: "gs-3",
          q: "Is this only for PSIR Optional, or for GS Paper 2 as well?",
          a: "Both! Study Desk covers PSIR Optional, UGC NET / JRF, and GS Paper 2 (Polity & IR). AI PolScience includes Daily Answer Writing (PSIR), Complete PSIR Coverage, and GS Polity & IR Daily Writing.",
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
          a: "Click Sign In and choose Continue with Google. No separate password is required, and your profile, active packs, and evaluation history are created automatically.",
        },
        {
          id: "as-2",
          q: "Where can I see my active packs and remaining questions?",
          a: "Click your profile avatar in the top-right corner and open User Profile (/profile), or check the pack pill at the top-right of AI PolScience.",
        },
      ],
    },
    {
      key: "study-desk",
      label: "Study Desk & Books",
      faqs: [
        {
          id: "sd-1",
          q: "How do I read the handwritten PDF books?",
          a: "Open Study Desk (/resources), select your track (PSIR Optional, UGC NET / JRF, or GS Paper 2), and click Open Book on any volume to launch the full-screen flipbook reader.",
        },
        {
          id: "sd-2",
          q: "What are the PYQs, Flashcards, and MCQs tabs for?",
          a: "Books hold the core lecture notes; PYQs give 8-year Mains answer structures; Flashcards help active recall of thinkers and works; MCQs test conceptual accuracy.",
        },
      ],
    },
    {
      key: "ai-polscience",
      label: "AI PolScience evaluation",
      faqs: [
        {
          id: "ai-1",
          q: "What file formats and size limits are supported for uploading an answer?",
          a: "You can upload a clear PDF, JPG, PNG, or WebP up to 5 MB and up to 4 PDF pages. You can also switch to Type mode to type your answer directly.",
        },
        {
          id: "ai-2",
          q: "How scoring works: what basis does AI PolScience grade on?",
          a: "Every submission is evaluated strictly against the teacher's Model Answer, Marking Scheme (exact section-wise mark split), Topper Reference (if attached), and the question's word limit — without inventing content you didn't write.",
        },
        {
          id: "ai-3",
          q: "What happens if an evaluation fails or my photo is blurry?",
          a: "If handwriting is unreadable, the examiner reports that clearly. If a server/AI error occurs and status becomes failed, 0 question credits are deducted from your pack.",
        },
        {
          id: "ai-4",
          q: "Can a human mentor double-check my AI evaluation?",
          a: "Yes — right below your scorecard you will see a Request manual review button that flags your submission for mentor review.",
        },
      ],
    },
    {
      key: "packs-payments",
      label: "Plans, packs & refunds",
      faqs: [
        {
          id: "pp-1",
          q: "What is the difference between Pay-Per-Question and Daily Answer Writing packs?",
          a: "Pay-Per-Question packs (3, 10, 25, 50, or 100 questions) unlock Complete PSIR Coverage so you can pick any syllabus topic at your own pace. Daily Answer Writing packs unlock the mentor-led Daily Practice and GS Daily programmes.",
        },
        {
          id: "pp-2",
          q: "How does pack validity work if I buy multiple packs?",
          a: "All active packs are tracked separately on your User Profile. When you submit an answer, the system automatically uses the soonest-expiring eligible pack first so nothing goes to waste.",
        },
        {
          id: "pp-3",
          q: "What if money was debited by Razorpay but my pack didn't activate?",
          a: "Our webhook activates packs automatically even if your browser closed early. Wait 1 minute and refresh /profile; if it still hasn't appeared, send us your payment/order ID below.",
        },
        {
          id: "pp-4",
          q: "What is your refund policy?",
          a: "Duplicate charges or failed activations are refunded or credited promptly. Write to support@thepolscience.com or use the message form below with your Razorpay order/payment ID.",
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
          a: "Yes — Study Desk, AI PolScience (including camera photo uploads), and Razorpay UPI checkout all work on mobile browsers.",
        },
      ],
    },
  ],
  contactEmail: "support@thepolscience.com",
  queryTopics: [
    "AI PolScience evaluation",
    "Packs, payments & Razorpay",
    "Study Desk & PDF Books",
    "Account & Google sign-in",
    "Technical problem",
    "General query",
  ],
};
