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
  description?: string;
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
    "Curated PSIR optional notes, PYQ compilations, and structured UPSC mentorship from the desk of Shashank Tyagi Sir.",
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
      youtubeEmbedUrl: "https://www.youtube.com/watch?v=y9epC2ua2LY",
      description: "",
    },
    {
      id: "vivek",
      title: "Vivek Kataria",
      subtitle: "UPSC CSE 2025",
      rankLabel: "AIR 845",
      thumbnail: "/images/thumbnail/vivek_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/watch?v=loQhqXX-y0w",
      description: "",
    },
    {
      id: "topper-view",
      title: "Toppers' perspective",
      subtitle: "Why they chose the optional",
      rankLabel: "TOPPER VIEW",
      thumbnail: "/images/thumbnail/psir_opt_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/shorts/OWNQXegwqFE",
      description: "",
    },
    {
      id: "student-feedback",
      title: "Learning through the journey",
      subtitle: "Student feedback",
      rankLabel: "STUDENT",
      thumbnail: "/images/thumbnail/student_feedback_thumbnail.webp",
      youtubeEmbedUrl: "https://www.youtube.com/shorts/F9d5ICmU0VU",
      description: "",
    },
    {
      id: "satya-air10",
      title: "Satya",
      subtitle: "UPSC IFoS · AIR 10",
      rankLabel: "AIR 10",
      thumbnail: "/images/thumbnail/satya_Rank10.webp",
      youtubeEmbedUrl: "",
      description:
        "Satya got All India Rank 10 in recent UPSC IFoS result.\n\nPrepared with Job, managed continuity using Online classes & mentoring support from StudyiqIAS. His mentor Ravi also played crucial role in support like a big brother.\n\nHe was working as Ethical Hacker in Bangalore, before plunging into UPSC prep.",
    },
    {
      id: "abhishek-sharma-air38",
      title: "Abhishek Sharma",
      subtitle: "UPSC CSE 2024",
      rankLabel: "AIR 38",
      thumbnail: "/images/thumbnail/abhisheksharma_AIR38.webp",
      youtubeEmbedUrl: "",
      description:
        "After two unsuccessful Prelims, finally in merit list among top ranks. Meet Abhishek Sharma, AIR 38, UPSC CSE 2024 results. All set to become IAS.\n\nStudent of Navodaya School, did BTech from NIT Bhopal & 2 year stint as Analyst in Deloitte.\n\nFather is school teacher in Navodaya school itself & mother is home maker. Started preparing for UPSC CSE in graduation itself.",
    },
    {
      id: "shivani-panchal-air53",
      title: "Shivani Panchal",
      subtitle: "Serving as SDM · B.Tech Civil",
      rankLabel: "AIR 53",
      thumbnail: "/images/thumbnail/shivani_panchal_AIR53.webp",
      youtubeEmbedUrl: "",
      description:
        "“Tumse nhi hoga toh kis se hoga” — someone guiding and motivating throughout the journey, makes difference. Shivani Panchal, AIR 53 and currently serving as SDM, and a B.Tech Civil Engineering graduate, is proof of that.\n\nUPSC is a challenge. Some days you’re pumped, other days the weight of thick books, endless notes, and back-to-back mock tests can really bring you down. The syllabus feels like a mountain, revisions pile up, and there’s always that nagging doubt: “Am I even doing enough?”\n\nBut what actually makes a difference is showing up—day after day. It’s not about finishing every book or scoring 150+ in every mock; it’s about staying in the race, learning from mistakes, and not quitting when it gets hard. Wish you all the best, Shivani. Your hard work pays off today.",
    },
    {
      id: "deeksha-patkar-air88",
      title: "Deeksha Patkar",
      subtitle: "AIIMS MBBS · IAS",
      rankLabel: "AIR 88",
      thumbnail: "/images/thumbnail/deeksha_patkar_AIR88.webp",
      youtubeEmbedUrl: "",
      description:
        "Meet Deeksha Patkar (AIR 88) — soon to be an IAS officer.\n\nHer journey to the merit list started & completed with us through our P2I GS Foundation Live Batch at StudyiqIAS, where she received classes and personalized mentoring. Her journey demonstrates resilience, discipline, and clarity of purpose.\n\nAn AIIMS MBBS graduate, she missed the merit list last year by just 9 marks, but came back stronger with a simple belief: “Selection na ho toh option hi nahi hai.”\n\nGrateful to have contributed to her success journey. Her hard-work & trusting the process made all the difference.",
    },
    {
      id: "sushree-suvangi-air248",
      title: "Sushree Suvangi Khuntia",
      subtitle: "Set to Join IAS · Odisha SPS Rank 97",
      rankLabel: "AIR 248",
      thumbnail: "/images/thumbnail/Sushree Suvangi Khuntia_AIR248.webp",
      youtubeEmbedUrl: "",
      description:
        "AIR 248, set to Join IAS. Currently trainee SDM, Odisha State Public Services (Rank 97).\n\nShe has endured lot struggles which many civil services aspirants face but rarely talked about with this genuineness. From struggle in paying school fees Rs 200/- per month, to gender discrimination of such level where girls were not allowed to sit in library so that boys wouldn’t get distracted.\n\nFighting bravely with suicidal thoughts when no hope of success was visible in UPSC journey & finally IAS — set to leave for LBSNAA.",
    },
    {
      id: "ishita-kishore-air1",
      title: "Ishita Kishore",
      subtitle: "UPSC CSE Topper",
      rankLabel: "AIR 1",
      thumbnail: "/images/thumbnail/AIr1_ishitakishore.webp",
      youtubeEmbedUrl: "https://www.instagram.com/reel/CsqaBmir-Rh/",
      description: "",
    },
    {
      id: "kunal-rastogi-air15",
      title: "Kunal Rastogi",
      subtitle: "UPSC CSE Topper",
      rankLabel: "AIR 15",
      thumbnail: "/images/thumbnail/kunal_rastogi_AIR15.webp",
      youtubeEmbedUrl: "https://www.instagram.com/reel/C6bp40VPrdQ/",
      description: "",
    },
    {
      id: "shagun-kumar-air100",
      title: "Shagun Kumar",
      subtitle: "UPSC CSE 2024",
      rankLabel: "AIR 100",
      thumbnail: "/images/thumbnail/shagunsharma_air100.webp",
      youtubeEmbedUrl: "https://www.instagram.com/reel/DI29Bp9y2c7/",
      description:
        "Cracking UPSC with the PSIR Edge!\n\nShagun Kumar (AIR 100 - UPSC CSE 2024)",
    },
    {
      id: "neelesh-goyal-air77",
      title: "Neelesh Goyal",
      subtitle: "UPSC CSE Topper",
      rankLabel: "AIR 77",
      thumbnail: "/images/thumbnail/neelesh_goyal_air77.webp",
      youtubeEmbedUrl: "/images/thumbnail/video/nilesh_.mp4",
      description: "",
    },
  ] satisfies StoryItem[],
};

export const homeAboutData = {
  portraitSrc: "/images/shashank-tyagi.png",
  portraitAlt: "Shashank Tyagi — Faculty, Polity and PSIR",
  roleLabel: "Polity & PSIR Faculty",
  name: "Shashank Tyagi Sir",
  experienceValue: "11+ Years",
  experienceLabel: "UPSC Mentorship",
  eyebrow: "The Man Behind the Rigour",
  headingLead: "For the questions that go ",
  headingHighlight: "beyond the textbook.",
  paragraphs: [
    "UPSC preparation is more than covering a syllabus. It asks you to connect ideas, form a perspective, and keep going when progress feels slow.",
    "Shashank Tyagi Sir has mentored students across online and offline batches for 11 years—bringing conceptual clarity to GS Paper 2 and PSIR Optional without reducing ideas to rote notes.",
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
      title: "PSIR Short Notes",
      subtitle: "Political Theory",
      cover: "/images/thumbnail/pdf_cover/paper1_partA.webp",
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
      title: "PSIR Short Notes",
      subtitle: "Indian Government & Politics",
      cover: "/images/thumbnail/pdf_cover/paper1_partB.webp",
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
      title: "PSIR Short Notes",
      subtitle: "Comparative Politics & IR",
      cover: "/images/thumbnail/pdf_cover/paper2_partA.webp",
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
      title: "PSIR Short Notes",
      subtitle: "India and the World",
      cover: "/images/thumbnail/pdf_cover/paper2_partB.webp",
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
  imageUrls: [
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.32 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.32 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.32 PM (2).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.32 PM (3).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.33 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.33 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.34 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.34 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.34 PM (2).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.34 PM (3).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.54.35 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.20 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.20 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.20 PM (2).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.21 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.21 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.21 PM (2).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.21 PM (3).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.22 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.22 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.22 PM (2).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.22 PM (3).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.23 PM.jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.23 PM (1).jpeg",
    "/images/student_message/WhatsApp Image 2026-12-31 at 7.59.23 PM (2).jpeg",
  ],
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
