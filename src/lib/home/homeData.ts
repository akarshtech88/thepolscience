export interface HeroCourseBook {
  code: string;
  title: string;
  subtitle: string;
  meta: string;
}

export interface HeroThumbnail {
  src: string;
  alt: string;
}

export interface RankerItem {
  initials: string;
  rank: string;
  detail: string;
}

export interface StoryItem {
  id: string;
  title: string;
  subtitle: string;
  rankLabel: string;
  thumbnail: string;
  youtubeEmbedUrl: string;
}

export interface FolderCardItem {
  index: string;
  unitLabel: string;
  metaRight: string;
  title: string;
  subtitle: string;
  cover: string;
  actions: { label: string; href: string; external?: boolean }[];
}

export interface AboutCredential {
  index: string;
  category: string;
  title: string;
  description: string;
}

export interface StudentMessageItem {
  id: number;
  badge: string;
  quote: string;
  tilt: string;
  innerSurface: string;
  badgeColor: string;
}

export const homeBannerData = {
  bannerImage: "/images/banner/geo_bgbanner.webp",
  bannerAlt: "PolScience Editorial Banner",
  badgeText: "11 Years · The UPSC Journey, Together",
  headingLead: "Political Science,",
  headingHighlight: "from First Principles.",
  description:
    "Curated PSIR optional notes, PYQ compilations, and structured UPSC mentorship from the desk of Shashank Tyagi.",
  primaryCtaLabel: "Explore Courses",
  primaryCtaHref: "#author-courses",
  secondaryCtaLabel: "Toppers' Stories",
  secondaryCtaHref: "#stories",
  stats: [
    { value: 11, suffix: "+", label: "Years Teaching" },
    { value: 85, suffix: "K+", label: "Students Mentored" },
    { value: 4, suffix: " Papers", label: "PSIR + GS II" },
  ],
};

export const homeCourseBooks: HeroCourseBook[] = [
  {
    code: "VOL. 01",
    title: "PSIR Quote Kit",
    subtitle: "Scholars & Statements",
    meta: "Topic-wise Compilation",
  },
  {
    code: "VOL. 02",
    title: "Political Theory",
    subtitle: "Paper I · Section A",
    meta: "14 Modules · 28 PDFs",
  },
  {
    code: "VOL. 03",
    title: "Indian Government",
    subtitle: "Paper I · Section B",
    meta: "12 Modules · 22 PDFs",
  },
  {
    code: "VOL. 04",
    title: "International Relations",
    subtitle: "Paper II · Global Order",
    meta: "12 Modules · 24 PDFs",
  },
];

export const homeStudentThumbnails: HeroThumbnail[] = [
  {
    src: "/images/thumbnail/akansha_topper.webp",
    alt: "Akansha — UPSC Topper Mentored",
  },
  {
    src: "/images/thumbnail/vivek_thumbnail.webp",
    alt: "Vivek — UPSC Aspirant Story",
  },
  {
    src: "/images/thumbnail/student_feedback_thumbnail.webp",
    alt: "Student Feedback — PSIR Optional",
  },
  {
    src: "/images/thumbnail/psir_opt_thumbnail.webp",
    alt: "PSIR Optional Lesson",
  },
];

export const homeToppersData = {
  eyebrow: "Student Stories & Rankers",
  heading: "Every journey has its own story.",
  description:
    "Hear directly from students — those who cleared UPSC CSE and those building conceptual command every day.",
  rankers: [
    { initials: "AS", rank: "AIR 454", detail: "Akanksha Singh · CSE 2025" },
    { initials: "VK", rank: "AIR 845", detail: "Vivek Kataria · CSE 2025" },
    { initials: "AS", rank: "AIR 454", detail: "Akanksha Singh · CSE 2025" },
    { initials: "VK", rank: "AIR 845", detail: "Vivek Kataria · CSE 2025" },
    { initials: "AS", rank: "AIR 454", detail: "Akanksha Singh · CSE 2025" },
    { initials: "VK", rank: "AIR 845", detail: "Vivek Kataria · CSE 2025" },
    { initials: "AS", rank: "AIR 454", detail: "Akanksha Singh · CSE 2025" },
  ] satisfies RankerItem[],
  stories: [
    {
      id: "akanksha",
      title: "Akanksha Singh",
      subtitle: "UPSC CSE 2025",
      rankLabel: "AIR 454",
      thumbnail: "/images/thumbnail/akansha_topper.webp",
      youtubeEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1",
    },
    {
      id: "vivek",
      title: "Vivek Kataria",
      subtitle: "UPSC CSE 2025",
      rankLabel: "AIR 845",
      thumbnail: "/images/thumbnail/vivek_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1",
    },
    {
      id: "topper-view",
      title: "Toppers' perspective",
      subtitle: "Why they chose the optional",
      rankLabel: "TOPPER VIEW",
      thumbnail: "/images/thumbnail/psir_opt_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1",
    },
    {
      id: "student-feedback",
      title: "Learning through the journey",
      subtitle: "Student feedback",
      rankLabel: "STUDENT",
      thumbnail: "/images/thumbnail/student_feedback_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1",
    },
  ] satisfies StoryItem[],
};

export const homeAboutData = {
  portraitSrc: "/images/shashank-tyagi.png",
  portraitAlt: "Shashank Tyagi — Faculty, Polity and PSIR",
  roleLabel: "Polity & PSIR Faculty",
  name: "Shashank Tyagi",
  experienceValue: "11+ Years",
  experienceLabel: "UPSC Mentorship",
  eyebrow: "The Man Behind the Rigour",
  headingLead: "For the questions that go ",
  headingHighlight: "beyond the textbook.",
  paragraphs: [
    "UPSC preparation is more than covering a syllabus. It asks you to connect ideas, form a perspective, and keep going when progress feels slow.",
    "Shashank Tyagi has mentored students across online and offline batches for 11 years—bringing conceptual clarity to GS Paper 2 and PSIR Optional without reducing ideas to rote notes.",
  ],
  credentials: [
    {
      index: "01",
      category: "Public Policy",
      title: "Former Consultant",
      description:
        "Office of the Minister — Social Welfare, WCD, SC/ST, Govt. of NCT of Delhi",
    },
    {
      index: "02",
      category: "UPSC Journey",
      title: "CSE Interview Experience",
      description:
        "Perspective and rigour shaped by the examination journey itself",
    },
  ] satisfies AboutCredential[],
};

export const homeLearningResourcesData = {
  eyebrow: "Learning Resources",
  heading: "Start learning free — before you buy anything",
  description:
    "The complete PSIR, UGC NET & GS Paper 2 syllabus — structured section by section with free notes and playlists.",
  psirPapers: [
    {
      index: "01",
      unitLabel: "Paper 1 · Sec A",
      metaRight: "Notes & PYQs",
      title: "PSIR Handwritten Notes",
      subtitle: "Political Theory",
      cover: "/images/thumbnail/pdf_cover/paper_1sA.webp",
      actions: [
        { label: "Notes", href: "/resources?track=psir&subtab=notes" },
        {
          label: "PYQs & Model answers",
          href: "/resources?track=psir&subtab=pyqs",
        },
      ],
    },
    {
      index: "02",
      unitLabel: "Paper 1 · Sec B",
      metaRight: "Notes & PYQs",
      title: "PSIR Handwritten Notes",
      subtitle: "Indian Government & Politics",
      cover: "/images/thumbnail/pdf_cover/paper1_sB.webp",
      actions: [
        { label: "Notes", href: "/resources?track=psir&subtab=notes" },
        {
          label: "PYQs & Model answers",
          href: "/resources?track=psir&subtab=pyqs",
        },
      ],
    },
    {
      index: "03",
      unitLabel: "Paper 2 · Sec A",
      metaRight: "Notes & PYQs",
      title: "PSIR Handwritten Notes",
      subtitle: "Comparative Politics & IR",
      cover: "/images/thumbnail/pdf_cover/paper2_sA.webp",
      actions: [
        { label: "Notes", href: "/resources?track=psir&subtab=notes" },
        {
          label: "PYQs & Model answers",
          href: "/resources?track=psir&subtab=pyqs",
        },
      ],
    },
    {
      index: "04",
      unitLabel: "Paper 2 · Sec B",
      metaRight: "Notes & PYQs",
      title: "PSIR Handwritten Notes",
      subtitle: "India and the World",
      cover: "/images/thumbnail/pdf_cover/paper2_sB.webp",
      actions: [
        { label: "Notes", href: "/resources?track=psir&subtab=notes" },
        {
          label: "PYQs & Model answers",
          href: "/resources?track=psir&subtab=pyqs",
        },
      ],
    },
  ] satisfies FolderCardItem[],
  psirKits: [
    {
      index: "01",
      unitLabel: "Previous Years",
      metaRight: "Solved PYQs",
      title: "8 Year PSIR PYQ Solved",
      subtitle: "2019–2026 Complete Solutions",
      cover: "/images/thumbnail/pdf_cover/8year_psirpyq.webp",
      actions: [
        { label: "Open PYQ Kit", href: "/resources?track=psir&subtab=pyqs" },
      ],
    },
    {
      index: "02",
      unitLabel: "Foundation",
      metaRight: "Starter Kit",
      title: "UPSC PSIR Basic Kit",
      subtitle: "Topicwise PYQs (2017–2026)",
      cover: "/images/thumbnail/pdf_cover/psir_basickit.webp",
      actions: [
        { label: "Open Basic Kit", href: "/resources?track=psir&subtab=notes" },
      ],
    },
    {
      index: "03",
      unitLabel: "Scholars & Quotes",
      metaRight: "Quote Bank",
      title: "PSIR Quote Kit",
      subtitle: "Topic-wise Scholar Statements",
      cover: "/images/thumbnail/pdf_cover/psir_quotekit.webp",
      actions: [
        { label: "Open Quote Kit", href: "/resources?track=psir&subtab=notes" },
      ],
    },
    {
      index: "04",
      unitLabel: "Strategy Guide",
      metaRight: "2014–2025",
      title: "Unitwise Weightage",
      subtitle: "Paper 1 Section A Trend Analysis",
      cover: "/images/thumbnail/pdf_cover/unitwise_weightage.webp",
      actions: [
        { label: "View Weightage", href: "/resources?track=psir&subtab=pyqs" },
      ],
    },
  ] satisfies FolderCardItem[],
  ugcResources: [
    {
      index: "01",
      unitLabel: "Paper II · Notes",
      metaRight: "UGC NET / JRF",
      title: "PSIR Notes for UGC NET",
      subtitle: "Unit-wise conceptual & factual mastery",
      cover: "/images/thumbnail/pdf_cover/UGCNETJRF_psirnotes.webp",
      actions: [
        { label: "Unit-wise Notes", href: "/resources?track=ugc&subtab=notes" },
        { label: "PYQs & Practice", href: "/resources?track=ugc&subtab=pyqs" },
      ],
    },
    {
      index: "02",
      unitLabel: "Starter Kit",
      metaRight: "UGC NET / JRF",
      title: "UGC NET Basic Kit",
      subtitle: "Syllabus roadmap & thinker matrix",
      cover: "/images/thumbnail/pdf_cover/ugc_netbasickit.webp",
      actions: [
        {
          label: "Syllabus Roadmap",
          href: "/resources?track=ugc&subtab=notes",
        },
        { label: "Starter PDF", href: "/resources?track=ugc&subtab=notes" },
      ],
    },
  ] satisfies FolderCardItem[],
  gs2Resources: [
    {
      index: "01",
      unitLabel: "Playlist",
      metaRight: "GS Paper 2 · PSIR",
      title: "IR Current Affairs",
      subtitle: "Starting with 'Is China Trying to Repeat 1962?'",
      cover: "/images/thumbnail/pdf_cover/current_affairGS.webp",
      actions: [
        {
          label: "Watch playlist",
          href: "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ",
          external: true,
        },
      ],
    },
  ] satisfies FolderCardItem[],
};

export const homeStudentMessagesData = {
  heading: "Student Messages Sent to Shashank Sir",
  messages: [
    {
      id: 1,
      badge: "PSIR",
      quote:
        "Classes are getting more and more interesting. You have totally changed my way of looking at things. Thank you for being our mentor.",
      tilt: "-rotate-2",
      innerSurface: "bg-[#FFF4EA]/80",
      badgeColor: "text-[#C2410C]",
    },
    {
      id: 2,
      badge: "Polity · PSIR",
      quote:
        "Sir, however much I thank you is not enough, the way you taught Polity and now PSIR. I am lucky that I found you.",
      tilt: "rotate-2",
      innerSurface: "bg-[#EAF2FF]/80",
      badgeColor: "text-[#1D4ED8]",
    },
    {
      id: 3,
      badge: "Live class",
      quote:
        "You are a true magician indeed sir! The last half an hour of today's class was something else.",
      tilt: "-rotate-1",
      innerSurface: "bg-[#EEF2FF]/80",
      badgeColor: "text-[#0F2A56]",
    },
    {
      id: 4,
      badge: "Mentorship",
      quote:
        "Thank you sir for your way of teaching and for thinking so much about us. We will surely get the result.",
      tilt: "rotate-2",
      innerSurface: "bg-[#FFF4EA]/80",
      badgeColor: "text-[#C2410C]",
    },
    {
      id: 5,
      badge: "Polity",
      quote:
        "Sir what a class you are. The way you teach polity is mind blowing, hands down.",
      tilt: "-rotate-2",
      innerSurface: "bg-[#EAF2FF]/80",
      badgeColor: "text-[#1D4ED8]",
    },
    {
      id: 6,
      badge: "PSIR",
      quote:
        "The way you gave an overview of liberalism, Marxism and realism today, nobody had explained it with such clarity and simplicity.",
      tilt: "rotate-1",
      innerSurface: "bg-[#EEF2FF]/80",
      badgeColor: "text-[#0F2A56]",
    },
    {
      id: 7,
      badge: "PSIR",
      quote:
        "Earlier I thought PSIR would be very difficult… you are like a light lamp in my dark preparation.",
      tilt: "-rotate-1",
      innerSurface: "bg-[#FFF4EA]/80",
      badgeColor: "text-[#C2410C]",
    },
    {
      id: 8,
      badge: "Classroom",
      quote:
        "Your way of teaching is awesome, it is good to see how you enjoy teaching.",
      tilt: "rotate-2",
      innerSurface: "bg-[#EAF2FF]/80",
      badgeColor: "text-[#1D4ED8]",
    },
    {
      id: 9,
      badge: "PSIR",
      quote:
        "I have done my graduation in political science but the way you are teaching is just commendable. We are not just studying PSIR but enjoying the process.",
      tilt: "-rotate-2",
      innerSurface: "bg-[#EEF2FF]/80",
      badgeColor: "text-[#0F2A56]",
    },
    {
      id: 10,
      badge: "Course",
      quote:
        "Thank is not enough to express my gratitude. You are the Lord Krishna of our journey.",
      tilt: "rotate-1",
      innerSurface: "bg-[#FFF4EA]/80",
      badgeColor: "text-[#C2410C]",
    },
    {
      id: 11,
      badge: "Student",
      quote:
        "You have done a magical work in the field of teaching, learned a lot from you.",
      tilt: "-rotate-1",
      innerSurface: "bg-[#EAF2FF]/80",
      badgeColor: "text-[#1D4ED8]",
    },
  ] satisfies StudentMessageItem[],
};
