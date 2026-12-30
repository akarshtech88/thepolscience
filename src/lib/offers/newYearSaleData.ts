export interface NewYearSaleCourse {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  image: string;
  imageAlt: string;
  discountBadge: string;
  highlights: string[];
  freeKit: string;
  ctaLabel: string;
  href: string;
}

export const NEW_YEAR_SALE_META = {
  eyebrow: "New Year's Resolution Sale",
  urgencyLabel: "Sale Ending Tomorrow!",
  discountLabel: "65% Off on all UPSC Courses",
  kitLabel: "Free Resolution Kit (Resolution Diary, 18 Books, Bag)",
  facultyLabel: "By Shashank Tyagi Sir · Faculty: PSIR Optional",
};

export const NEW_YEAR_SALE_COURSES: NewYearSaleCourse[] = [
  {
    id: "psir-2027-28-batch-2",
    badge: "Optional 2027–28 · December Batch-2",
    title:
      "UPSC IAS (Mains) PSIR Optional Live 2027-28 (Comprehensive) December Batch-2",
    subtitle: "Live Classes & Test Series",
    image: "/images/live_offer/psir_liveclass_sale2027.webp",
    imageAlt:
      "Political Science & International Relations Optional 2027-28 Live Classes & Test Series — 65% Off New Year's Resolution Sale",
    discountBadge: "65% Off",
    highlights: [
      "Live Classes & Test Series",
      "65% Off on all UPSC Courses",
      "Free Resolution Kit (Resolution Diary, 18 Books, Bag)",
    ],
    freeKit: "Free Resolution Kit (Resolution Diary, 18 Books, Bag)",
    ctaLabel: "Enroll in 2027–28 Batch",
    href: "https://www.studyiq.com/course-detail/upsc-ias-mains-psir-optional-live-202728-comprehensive-december-batch-2-by-shashank-tyagi-1",
  },
  {
    id: "psir-target-300",
    badge: "PSIR Optional · Target 300+",
    title: "PSIR Optional — Target 300+",
    subtitle: "PYQ-Based Answer Writing, 20 Live Concept Classes & Test Series",
    image: "/images/live_offer/psir_livesale2027.webp",
    imageAlt:
      "PSIR Optional Target 300+ — PYQ-Based Answer Writing, 20 Live Concept Classes & Test Series — 65% Off",
    discountBadge: "65% Off",
    highlights: [
      "PYQ-Based Answer Writing",
      "20 Live Concept Classes",
      "Test Series",
    ],
    freeKit: "Free Resolution Kit (Resolution Diary, 18 Books, Bag)",
    ctaLabel: "Join Target 300+",
    href: "https://www.studyiq.com/course-detail/target-300-psir-optional",
  },
];
