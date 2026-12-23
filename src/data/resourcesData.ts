export type ResourceTrack = "psir" | "ugc" | "gs2";
export type ResourceSubTab =
  | "notes"
  | "pyqs"
  | "flashcards"
  | "mcqs"
  | "class-notes";

export interface PdfBookItem {
  id: string;
  unitLabel: string;
  badge: string;
  title: string;
  subtitle: string;
  cover: string;
  pdfUrl: string;
  pagesHint: string;
  topics: string[];
  externalUrl?: string;
}

export interface PyqItem {
  id: string;
  year: string;
  paper: string;
  marks: string;
  question: string;
  thinkers: string[];
  framework: {
    intro: string;
    body: string[];
    conclusion: string;
  };
}

export interface FlashcardItem {
  id: string;
  category: string;
  front: string;
  back: string;
  keyWork: string;
}

export interface McqItem {
  id: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ClassNoteModule {
  id: string;
  moduleNo: string;
  title: string;
  duration: string;
  summary: string;
  keyTakeaways: string[];
  linkedPdfId?: string;
}

export interface TrackContent {
  key: ResourceTrack;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  books: PdfBookItem[];
  pyqs: PyqItem[];
  flashcards: FlashcardItem[];
  mcqs: McqItem[];
  classNotes: ClassNoteModule[];
}

export const resourceTracksData: Record<ResourceTrack, TrackContent> = {
  psir: {
    key: "psir",
    label: "PSIR Optional",
    eyebrow: "UPSC CSE · PSIR Optional",
    title: "Political Science & International Relations",
    description:
      "Complete syllabus-mapped handwritten books, 8-year PYQ frameworks, active-recall flashcards, MCQs, and structured class notes from the desk of Shashank Tyagi.",
    books: [
      {
        id: "psir-p1-sa",
        unitLabel: "Paper 1 · Sec A",
        badge: "Handwritten Notes",
        title: "Political Theory & Thought",
        subtitle:
          "Ancient Greek Polis, Socrates, Plato, Aristotle, Theories of State, Justice, Equality & Indian Thinkers",
        cover: "/images/thumbnail/pdf_cover/paper_1sA.webp",
        pdfUrl: "/pdf/Paper 1 part A Final (1).pdf",
        pagesHint: "775 Pages",
        topics: [
          "Greek Polis & Socrates",
          "Theories of State",
          "Rawls & Nozick",
          "Indian Political Thought",
        ],
      },
      {
        id: "psir-p1-sb",
        unitLabel: "Paper 1 · Sec B",
        badge: "Handwritten Notes",
        title: "Indian Government & Politics",
        subtitle:
          "11-Unit Syllabus: Indian Nationalism, Making of Constitution, Federalism, Grassroot Democracy & Social Movements",
        cover: "/images/thumbnail/pdf_cover/paper1_sB.webp",
        pdfUrl: "/pdf/Paper 1 Part B Final (1).pdf",
        pagesHint: "571 Pages",
        topics: [
          "Indian Nationalism",
          "Constitution & DPSPs",
          "Federalism",
          "Party System & Caste",
        ],
      },
      {
        id: "psir-p2-sa",
        unitLabel: "Paper 2 · Sec A",
        badge: "Handwritten Notes",
        title: "Comparative Politics & IR",
        subtitle:
          "Political Economy & Sociology Approaches, IR Theories (Idealist, Realist, Marxist, Functionalist) & Global Institutions",
        cover: "/images/thumbnail/pdf_cover/paper2_sA.webp",
        pdfUrl: "/pdf/Paper 2 Part A Final (1).pdf",
        pagesHint: "609 Pages",
        topics: [
          "Comparative Politics",
          "IR Theories",
          "UN & Regionalism",
          "Global Concerns",
        ],
      },
      {
        id: "psir-p2-sb",
        unitLabel: "Paper 2 · Sec B",
        badge: "Handwritten Notes",
        title: "India and the World",
        subtitle:
          "Indian Foreign Policy Objectives, Strategic Autonomy, Multipolarity, Neighbours, US, China & Global South",
        cover: "/images/thumbnail/pdf_cover/paper2_sB.webp",
        pdfUrl: "/pdf/Paper 2 Part B Final (1).pdf",
        pagesHint: "572 Pages",
        topics: [
          "Indian Foreign Policy",
          "Minimaxing Strategy",
          "Raisina Priorities",
          "Multipolar World",
        ],
      },
      {
        id: "psir-basic-kit",
        unitLabel: "Foundation Kit",
        badge: "2017–2026 PYQs",
        title: "UPSC PSIR Basic Kit",
        subtitle:
          "Complete Paper I & II Syllabus + Topic-wise Previous Year Questions (2017–2026) by Shashank Tyagi",
        cover: "/images/thumbnail/pdf_cover/psir_basickit.webp",
        pdfUrl: "/pdf/PSIR Basic Kit (2017-2026) (English).pdf",
        pagesHint: "27 Pages",
        topics: [
          "Complete Syllabus",
          "Topicwise PYQs",
          "Paper I & II Index",
        ],
      },
      {
        id: "psir-quote-kit",
        unitLabel: "Scholar Bank",
        badge: "Quote Compilation",
        title: "PSIR Quote Kit",
        subtitle:
          "All Important Scholars, Thinkers & Statements Compiled Topic-wise for High-Scoring Answers",
        cover: "/images/thumbnail/pdf_cover/psir_quotekit.webp",
        pdfUrl: "/pdf/PSIR Quote Kit  (2).pdf",
        pagesHint: "60 Pages",
        topics: [
          "Political Theory",
          "State & Liberty",
          "Equality & Justice",
          "IR Scholars",
        ],
      },
    ],
    pyqs: [
      {
        id: "pyq-psir-1",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "Discuss B. R. Ambedkar's views on democracy and State socialism.",
        thinkers: ["Dr. B.R. Ambedkar", "John Dewey", "Fabian Socialists"],
        framework: {
          intro:
            "Define Ambedkar's conception of democracy not merely as a form of government, but as 'a mode of associated living' (influenced by John Dewey) rooted in liberty, equality, and fraternity.",
          body: [
            "Explain his critique of political democracy without social and economic democracy ('one man, one vote; one vote, one value' remains incomplete amid graded caste inequality).",
            "Analyze his blueprint of 'State Socialism' in States and Minorities (1947): nationalization of key industries, state-owned agricultural land, and constitutional safeguards against private monopoly.",
            "Contrast State Socialism with Marxist violent revolution — Ambedkar insisted on constitutionalism and parliamentary methods.",
          ],
          conclusion:
            "Conclude that Ambedkar's synthesis of constitutional democracy and state-led economic justice remains central to India's DPSP framework.",
        },
      },
      {
        id: "pyq-psir-2",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "Analyze Kautilya's Saptanga theory. How do you explain its significance in present-day politics?",
        thinkers: ["Kautilya", "Max Weber", "Hans Morgenthau"],
        framework: {
          intro:
            "Introduce Kautilya's Arthashastra and the organic Saptanga (seven-limbed) theory of the state: Swami, Amatya, Janapada, Durga, Kosha, Danda, and Mitra.",
          body: [
            "Explain how each limb represents a pillar of state capacity: leadership (Swami), bureaucracy (Amatya), territory/population (Janapada), fortification/borders (Durga), treasury (Kosha), coercive/judicial authority (Danda), and alliances (Mitra).",
            "Link to modern Indian statecraft: Kosha (fiscal resilience & digital public infrastructure), Durga (border infrastructure), and Mitra (multi-alignment & strategic partnerships).",
          ],
          conclusion:
            "Highlight that Saptanga anticipates modern realist state-capacity metrics centuries before Machiavelli and Weber.",
        },
      },
      {
        id: "pyq-psir-3",
        year: "2024",
        paper: "Paper II · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "What are the distinctive features of the post-modern state in the advanced capitalist economies? Analyse.",
        thinkers: ["Robert Cooper", "Bob Jessop", "Jürgen Habermas"],
        framework: {
          intro:
            "Contrast the Westphalian modern state (strict territorial sovereignty) with Robert Cooper's 'post-modern state' emerging in advanced capitalist democracies.",
          body: [
            "Identify core features: pooled sovereignty (EU), rejection of force for resolving disputes, mutual transparency, and regulatory governance over command-and-control.",
            "Examine Bob Jessop's shift from the Keynesian Welfare National State to the Schumpeterian Competition State under globalization.",
            "Note tensions: populist backlash, border anxieties, and democratic deficit when supranational rules override domestic voters.",
          ],
          conclusion:
            "Conclude that while advanced capitalist states operate on post-modern interdependence internally, they still face realist pressures externally.",
        },
      },
    ],
    flashcards: [
      {
        id: "fc-psir-1",
        category: "PSIR Quote Kit · State",
        front: "Who stated: 'Will, not force, is the basis of the state' and 'The role of the state is to hinder the hindrances that come in the path of liberty'?",
        back: "T.H. Green (Positive Liberalism) — arguing that legitimate state authority rests on moral will and enables positive freedom.",
        keyWork: "PSIR Quote Kit · Paper I Sec A",
      },
      {
        id: "fc-psir-2",
        category: "PSIR Quote Kit · Justice & State",
        front: "Who called progressive taxation 'bonded labour' that violates human dignity, advocating a Minimal State?",
        back: "Robert Nozick — in his Entitlement Theory of Justice, any state beyond a night-watchman role (force, theft, contract enforcement) violates individual rights.",
        keyWork: "PSIR Quote Kit · Anarchy, State, and Utopia",
      },
      {
        id: "fc-psir-3",
        category: "Paper 2 Sec B · Foreign Policy",
        front: "How did former NSA Shivshankar Menon define India's Foreign Policy strategy?",
        back: "As 'Minimaxing' — minimizing strategic risks while maximizing national benefits across a complex, multipolar international order.",
        keyWork: "Paper 2 Part B · Lecture Notes",
      },
      {
        id: "fc-psir-4",
        category: "Paper 1 Sec A · Greek Thought",
        front: "According to Socrates, why did Athens lose the Peloponnesian War to Sparta?",
        back: "Corruption of the ruling class driven by greed, which stemmed from ignorance — specifically the lack of 'Real Knowledge' (virtue and excellence over mere pleasure).",
        keyWork: "Paper 1 Part A · Western Political Thought",
      },
    ],
    mcqs: [
      {
        id: "mcq-psir-1",
        topic: "PSIR Quote Kit · Political Theory",
        question:
          "Who famously remarked: 'Political theory is not an escape mechanism but an arduous calling'?",
        options: [
          "George Catlin",
          "John Plamenatz",
          "F.W. Maitland",
          "Harold Laski",
        ],
        correctIndex: 1,
        explanation:
          "John Plamenatz made this statement (featured in the PSIR Quote Kit), defending political theory as a rigorous normative discipline.",
      },
      {
        id: "mcq-psir-2",
        topic: "Paper 1 Sec B · Indian Nationalism",
        question:
          "In Shashank Tyagi's Paper 1 Sec B notes, which thinker characterized the Revolt of 1857 as the 'First War of Independence' against British colonial discourse?",
        options: [
          "M.N. Roy",
          "V.D. Savarkar",
          "R.P. Dutt",
          "Sri Aurobindo",
        ],
        correctIndex: 1,
        explanation:
          "V.D. Savarkar wrote that the Revolt of 1857 was the First War of Independence, countering British historians who dismissed it as a 'sepoy mutiny'.",
      },
      {
        id: "mcq-psir-3",
        topic: "Paper 2 Sec B · Indian Foreign Policy",
        question:
          "At the Raisina Dialogue 2020, External Affairs Minister S. Jaishankar highlighted which core approach for Indian Foreign Policy in a multipolar world?",
        options: [
          "Strict isolationism from global groupings",
          "Broad engagement, managing global contradictions & contributing to global good",
          "Exclusive alliance with a single superpower",
          "Ending multilateral trade engagements",
        ],
        correctIndex: 1,
        explanation:
          "As covered in Paper 2 Part B Lecture Notes, Jaishankar emphasized broad engagement, leveraging/managing global contradictions, advancing multipolar interests, and contributing to global good.",
      },
    ],
    classNotes: [
      {
        id: "cn-psir-1",
        moduleNo: "Paper 1 · Sec A",
        title: "Ancient Greek Polis, Sophists & Socrates",
        duration: "775-page Book",
        summary:
          "Opens with the emergence of the Polis (Athens vs. Sparta), the Peloponnesian War, Sophists' emphasis on pleasure and self-interest, and Socrates's Theory of Knowledge.",
        keyTakeaways: [
          "Socrates: Greed → Ignorance → Lack of Real Knowledge",
          "Good life = virtuous life, not mere material pleasure",
          "Foundation for Plato's Philosopher King & Aristotle's Polis",
        ],
        linkedPdfId: "psir-p1-sa",
      },
      {
        id: "cn-psir-2",
        moduleNo: "Paper 1 · Sec B",
        title: "Indian Nationalism & 11-Unit Constitutional Roadmap",
        duration: "571-page Book",
        summary:
          "Maps all 11 syllabus units of Paper I Sec B — starting with Indian Nationalism (Savarkar vs British colonial views on 1857) through Constitution, DPSPs, Federalism & Social Movements.",
        keyTakeaways: [
          "Diversity vs Nationhood debate in Indian Nationalism",
          "Linking DPSPs with Liberalism & Socialism in GS + Optional",
          "Grassroots democracy, party system & social movements",
        ],
        linkedPdfId: "psir-p1-sb",
      },
      {
        id: "cn-psir-3",
        moduleNo: "Paper 2 · Sec B",
        title: "Indian Foreign Policy: From Minimaxing to Multipolarity",
        duration: "572-page Book",
        summary:
          "Analyzes core objectives of India's Foreign Policy through Kissinger's realism, Shivshankar Menon's 'Minimaxing', and S. Jaishankar's Raisina Dialogue priorities.",
        keyTakeaways: [
          "Preserving territorial integrity & strategic autonomy",
          "Managing global contradictions in a multipolar order",
          "Proactive, flexible, and pragmatic diplomacy",
        ],
        linkedPdfId: "psir-p2-sb",
      },
    ],
  },

  ugc: {
    key: "ugc",
    label: "UGC NET / JRF",
    eyebrow: "NTA UGC NET · Paper II",
    title: "UGC NET / JRF Political Science",
    description:
      "One-stop UGC NET-JRF Political Science book by Shashank Tyagi Sir — final revision notes, sample practice questions, and chapterwise PYQs across all 10 units.",
    books: [
      {
        id: "ugc-notes",
        unitLabel: "One-Stop Book",
        badge: "UGC NET / JRF",
        title: "Book of UGC with Unit Test",
        subtitle:
          "Final Revision Notes, Sample Practice Questions & Chapterwise PYQs by Shashank Tyagi Sir",
        cover: "/images/thumbnail/pdf_cover/UGCNETJRF_psirnotes.webp",
        pdfUrl: "/pdf/Book of UGC with Unit Test (English).pdf",
        pagesHint: "272 Pages",
        topics: [
          "Unit 1: Western Thought",
          "Revision Notes",
          "Unit Tests",
          "Chapterwise PYQs",
        ],
      },
      {
        id: "ugc-basic",
        unitLabel: "Syllabus & PYQs",
        badge: "2017–2026",
        title: "PSIR & NET Syllabus Kit",
        subtitle: "Complete Syllabus Roadmap & Topicwise PYQ Index",
        cover: "/images/thumbnail/pdf_cover/ugc_netbasickit.webp",
        pdfUrl: "/pdf/PSIR Basic Kit (2017-2026) (English).pdf",
        pagesHint: "27 Pages",
        topics: ["Syllabus Map", "High-Yield Thinkers", "PYQ Index"],
      },
    ],
    pyqs: [
      {
        id: "pyq-ugc-1",
        year: "Unit 1 · WPT",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who criticized Plato's communism of family by arguing that 'everyone's child' easily becomes 'nobody's child', making the scheme impractical?",
        thinkers: ["Karl Popper", "Aristotle", "Plato"],
        framework: {
          intro:
            "From Shashank Tyagi's UGC Book (Unit 1, p. 2): Both Aristotle and Karl Popper critiqued Plato's abolition of private family for the guardian class.",
          body: [
            "Karl Popper specifically argued that 'everyone's child' easily becomes 'nobody's child', undermining emotional care and responsibility.",
            "Because Plato's Philosopher-King holds absolute wisdom without property or family and prioritizes duty over individual rights, Popper also called his vision an early form of authoritarianism.",
          ],
          conclusion:
            "Key UGC takeaway: Connect 'everyone's child becomes nobody's child' directly to Karl Popper's critique of Plato.",
        },
      },
    ],
    flashcards: [
      {
        id: "fc-ugc-1",
        category: "Unit 1 · Aristotle",
        front:
          "Which famous line is associated with Aristotle's respectful critique of his teacher Plato?",
        back: "'Dear is Plato, but dearer still is truth.' — Aristotle studied under Plato at the Academy for ~20 years before becoming his most significant critic.",
        keyWork: "Book of UGC · Unit 1 (p. 2)",
      },
      {
        id: "fc-ugc-2",
        category: "Unit 1 · Machiavelli",
        front:
          "Why is Machiavelli called the 'First Modern Political Thinker' in Shashank Tyagi's UGC book?",
        back: "Because he was the first to clearly separate politics from religious morality and treat statecraft as its own practical craft, written during his exile after the Florentine Republic collapsed in 1513.",
        keyWork: "Book of UGC · Unit 1 (p. 3)",
      },
      {
        id: "fc-ugc-3",
        category: "Unit 1 · Mao Zedong",
        front:
          "What was Mao's 1956 policy inviting open intellectual criticism before the Cultural Revolution?",
        back: "'Let a Hundred Flowers Bloom' (1956) — followed in the mid-1960s by the Cultural Revolution mobilizing student 'Red Guards' with Mao's Little Red Book.",
        keyWork: "Book of UGC · Unit 1",
      },
    ],
    mcqs: [
      {
        id: "mcq-ugc-1",
        topic: "Unit 1 · Western Political Thought",
        question:
          "In Shashank Tyagi's UGC NET book, which thinker's father was a court physician, often cited as the reason he approached political questions scientifically?",
        options: ["Plato", "Aristotle", "Machiavelli", "Thomas Hobbes"],
        correctIndex: 1,
        explanation:
          "Aristotle (p. 2 of Book of UGC): Called the Father of Political Science and Comparative Politics; his father was a court physician, influencing his empirical, scientific method.",
      },
      {
        id: "mcq-ugc-2",
        topic: "Unit 1 · Western Political Thought",
        question:
          "After the collapse of which republic in 1513 was Machiavelli imprisoned and forced into retirement, during which he wrote his most famous works?",
        options: [
          "Venetian Republic",
          "Florentine Republic",
          "Roman Republic",
          "Athenian Polis",
        ],
        correctIndex: 1,
        explanation:
          "As noted on page 3 of Book of UGC, Machiavelli held government positions in Florence and wrote his major works during exile after the Florentine Republic collapsed in 1513.",
      },
    ],
    classNotes: [
      {
        id: "cn-ugc-1",
        moduleNo: "Unit 1 · WPT",
        title: "Plato, Aristotle & Machiavelli — Final Revision",
        duration: "272-page Book",
        summary:
          "Covers Plato's Philosopher-King & Popper's critique, Aristotle's scientific method ('dearer still is truth'), and Machiavelli's separation of statecraft from Christian ethics.",
        keyTakeaways: [
          "Plato → Philosopher-King (no property/family) & Popper critique",
          "Aristotle → Father of Political Science & Comparative Politics",
          "Machiavelli → 1513 Florentine exile & secular statecraft",
        ],
        linkedPdfId: "ugc-notes",
      },
    ],
  },

  gs2: {
    key: "gs2",
    label: "GS Paper 2 · Indian Polity",
    eyebrow: "UPSC Mains · GS Paper 2",
    title: "GS Paper 2 · Polity, Governance & IR",
    description:
      "Constitutional foundations, Parliament & Judiciary, social justice, and International Relations current affairs — structured for high-scoring UPSC Mains answers.",
    books: [
      {
        id: "gs2-polity-book",
        unitLabel: "GS2 · Polity",
        badge: "Core Notes",
        title: "Indian Polity & Constitution",
        subtitle: "Preamble, Fundamental Rights, Parliament, Federalism & Bodies",
        cover: "/images/thumbnail/pdf_cover/paper1_sB.webp",
        pdfUrl: "/pdf/Paper 1 Part B Final (1).pdf",
        pagesHint: "Polity Book",
        topics: ["Fundamental Rights", "Parliamentary Committees", "Federalism", "Judiciary"],
      },
      {
        id: "gs2-ir-playlist",
        unitLabel: "Playlist · IR",
        badge: "Video Series",
        title: "IR Current Affairs",
        subtitle: "Starting with 'Is China Trying to Repeat 1962?' — Complete Series",
        cover: "/images/thumbnail/pdf_cover/current_affairGS.webp",
        pdfUrl: "/pdf/Paper 2 Part B Final (1).pdf",
        pagesHint: "IR Companion",
        topics: ["India–China", "Indo-Pacific", "West Asia", "Global Summits"],
        externalUrl:
          "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ",
      },
    ],
    pyqs: [
      {
        id: "pyq-gs2-1",
        year: "2024",
        paper: "GS Paper 2 · Polity",
        marks: "15 Marks",
        question:
          "Analyze the role of Parliamentary Committees in ensuring executive accountability in India. Why has the rate of bill referrals declined?",
        thinkers: ["Article 105", "DRSCs", "2nd ARC"],
        framework: {
          intro:
            "Highlight that Parliamentary Committees act as 'mini-legislatures' enabling non-partisan, technical scrutiny away from floor disruptions.",
          body: [
            "Cite PRS data showing declining referral rates from ~60–71% (14th–15th LS) to under 20% in recent sessions.",
            "Examine structural issues: lack of dedicated research staff, short tenures, and absence of mandatory referral.",
            "Suggest reforms: mandatory scrutiny of major bills, longer committee tenures, and public consultation.",
          ],
          conclusion:
            "Strengthening committees is vital to restore deliberative depth to Indian parliamentary democracy.",
        },
      },
    ],
    flashcards: [
      {
        id: "fc-gs2-1",
        category: "Constitutional Articles",
        front: "What is the significance of Article 142 of the Constitution?",
        back: "Empowers the Supreme Court to pass any decree or order necessary for doing 'complete justice' in any cause or matter pending before it.",
        keyWork: "Part V · Union Judiciary",
      },
      {
        id: "fc-gs2-2",
        category: "Governance",
        front: "What are the 3 pillars of Citizen's Charters (Sevottam)?",
        back: "1. Citizen's Charter implementation, 2. Public Grievance Redressal Mechanism, 3. Service Delivery Capability.",
        keyWork: "2nd ARC · 12th Report",
      },
    ],
    mcqs: [
      {
        id: "mcq-gs2-1",
        topic: "Constitutional Bodies",
        question:
          "Which Constitutional Amendment bifurcated the National Commission for Scheduled Castes and Scheduled Tribes into two separate commissions?",
        options: [
          "86th Amendment Act",
          "89th Amendment Act",
          "91st Amendment Act",
          "102nd Amendment Act",
        ],
        correctIndex: 1,
        explanation:
          "The 89th Constitutional Amendment Act, 2003 bifurcated the combined commission into NCSC (Article 338) and NCST (Article 338A).",
      },
    ],
    classNotes: [
      {
        id: "cn-gs2-1",
        moduleNo: "GS2 · Module 01",
        title: "Constitutional Morality & Transformative Constitutionalism",
        duration: "30 min read",
        summary:
          "Explains how Dr. Ambedkar's idea of Constitutional Morality guides modern Supreme Court rulings on equality, privacy, and institutional checks.",
        keyTakeaways: [
          "Ambedkar's Nov 1948 Constituent Assembly speech",
          "Navtej Singh Johar & Puttaswamy applications",
          "How to quote articles + judgments in 10-mark answers",
        ],
        linkedPdfId: "gs2-polity-book",
      },
    ],
  },
};
