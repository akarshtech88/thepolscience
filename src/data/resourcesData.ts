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
      "Updated Mains 2026 short notes, 8-year PYQ frameworks, active-recall flashcards, MCQs, and structured class notes from the desk of Shashank Tyagi.",
    books: [
      {
        id: "psir-p1-sa",
        unitLabel: "Paper 1 · Sec A",
        badge: "Short Notes · 2026",
        title: "Political Theory & Thought",
        subtitle:
          "Updated Mains 2026 Short Notes: Political Theory, Behaviouralism, Theories of State, Justice, Equality & Thinkers",
        cover: "/images/thumbnail/pdf_cover/paper1_partA.webp",
        pdfUrl: "/pdf/Paper 1A Footnotes.pdf",
        pagesHint: "46 Pages",
        topics: [
          "Political Theory & Approaches",
          "Theories of State",
          "Justice & Equality",
          "Indian & Western Thinkers",
        ],
      },
      {
        id: "psir-p1-sb",
        unitLabel: "Paper 1 · Sec B",
        badge: "Short Notes · 2026",
        title: "Indian Government & Politics",
        subtitle:
          "Updated Mains 2026 Short Notes: Freedom Struggle Strategies, Perspectives on INM, Constitution & Union Organs",
        cover: "/images/thumbnail/pdf_cover/paper1_partB.webp",
        pdfUrl: "/pdf/Paper 1B Footnotes.pdf",
        pagesHint: "38 Pages",
        topics: [
          "Freedom Struggle Strategies",
          "National Movement Perspectives",
          "Indian Constitution",
          "Union & Federal Organs",
        ],
      },
      {
        id: "psir-p2-sa",
        unitLabel: "Paper 2 · Sec A",
        badge: "Short Notes · 2026",
        title: "Comparative Politics & IR",
        subtitle:
          "Updated Mains 2026 Short Notes: Comparative Politics, Systems & Structural-Functional Approaches, IR & Global Bodies",
        cover: "/images/thumbnail/pdf_cover/paper2_partA.webp",
        pdfUrl: "/pdf/Paper 2A Footnotes.pdf",
        pagesHint: "39 Pages",
        topics: [
          "Comparative Politics",
          "Systems & Structural-Functional",
          "IR Theories",
          "Global Institutions",
        ],
      },
      {
        id: "psir-p2-sb",
        unitLabel: "Paper 2 · Sec B",
        badge: "Short Notes · 2026",
        title: "India and the World",
        subtitle:
          "Updated Mains 2026 Short Notes: Indian Foreign Policy, Non-Aligned Movement, South Asia & Global Powers",
        cover: "/images/thumbnail/pdf_cover/paper2_partB.webp",
        pdfUrl: "/pdf/Paper 2B Footnotes.pdf",
        pagesHint: "63 Pages",
        topics: [
          "Indian Foreign Policy",
          "Non-Aligned Movement",
          "India & South Asia",
          "Global South & Powers",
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
      {
        id: "psir-8yr-pyq",
        unitLabel: "Previous Years",
        badge: "2019–2025 Solved",
        title: "8 Year PSIR PYQ Solved",
        subtitle:
          "2019–2025 Complete Paper I & II Solved Previous Year Questions",
        cover: "/images/thumbnail/pdf_cover/8year_psirpyq.webp",
        pdfUrl: "/pdf/Book of 8 Year PSIR PYQ Solved 2019-25 (English).pdf",
        pagesHint: "Solved PYQs",
        topics: ["2019–2025 PYQs", "Model Solutions"],
      },
      {
        id: "psir-unit-weightage",
        unitLabel: "Strategy Guide",
        badge: "Trend Guide",
        title: "Unitwise Weightage",
        subtitle:
          "Paper I & Paper II Unit-wise Marks & Trend Analysis",
        cover: "/images/thumbnail/pdf_cover/unitwise_weightage.webp",
        pdfUrl: "/pdf/Unit wise weightage PSIR.pdf",
        pagesHint: "Unit Weightage",
        topics: ["Marks Trend", "Unit Priority"],
      },
    ],
    pyqs: [
      {
        id: "pyq-psir-1",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "10 Marks · 150 Words",
        question: "Resurgence of political theory",
        thinkers: ["Isaiah Berlin", "Leo Strauss", "John Rawls", "David Easton"],
        framework: {
          intro:
            "Explain the mid-20th century 'decline' debate (David Easton, Alfred Cobban) caused by behaviouralism's obsession with value-neutral facts.",
          body: [
            "Trace the revival led by Leo Strauss (normative philosophy), Isaiah Berlin (value pluralism), and John Rawls' A Theory of Justice (1971).",
            "Highlight post-behaviouralism's 'Credo of Relevance' (action + values) and new debates in feminism, multiculturalism, and environmentalism.",
          ],
          conclusion:
            "Conclude that normative political theory remains indispensable for evaluating justice, legitimacy, and democratic ideals.",
        },
      },
      {
        id: "pyq-psir-2",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "10 Marks · 150 Words",
        question: "Post-colonial theory of State",
        thinkers: ["Hamza Alavi", "Frantz Fanon", "Edward Said", "Partha Chatterjee"],
        framework: {
          intro:
            "Define the post-colonial state as a hybrid formation shaped by colonial bureaucratic legacies rather than organic indigenous evolution.",
          body: [
            "Explain Hamza Alavi's 'overdeveloped state' thesis: military-bureaucratic oligarchy dominating weak indigenous classes.",
            "Discuss Partha Chatterjee's distinction between 'civil society' and 'political society' and Edward Said's critique of Eurocentrism.",
          ],
          conclusion:
            "Note how post-colonial theory exposes why Western liberal state models struggle to capture Global South realities.",
        },
      },
      {
        id: "pyq-psir-3",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "Discuss B. R. Ambedkar's views on democracy and State socialism.",
        thinkers: ["Dr. B.R. Ambedkar", "John Dewey", "Fabian Socialists"],
        framework: {
          intro:
            "Define Ambedkar's conception of democracy as 'a mode of associated living' rooted in liberty, equality, and fraternity.",
          body: [
            "Explain his warning that political democracy cannot last without social and economic democracy.",
            "Analyze his blueprint of 'State Socialism' in States and Minorities (1947): nationalization of key industries, state-owned agricultural land, and constitutional safeguards.",
          ],
          conclusion:
            "Conclude that Ambedkar's synthesis of constitutionalism and state-led economic justice remains central to India's DPSP framework.",
        },
      },
      {
        id: "pyq-psir-4",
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
            "Explain how each limb represents a pillar of state capacity: leadership, bureaucracy, territory/population, borders, treasury, coercive/judicial authority, and alliances.",
            "Link to modern Indian statecraft: fiscal resilience (Kosha), border infrastructure (Durga), and multi-alignment (Mitra).",
          ],
          conclusion:
            "Highlight that Saptanga anticipates modern realist state-capacity metrics centuries before Machiavelli and Weber.",
        },
      },
      {
        id: "pyq-psir-5",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "20 Marks · 250 Words",
        question:
          '"Rights of the man are separate and independent of the State." Critically analyze the perspective of Laski.',
        thinkers: ["Harold Laski", "T.H. Green", "Jeremy Bentham"],
        framework: {
          intro:
            "Cite Laski's pluralist and social-welfare view of rights ('Every state is known by the rights it maintains').",
          body: [
            "Explain why Laski argues rights are prior to the state in moral validity — people use rights as members of society, not merely the state.",
            "Contrast with Bentham's legal theory ('rights are creatures of law') and examine Laski's insistence on state duty to guarantee conditions for personality development.",
          ],
          conclusion:
            "Conclude that Laski balances individual moral claims with positive state obligations.",
        },
      },
      {
        id: "pyq-psir-6",
        year: "2026",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          '"Fortune favours the brave." In the light of this statement, discuss Machiavelli\'s concepts of \'virtue\' and \'fortune\'.',
        thinkers: ["Niccolo Machiavelli", "Isaiah Berlin", "Quentin Skinner"],
        framework: {
          intro:
            "Situate Machiavelli's The Prince in Renaissance Italy's political instability, where statecraft required realism over Christian morality.",
          body: [
            "Define 'Virtu' (boldness, adaptability, fox-like cunning and lion-like strength) versus 'Fortuna' (unpredictable circumstances).",
            "Explain Machiavelli's metaphor that Fortune is like a raging river that can be tamed by building dykes and dams through Virtu.",
          ],
          conclusion:
            "Conclude that Machiavelli pioneered modern political realism by separating politics from theology.",
        },
      },
      {
        id: "pyq-psir-7",
        year: "2025",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "Explain how Rawls used the liberal and egalitarian perspective to develop his theory of justice.",
        thinkers: ["John Rawls", "Robert Nozick", "Michael Sandel"],
        framework: {
          intro:
            "Introduce Rawls' A Theory of Justice (1971) and his 'Justice as Fairness' framework combining liberal rights with egalitarian distribution.",
          body: [
            "Explain the Original Position and Veil of Ignorance leading to the two principles: Equal Basic Liberties (liberal) and the Difference Principle + Fair Equality of Opportunity (egalitarian).",
            "Note libertarian (Nozick) and communitarian (Sandel) critiques of Rawls' 'unencumbered self'.",
          ],
          conclusion:
            "Conclude that Rawls rescued liberal egalitarianism from utilitarian majoritarianism.",
        },
      },
      {
        id: "pyq-psir-8",
        year: "2025",
        paper: "Paper I · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "Explain how the slogan 'the personal is political' addresses the issue of women's oppression and discrimination",
        thinkers: ["Carol Hanisch", "Kate Millett", "Simone de Beauvoir"],
        framework: {
          intro:
            "Trace the slogan popularized by Carol Hanisch during second-wave radical feminism.",
          body: [
            "Challenge the classical liberal public-private divide that shielded family, marriage, and domestic labour from political scrutiny.",
            "Show how patriarchy operates inside private spaces (unpaid care work, domestic violence, reproductive autonomy) and requires legal-political reform.",
          ],
          conclusion:
            "Conclude that the slogan transformed feminist theory by exposing power relations in everyday life.",
        },
      },
      {
        id: "pyq-psir-9",
        year: "2026",
        paper: "Paper I · Sec B",
        marks: "10 Marks · 150 Words",
        question:
          "The Constitution of India was secular even before the word was included in the Preamble. Comment.",
        thinkers: ["Dr. B.R. Ambedkar", "Rajeev Bhargava", "Granville Austin"],
        framework: {
          intro:
            "Note that 'Secular' was inserted by the 42nd Amendment (1976), yet secularism was embedded in the original 1950 text.",
          body: [
            "Cite original provisions: Articles 14–16 (equality/non-discrimination), Articles 25–28 (freedom of religion), Articles 29–30 (minority rights), and Article 325 (common electoral roll).",
            "Apply Rajeev Bhargava's 'principled distance' model and Kesavananda Bharati (1973) recognizing secularism as Basic Structure.",
          ],
          conclusion:
            "Conclude that the 42nd Amendment merely made explicit what was already implicit in India's constitutional design.",
        },
      },
      {
        id: "pyq-psir-10",
        year: "2026",
        paper: "Paper I · Sec B",
        marks: "15 Marks · 200 Words",
        question:
          "Evaluate the Centre-State relation with reference to Article 293 and analyze its implications for the Indian federal structure.",
        thinkers: ["K.C. Wheare", "Granville Austin", "Sarkaria Commission"],
        framework: {
          intro:
            "Explain Article 293, which governs state borrowing powers and requires Union consent when a state has outstanding central loans.",
          body: [
            "Analyze fiscal federalism tensions: Centre's net borrowing ceilings vs. states' fiscal autonomy (e.g., Kerala's SC petition on borrowing limits).",
            "Evaluate implications for cooperative vs. coercive federalism and FRBM norms.",
          ],
          conclusion:
            "Recommend transparent, rule-based Finance Commission norms to balance macro-fiscal stability with state autonomy.",
        },
      },
      {
        id: "pyq-psir-11",
        year: "2026",
        paper: "Paper I · Sec B",
        marks: "10 Marks · 150 Words",
        question:
          "Ending proxy leadership in Panchayati Raj is a necessary step towards true grassroots democracy. Comment.",
        thinkers: ["Mahatma Gandhi", "Ashok Mehta Committee", "Evelyn Hust"],
        framework: {
          intro:
            "Define proxy leadership ('Sarpanch Pati' phenomenon) despite 33%–50% women's reservation under the 73rd Constitutional Amendment.",
          body: [
            "Identify causes: patriarchal social norms, low administrative literacy, and lack of independent financial/training support.",
            "Highlight remedies: capacity-building, strict accountability, women's SHG linkages, and digital governance.",
          ],
          conclusion:
            "Conclude that substantive representation must replace descriptive representation for genuine Gram Swaraj.",
        },
      },
      {
        id: "pyq-psir-12",
        year: "2025",
        paper: "Paper I · Sec B",
        marks: "15 Marks · 200 Words",
        question:
          "There is a debate on the procedure for appointment of the Chief Election Commissioner and Election Commissioners to the Election Commission of India. Analyse its various aspects",
        thinkers: ["Anoop Baranwal Case", "Dinesh Goswami Committee", "S.Y. Quraishi"],
        framework: {
          intro:
            "Reference Article 324(2) and the transition from executive-only appointments to the 2023 Chief Election Commissioner and Other Election Commissioners Act.",
          body: [
            "Contrast the Supreme Court's Anoop Baranwal (2023) committee (PM + LoP + CJI) with the 2023 Act (PM + Union Minister + LoP).",
            "Discuss concerns over executive dominance vs. parliamentary accountability and independence of the ECI.",
          ],
          conclusion:
            "Conclude that institutional neutrality requires bipartisan consensus and equal removal protections for all ECs.",
        },
      },
      {
        id: "pyq-psir-13",
        year: "2026",
        paper: "Paper II · Sec A",
        marks: "10 Marks · 150 Words",
        question:
          "What role does identity and technology play in the conceptualisation of Defensive realism?",
        thinkers: ["Kenneth Waltz", "Stephen Walt", "Alexander Wendt"],
        framework: {
          intro:
            "Define Defensive Realism (Waltz, Walt, Snyder): states seek security rather than endless power maximization under anarchy.",
          body: [
            "Explain how technology shapes the offense-defense balance (nuclear deterrence, cyber capabilities, precision strike).",
            "Analyze how identity/threat perception (Walt's Balance of Threat) explains why states react differently to capabilities of allies vs. rivals.",
          ],
          conclusion:
            "Conclude that integrating technology and threat-identity refines defensive realism's explanatory power.",
        },
      },
      {
        id: "pyq-psir-14",
        year: "2026",
        paper: "Paper II · Sec A",
        marks: "20 Marks · 250 Words",
        question:
          "NATO, the oldest surviving collective security system, is facing challenge of transactional coercion from its own biggest member. What future does NATO have amidst such developments?",
        thinkers: ["John Mearsheimer", "Robert Keohane", "Stephen Walt"],
        framework: {
          intro:
            "Contextualize NATO's Article 5 collective defence guarantee amid US burden-sharing demands and transactional diplomacy.",
          body: [
            "Analyze internal strains: 2%–5% defence spending pressure, US pivot to the Indo-Pacific, and European strategic autonomy debates.",
            "Evaluate realist skepticism vs. institutionalist resilience (institutional lock-in, Russia-Ukraine threat perception).",
          ],
          conclusion:
            "Conclude that NATO is likely to survive in a 'Europeanized' form with greater EU defence responsibility.",
        },
      },
      {
        id: "pyq-psir-15",
        year: "2026",
        paper: "Paper II · Sec A",
        marks: "20 Marks · 250 Words",
        question:
          "QUAD requires more robust architecture than the summit driven mode to tide over the current challenges. Elaborate.",
        thinkers: ["C. Raja Mohan", "Harsh V. Pant", "Ashley Tellis"],
        framework: {
          intro:
            "Trace the evolution of the Quadrilateral Security Dialogue (India, US, Japan, Australia) from 2007 to summit-level engagement.",
          body: [
            "Identify current limitations: lack of permanent secretariat, differing threat priorities on Russia/China, and reliance on informal working groups.",
            "Propose institutional upgrades: maritime domain awareness (IPMDA), critical tech & supply-chain resilience, and HADR coordination.",
          ],
          conclusion:
            "Conclude that functional institutionalization — without becoming a formal military alliance — can make QUAD durable.",
        },
      },
      {
        id: "pyq-psir-16",
        year: "2024",
        paper: "Paper II · Sec A",
        marks: "15 Marks · 200 Words",
        question:
          "What are the distinctive features of the post-modern state in the advanced capitalist economies? Analyse.",
        thinkers: ["Robert Cooper", "Bob Jessop", "Jürgen Habermas"],
        framework: {
          intro:
            "Contrast the Westphalian modern state with Robert Cooper's 'post-modern state' in advanced capitalist democracies.",
          body: [
            "Identify core features: pooled sovereignty (EU), rejection of force, mutual transparency, and regulatory governance.",
            "Examine Bob Jessop's shift from Keynesian Welfare State to Schumpeterian Competition State under globalization.",
          ],
          conclusion:
            "Conclude that post-modern interdependence internally coexists with realist pressures externally.",
        },
      },
      {
        id: "pyq-psir-17",
        year: "2026",
        paper: "Paper II · Sec B",
        marks: "20 Marks · 250 Words",
        question:
          "Accelerating of Chinese influence across South Asia is fundamentally reshaping the region's geopolitical landscape. This is a big foreign policy challenge for India. Analyse.",
        thinkers: ["S. Jaishankar", "C. Raja Mohan", "Shivshankar Menon"],
        framework: {
          intro:
            "Outline China's Belt and Road Initiative (BRI), port infrastructure (Hambantota, Gwadar), and defence ties across India's neighbourhood.",
          body: [
            "Assess strategic challenges: debt-trap leverage, 'String of Pearls', and domestic political shifts in Maldives, Bangladesh, Nepal, and Sri Lanka.",
            "Evaluate India's response: Neighbourhood First, SAGAR, BIMSTEC connectivity, credit lines, and nimble project delivery.",
          ],
          conclusion:
            "Conclude that India must combine economic delivery with asymmetric partnerships (Japan, US, EU) to preserve regional primacy.",
        },
      },
      {
        id: "pyq-psir-18",
        year: "2026",
        paper: "Paper II · Sec B",
        marks: "15 Marks · 200 Words",
        question:
          "\"The mother of all deals\" is a transformative milestone in Indo-EU trade relations. Elaborate on the new Security and Defence partnership.",
        thinkers: ["C. Raja Mohan", "Harsh V. Pant", "Garima Mohan"],
        framework: {
          intro:
            "Contextualize India-EU strategic convergence in a multipolar world marked by US-China rivalry and supply-chain de-risking.",
          body: [
            "Detail the trade-security linkage: Trade and Technology Council (TTC), Indo-Pacific maritime cooperation, defence co-production, and cyber/space dialogues.",
            "Note lingering divergences: CBAM, Ukraine-Russia stance, and data adequacy norms.",
          ],
          conclusion:
            "Conclude that the India-EU Security and Defence partnership anchors a resilient, multipolar Eurasian balance.",
        },
      },
      {
        id: "pyq-psir-19",
        year: "2025",
        paper: "Paper II · Sec B",
        marks: "20 Marks · 250 Words",
        question:
          "Critically analyze the different phases of India's foreign policy since independence. How justified, do you think, is S. Jaishankar's classification of the current phase as the phase of 'energetic diplomacy'?",
        thinkers: ["S. Jaishankar", "C. Raja Mohan", "Sumit Ganguly"],
        framework: {
          intro:
            "Cite S. Jaishankar's six phases from The India Way: Optimistic Non-Alignment, Realism & Recovery, Greater Realism, Multi-alignment, and Energetic Diplomacy.",
          body: [
            "Trace the evolution from Nehruvian idealism and Indira-era hard realism to post-1991 economic pragmatism and post-2014 multi-alignment.",
            "Assess 'energetic diplomacy': G20 Voice of Global South, QUAD + BRICS balancing, vaccine/digital diplomacy, and strategic autonomy.",
          ],
          conclusion:
            "Conclude that 'energetic diplomacy' captures India's proactive issue-based alignment as a 'Vishwamitra' power.",
        },
      },
      {
        id: "pyq-psir-20",
        year: "2024",
        paper: "Paper II · Sec B",
        marks: "15 Marks · 200 Words",
        question:
          '"India has of late, chosen to debunk non-alignment in its pursuit of multi-alignment." Comment.',
        thinkers: ["Shashi Tharoor", "S. Jaishankar", "Sunil Khilnani"],
        framework: {
          intro:
            "Contrast Cold War Non-Alignment (avoiding bloc politics) with contemporary Multi-Alignment (engaging all major powers simultaneously).",
          body: [
            "Illustrate multi-alignment: simultaneous membership in QUAD & I2U2 alongside BRICS & SCO, and independent stances on Ukraine and West Asia.",
            "Argue that rather than abandoning Non-Alignment's core principle of Strategic Autonomy, India has updated it for a multipolar era.",
          ],
          conclusion:
            "Conclude that multi-alignment is the 21st-century operationalization of India's enduring strategic autonomy.",
        },
      },
    ],
    flashcards: [
      {
        id: "fc-psir-1",
        category: "PSIR Quote Kit · Political Theory",
        front: "Who stated: 'Political theory is not an escape mechanism but an arduous calling'?",
        back: "John Plamenatz — defending political theory as a rigorous normative discipline rather than idle speculation.",
        keyWork: "PSIR Quote Kit · Political Theory",
      },
      {
        id: "fc-psir-2",
        category: "PSIR Quote Kit · Political Theory",
        front: "Who remarked: 'In politics, refusing to decide is simply deciding to allow others to decide for you'?",
        back: "Robert Dahl (Modern Political Analysis, 1991) — emphasizing that political neutrality or inaction still shapes power outcomes.",
        keyWork: "PSIR Quote Kit · Political Theory",
      },
      {
        id: "fc-psir-3",
        category: "PSIR Quote Kit · Political Theory",
        front: "Who said: 'When we ignore values, it is like not making any difference between pure water and dirty water'?",
        back: "Leo Strauss — critiquing behaviouralism's fact-value dichotomy and advocating the revival of normative political philosophy.",
        keyWork: "PSIR Quote Kit · Political Theory",
      },
      {
        id: "fc-psir-4",
        category: "PSIR Quote Kit · State",
        front: "Who stated: 'Will, not force, is the basis of the state' and 'The role of the state is to hinder the hindrances that come in the path of liberty'?",
        back: "T. H. Green (Positive Liberalism) — arguing that legitimate state authority rests on moral will and enables positive freedom.",
        keyWork: "PSIR Quote Kit · State & Liberty",
      },
      {
        id: "fc-psir-5",
        category: "PSIR Quote Kit · State",
        front: "Who wrote: 'The State is the keystone of social architecture. It moulds the form and substance of the myriad human lives with whose destinies it is charged'?",
        back: "Harold Laski — highlighting the central coordinating role of the modern welfare state.",
        keyWork: "PSIR Quote Kit · State",
      },
      {
        id: "fc-psir-6",
        category: "PSIR Quote Kit · Justice",
        front: "Who said: 'Each person possesses an inviolability founded on justice that even the welfare of society as a whole cannot override'?",
        back: "John Rawls — rejecting utilitarianism's willingness to sacrifice individual rights for aggregate utility.",
        keyWork: "PSIR Quote Kit · Justice",
      },
      {
        id: "fc-psir-7",
        category: "PSIR Quote Kit · Justice",
        front: "Who called progressive taxation 'bonded labour' that goes against human dignity, advocating a Minimal State?",
        back: "Robert Nozick — in his Entitlement Theory of Justice, any state role beyond protection against force, theft, and contract fraud violates self-ownership.",
        keyWork: "PSIR Quote Kit · Justice",
      },
      {
        id: "fc-psir-8",
        category: "PSIR Quote Kit · Justice",
        front: "Who argued: 'Justice cannot be secured by isolated individuals seeking personal profit but by those who create a deeper commonality through shared self-understanding'?",
        back: "Michael Sandel — representing the Communitarian critique of Rawls' atomistic 'unencumbered self'.",
        keyWork: "PSIR Quote Kit · Justice",
      },
      {
        id: "fc-psir-9",
        category: "PSIR Quote Kit · Equality",
        front: "Who wrote: 'No citizen should be wealthy enough to buy another and none poor enough to be forced to sell himself'?",
        back: "Jean-Jacques Rousseau — defining substantive equality as preventing extreme economic domination.",
        keyWork: "PSIR Quote Kit · Equality",
      },
      {
        id: "fc-psir-10",
        category: "PSIR Quote Kit · Equality",
        front: "Who stated: 'From the fact that people are very different, it follows that if we treat them equally, the result must be inequality in their actual position'?",
        back: "F. A. Hayek — critiquing egalitarian outcome-based redistribution from a neo-liberal perspective.",
        keyWork: "PSIR Quote Kit · Equality",
      },
      {
        id: "fc-psir-11",
        category: "PSIR Quote Kit · Liberty",
        front: "Who warned: 'We are entering an era of political equality. But economically and socially, we remain a deeply unequal society. Unless we resolve this contradiction, inequality will destroy our democracy'?",
        back: "Dr. B. R. Ambedkar — his famous Constituent Assembly warning on the gap between political and socio-economic democracy.",
        keyWork: "PSIR Quote Kit · Liberty & Democracy",
      },
      {
        id: "fc-psir-12",
        category: "PSIR Quote Kit · Rights",
        front: "Who stated: 'Rights, properly so called, are the creatures of law properly so called; real laws give birth to real rights'?",
        back: "Jeremy Bentham — representing the Legal Theory of Rights and dismissing natural rights as 'nonsense upon stilts'.",
        keyWork: "PSIR Quote Kit · Rights",
      },
      {
        id: "fc-psir-13",
        category: "PSIR Quote Kit · Democracy",
        front: "Who defined democracy as 'an institutional arrangement in which individuals acquire the power to decide by means of a competitive struggle for the people's vote'?",
        back: "Joseph A. Schumpeter — the foundational Elite/Procedural theory of democracy.",
        keyWork: "PSIR Quote Kit · Democracy",
      },
      {
        id: "fc-psir-14",
        category: "PSIR Quote Kit · Power",
        front: "Who stated: 'Power is never the property of an individual; it belongs to a group and remains in existence only so long as the group keeps together'?",
        back: "Hannah Arendt — distinguishing consensual collective 'power' from instrumental 'violence'.",
        keyWork: "PSIR Quote Kit · Power, Ideology & Legitimacy",
      },
      {
        id: "fc-psir-15",
        category: "PSIR Quote Kit · Power",
        front: "Who remarked: 'Power is everywhere, diffused and embodied in discourse, knowledge and regimes of truth'?",
        back: "Michel Foucault — conceptualizing power as a capillary, productive network rather than top-down sovereign command.",
        keyWork: "PSIR Quote Kit · Power, Ideology & Legitimacy",
      },
      {
        id: "fc-psir-16",
        category: "PSIR Quote Kit · Ideologies",
        front: "Who wrote: 'Socialism is like a hat that has lost its shape because everyone wears it'?",
        back: "C. E. M. Joad — illustrating the wide ideological diversity within socialist thought.",
        keyWork: "PSIR Quote Kit · Political Ideologies",
      },
      {
        id: "fc-psir-17",
        category: "PSIR Quote Kit · Ideologies",
        front: "Who stated: 'One is not born, but rather becomes a woman'?",
        back: "Simone de Beauvoir — highlighting that gender roles are socially constructed rather than biologically predetermined.",
        keyWork: "PSIR Quote Kit · Feminism",
      },
      {
        id: "fc-psir-18",
        category: "PSIR Quote Kit · Indian Thinkers",
        front: "Who wrote: 'In the happiness of his subjects lies the happiness of the king; in the welfare of his subjects lies his welfare'?",
        back: "Kautilya (Arthashastra) — grounding realist statecraft in Yogakshema (public welfare).",
        keyWork: "PSIR Quote Kit · Indian Political Thinkers",
      },
      {
        id: "fc-psir-19",
        category: "PSIR Quote Kit · Indian Thinkers",
        front: "Who said: 'I look upon an increase in the power of the state with the greatest fear, because... it does the greatest harm to mankind by destroying individuality'?",
        back: "Mahatma Gandhi — advocating decentralized Gram Swaraj over the centralized modern state.",
        keyWork: "PSIR Quote Kit · Indian Political Thinkers",
      },
      {
        id: "fc-psir-20",
        category: "PSIR Quote Kit · Western Thinkers",
        front: "Who remarked: 'One can be either Platonic, or anti-Platonic, but can never be non-Platonic'?",
        back: "Karl Popper — acknowledging Plato's foundational influence on all subsequent Western political philosophy.",
        keyWork: "PSIR Quote Kit · Western Political Thinkers",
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
          "John Plamenatz made this statement (PSIR Quote Kit, p. 1), defending political theory as a rigorous normative discipline.",
      },
      {
        id: "mcq-psir-2",
        topic: "PSIR Quote Kit · Political Theory",
        question:
          "Who stated: 'When we ignore values, it is like not making any difference between pure water and dirty water'?",
        options: [
          "David Easton",
          "Leo Strauss",
          "C. Wright Mills",
          "Andrew Hacker",
        ],
        correctIndex: 1,
        explanation:
          "Leo Strauss made this remark (PSIR Quote Kit, p. 1) while critiquing value-free behaviouralism.",
      },
      {
        id: "mcq-psir-3",
        topic: "PSIR Quote Kit · State",
        question:
          "Which thinker stated: 'Will, not force, is the basis of the state'?",
        options: [
          "Robert M. MacIver",
          "T. H. Green",
          "Harold Laski",
          "Thomas Hobbes",
        ],
        correctIndex: 1,
        explanation:
          "T. H. Green (PSIR Quote Kit, p. 2) argued that moral will and common good—not mere coercion—form the basis of the state.",
      },
      {
        id: "mcq-psir-4",
        topic: "PSIR Quote Kit · Justice",
        question:
          "Who described progressive taxation as 'bonded labour' that violates human dignity?",
        options: [
          "John Rawls",
          "Robert Nozick",
          "F. A. Hayek",
          "Ronald Dworkin",
        ],
        correctIndex: 1,
        explanation:
          "Robert Nozick (PSIR Quote Kit, p. 3) argued in his libertarian Entitlement Theory that taxing earnings to redistribute violates self-ownership.",
      },
      {
        id: "mcq-psir-5",
        topic: "PSIR Quote Kit · Equality",
        question:
          "Who wrote: 'Nobody will be small enough that he will be unable to take the shelter of law and nobody will be big enough that he will not be accountable to law'?",
        options: [
          "J. R. Lucas",
          "Ernest Barker",
          "D. D. Raphael",
          "R. H. Tawney",
        ],
        correctIndex: 0,
        explanation:
          "J. R. Lucas made this statement on equality before the law (PSIR Quote Kit, p. 3).",
      },
      {
        id: "mcq-psir-6",
        topic: "PSIR Quote Kit · Liberty",
        question:
          "Who remarked: 'There is only one solution of liberty and it lies in equality. Liberty without equality can degenerate into a license of the few'?",
        options: [
          "A. F. Pollard",
          "Jeremy Bentham",
          "Herbert Spencer",
          "Isaiah Berlin",
        ],
        correctIndex: 0,
        explanation:
          "Pollard stated this (PSIR Quote Kit, p. 4), highlighting the interdependence of liberty and equality.",
      },
      {
        id: "mcq-psir-7",
        topic: "PSIR Quote Kit · Rights",
        question:
          "Who stated: 'Rights, properly so called, are the creatures of law properly so called; real laws give birth to real rights'?",
        options: [
          "John Locke",
          "Jeremy Bentham",
          "Bernard Bosanquet",
          "L. T. Hobhouse",
        ],
        correctIndex: 1,
        explanation:
          "Jeremy Bentham (PSIR Quote Kit, p. 5) articulated the Legal Theory of Rights.",
      },
      {
        id: "mcq-psir-8",
        topic: "PSIR Quote Kit · Democracy",
        question:
          "Who observed: 'Democracy is the way to give people the greatest illusion of power, while allowing them the smallest amount in reality'?",
        options: [
          "Walter Bagehot",
          "Joseph Schumpeter",
          "C. B. Macpherson",
          "Robert Dahl",
        ],
        correctIndex: 0,
        explanation:
          "Walter Bagehot made this critical observation (PSIR Quote Kit, p. 6).",
      },
      {
        id: "mcq-psir-9",
        topic: "PSIR Quote Kit · Power",
        question:
          "Who wrote: 'In political activity, men sail a boundless and bottomless sea'?",
        options: [
          "Michael Oakeshott",
          "Karl Popper",
          "Bertrand Russell",
          "H. V. Wiseman",
        ],
        correctIndex: 0,
        explanation:
          "Conservative philosopher Michael Oakeshott used this metaphor (PSIR Quote Kit, p. 7) to emphasize tradition and prudence over abstract rationalism.",
      },
      {
        id: "mcq-psir-10",
        topic: "PSIR Quote Kit · Ideologies",
        question:
          "Who popularized the slogan 'Personal is Political' in feminist theory?",
        options: [
          "Simone de Beauvoir",
          "Carol Hanisch",
          "Mary Wollstonecraft",
          "Betty Friedan",
        ],
        correctIndex: 1,
        explanation:
          "Carol Hanisch is credited with popularizing 'Personal is Political' (PSIR Quote Kit, p. 8).",
      },
      {
        id: "mcq-psir-11",
        topic: "PSIR Quote Kit · Ideologies",
        question:
          "Who defined Fascism as 'the destruction of liberal ideas and institutions in the interest of those who own the instruments of economic power'?",
        options: [
          "Benito Mussolini",
          "Harold Laski",
          "Oswald Mosley",
          "Johann Gottfried Herder",
        ],
        correctIndex: 1,
        explanation:
          "Harold Laski offered this Marxist-leaning critique of fascism (PSIR Quote Kit, p. 8).",
      },
      {
        id: "mcq-psir-12",
        topic: "PSIR Quote Kit · Indian Thinkers",
        question:
          "Who said: 'By the word qaum, I mean both Hindus and Muslims... we lie on one soil, are governed by the one and the same ruler'?",
        options: [
          "Mahatma Gandhi",
          "Sir Syed Ahmed Khan",
          "Sri Aurobindo",
          "M. N. Roy",
        ],
        correctIndex: 1,
        explanation:
          "Sir Syed Ahmed Khan made this statement in his early composite-nationalism phase (PSIR Quote Kit, p. 9).",
      },
      {
        id: "mcq-psir-13",
        topic: "PSIR Quote Kit · Indian Thinkers",
        question:
          "Who warned: 'Democracy in this country is like a summer sapling. Without social unity, the roots of sapling cannot be strengthened'?",
        options: [
          "Jawaharlal Nehru",
          "Dr. B. R. Ambedkar",
          "Mahatma Gandhi",
          "Kautilya",
        ],
        correctIndex: 1,
        explanation:
          "Dr. B. R. Ambedkar gave this warning (PSIR Quote Kit, p. 10), stressing social democracy as the foundation of political democracy.",
      },
      {
        id: "mcq-psir-14",
        topic: "PSIR Quote Kit · Western Thinkers",
        question:
          "Who stated: 'State does not come out of oak or rock, it is inherited in the mind of the people living in the state'?",
        options: [
          "Aristotle",
          "Plato",
          "Socrates",
          "Immanuel Kant",
        ],
        correctIndex: 1,
        explanation:
          "Plato made this argument in The Republic (PSIR Quote Kit, p. 11), linking the character of the state to the soul of its citizens.",
      },
      {
        id: "mcq-psir-15",
        topic: "PSIR Quote Kit · Western Thinkers",
        question:
          "Which thinker wrote: 'The authority of a statesman is different from the authority of masters'?",
        options: [
          "Plato",
          "Aristotle",
          "Niccolo Machiavelli",
          "John Locke",
        ],
        correctIndex: 1,
        explanation:
          "Aristotle (PSIR Quote Kit, p. 11) distinguished constitutional political rule over free citizens from despotic household mastery.",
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
        unitLabel: "Starter Kit",
        badge: "UGC NET / JRF",
        title: "UGC NET Basic Kit",
        subtitle:
          "Syllabus Roadmap, Thinker Matrix & Preparation Strategy by Shashank Tyagi Sir",
        cover: "/images/thumbnail/pdf_cover/ugc_netbasickit.webp",
        pdfUrl: "/pdf/UGC NET- Basic Kit (English) (1).pdf",
        pagesHint: "7 Pages",
        topics: ["Syllabus Roadmap", "Thinker Matrix", "Exam Strategy"],
      },
    ],
    pyqs: [
      {
        id: "pyq-ugc-1",
        year: "2024 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who stated: 'There is nothing absolute in management affairs. Seldom do we have to apply the same principle twice as in identical conditions; allowance must be made for different changing circumstances'?",
        thinkers: ["Henri Fayol", "Max Weber", "Peter Drucker"],
        framework: {
          intro:
            "Correct Answer: Henri Fayol (Book of UGC, Unit 6 PYQs, p. 135).",
          body: [
            "Fayol emphasized flexibility in administrative principles — principles must adapt to changing circumstances rather than being applied rigidly.",
            "He authored General and Industrial Management (1916) and Administrative Theory of the State (1923), defining five functions (POCCC): Planning, Organising, Commanding, Coordinating, Controlling.",
          ],
          conclusion:
            "Key UGC takeaway: Fayol combined universal applicability of management principles with situational flexibility.",
        },
      },
      {
        id: "pyq-ugc-2",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question: "Who coined the famous acronym 'POSDCORB'?",
        thinkers: ["Luther Gulick", "Lyndall Urwick", "Henri Fayol"],
        framework: {
          intro:
            "Correct Answer: Gulick and Urwick (1937) (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "POSDCORB stands for Planning, Organizing, Staffing, Directing, Coordinating, Reporting, and Budgeting.",
            "Note the classic exam trap: 'Controlling' belongs to Fayol's POCCC, not Gulick & Urwick's POSDCORB.",
          ],
          conclusion:
            "Associate POSDCORB with Gulick & Urwick (1937) and the Classical/Managerial view of Public Administration.",
        },
      },
      {
        id: "pyq-ugc-3",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question: "Who wrote 'Reinventing Government' (1992)?",
        thinkers: ["David Osborne", "Ted Gaebler", "Christopher Hood"],
        framework: {
          intro:
            "Correct Answer: Osborne and Gaebler (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "Their 1992 book popularized entrepreneurial governance — a government that 'steers rather than rows'.",
            "Closely linked to Christopher Hood's New Public Management (NPM), coined in 1991.",
          ],
          conclusion:
            "Remember the pair: Osborne & Gaebler → Reinventing Government (1992); Christopher Hood → NPM (1991).",
        },
      },
      {
        id: "pyq-ugc-4",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who is called the father of 'Comparative Public Administration'?",
        thinkers: ["Fred Riggs", "Edward Weidner", "Ferrel Heady"],
        framework: {
          intro:
            "Correct Answer: Fred Riggs (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "Riggs pioneered the Ecological Approach, arguing Western administrative models fail in developing societies because they ignore socio-cultural environments.",
            "He formulated the Fused–Prismatic–Diffracted models, with 'Sala' as the administrative subsystem of a prismatic society.",
          ],
          conclusion:
            "Key pairing: Fred Riggs = Comparative Public Administration + Ecological Approach; George F. Gant = Father of Development Administration.",
        },
      },
      {
        id: "pyq-ugc-5",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "In 1989, the World Bank conceptualised 'Governance' in the context of which region?",
        thinkers: ["World Bank", "Sub-Saharan Africa", "Good Governance"],
        framework: {
          intro:
            "Correct Answer: Sub-Saharan Africa (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "In its 1989 report 'Sub-Saharan Africa: From Crisis to Sustainable Growth', the World Bank diagnosed a 'crisis of governance'.",
            "This launched the global Good Governance agenda focusing on accountability, transparency, and rule of law.",
          ],
          conclusion:
            "Remember the landmark year and region: World Bank + Governance = 1989, Sub-Saharan Africa.",
        },
      },
      {
        id: "pyq-ugc-6",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who said that 'Public Administration is the accomplishment of politically determined objectives'?",
        thinkers: ["Dimock and Dimock", "Woodrow Wilson", "L.D. White"],
        framework: {
          intro:
            "Correct Answer: Dimock and Dimock (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "Contrast key definitions: Woodrow Wilson called it 'detailed and systematic execution of public law'; L.D. White emphasized 'management of men and materials'.",
            "Dimock and Dimock focused on accomplishing politically determined objectives.",
          ],
          conclusion:
            "High-frequency UGC NET question type: Match the scholar with their exact definition of Public Administration.",
        },
      },
      {
        id: "pyq-ugc-7",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who has been the most prominent among the Chicago school economists?",
        thinkers: ["Milton Friedman", "F.A. Hayek", "Adam Smith"],
        framework: {
          intro:
            "Correct Answer: Milton Friedman (Book of UGC, Unit 6 PYQs, p. 134).",
          body: [
            "Milton Friedman championed monetarism, deregulation, and free-market capitalism at the University of Chicago.",
            "Often paired with F.A. Hayek (Austrian School) as key intellectual architects of neoliberalism.",
          ],
          conclusion:
            "Keep Chicago School = Milton Friedman distinct from Austrian School = Carl Menger / F.A. Hayek.",
        },
      },
      {
        id: "pyq-ugc-8",
        year: "2021 · Unit 6",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Arrange the following public policy books chronologically: (A) Yehezkel Dror — Public Policy Making Re-examined; (B) Thomas R. Dye — Understanding Public Policy; (C) Mohit Bhattacharya — New Horizons of Public Administration; (D) James E. Anderson — Public Policy Making.",
        thinkers: ["Yehezkel Dror", "Thomas R. Dye", "James E. Anderson"],
        framework: {
          intro:
            "Correct Sequence: A → B → C → D (Book of UGC, Unit 6 PYQs, p. 135).",
          body: [
            "Yehezkel Dror's Public Policy Making Re-examined (1968) came first, followed by Thomas R. Dye's Understanding Public Policy (1972).",
            "Mohit Bhattacharya's New Horizons of Public Administration and James E. Anderson's Public Policy Making followed later.",
          ],
          conclusion:
            "Chronology of books/authors is one of the highest-weightage patterns in UGC NET Paper II.",
        },
      },
      {
        id: "pyq-ugc-9",
        year: "Unit 1 · WPT",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who criticized Plato's communism of family by arguing that 'everyone's child' easily becomes 'nobody's child', making the scheme impractical?",
        thinkers: ["Karl Popper", "Aristotle", "Plato"],
        framework: {
          intro:
            "From Book of UGC (Unit 1, p. 2): Both Aristotle and Karl Popper critiqued Plato's abolition of private family for the guardian class.",
          body: [
            "Karl Popper specifically argued that 'everyone's child' easily becomes 'nobody's child', undermining emotional care and responsibility.",
            "Popper also critiqued Plato's Philosopher-King model as an early form of authoritarianism.",
          ],
          conclusion:
            "Key UGC takeaway: Connect 'everyone's child becomes nobody's child' directly to Plato's communism of family critiques.",
        },
      },
      {
        id: "pyq-ugc-10",
        year: "Unit 2 · Concepts",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Which framework categorizing human rights into three successive 'generations' (civil-political, socio-economic, and collective/environmental) was proposed in 1979?",
        thinkers: ["Karel Vasak", "Ronald Dworkin", "T.H. Marshall"],
        framework: {
          intro:
            "Correct Answer: Karel Vasak (1979) (Book of UGC, Unit 2 Practice Set, p. 18).",
          body: [
            "1st Generation: Civil and Political Rights (negative rights / liberty); 2nd Generation: Socio-Economic Rights (positive rights / equality); 3rd Generation: Cultural, Collective, and Environmental Rights (fraternity).",
            "Contrast with T.H. Marshall's 1950 citizenship sequence: Civil (18th c.) → Political (19th c.) → Social (20th c.).",
          ],
          conclusion:
            "Three Generations of Human Rights (1979) = Czech jurist Karel Vasak.",
        },
      },
      {
        id: "pyq-ugc-11",
        year: "Unit 2 · Concepts",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Arrange Samuel Huntington's 'waves of democratization' in correct chronological order.",
        thinkers: ["Samuel P. Huntington", "Arend Lijphart", "Fareed Zakaria"],
        framework: {
          intro:
            "Correct Sequence: First Wave (1828–1926) → Second Wave (post-WWII to 1962) → Third Wave (1974 onwards) (Book of UGC, Unit 2, p. 19).",
          body: [
            "Presented in Huntington's 'The Third Wave: Democratization in the Twentieth Century' (1991).",
            "Each wave was followed by a 'reverse wave' of democratic backsliding.",
          ],
          conclusion:
            "Remember the starting dates: 1828 (First), post-1945 (Second), and 1974 Portugal's Carnation Revolution (Third).",
        },
      },
      {
        id: "pyq-ugc-12",
        year: "Unit 9 · IR",
        paper: "UGC NET · Paper II",
        marks: "2 Marks",
        question:
          "Who wrote 'The Anarchical Society' (1977), a foundational work of the English School of International Relations?",
        thinkers: ["Hedley Bull", "Martin Wight", "Kenneth Waltz"],
        framework: {
          intro:
            "Correct Answer: Hedley Bull (Book of UGC, Unit 9 Practice Set, p. 212).",
          body: [
            "The English School charts a middle path between Realism and Idealism, arguing that even under anarchy, states form an 'international society' bound by shared rules, norms, and institutions.",
            "Martin Wight categorized IR thought into three traditions: Realist (Hobbesian), Rationalist (Grotian), and Revolutionist (Kantian).",
          ],
          conclusion:
            "Link 'Anarchical Society (1977)' + 'International Society' directly to Hedley Bull.",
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
        back: "Because he was the first to clearly separate politics from religious morality and treat statecraft as its own practical craft, written during exile after the Florentine Republic collapsed in 1513.",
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
      {
        id: "fc-ugc-4",
        category: "Unit 2 · Liberty",
        front:
          "What is Benjamin Constant's (1819) distinction between 'Liberty of the Ancients' and 'Liberty of the Moderns'?",
        back: "Ancients' liberty = direct collective participation in public decisions (with restrictions on private life). Moderns' liberty = personal independence and individual rights exercised through representation.",
        keyWork: "Book of UGC · Unit 2 (p. 16)",
      },
      {
        id: "fc-ugc-5",
        category: "Unit 2 · Equality & Justice",
        front:
          "Who introduced 'Complex Equality' in 'Spheres of Justice' (1983), and what does it mean?",
        back: "Michael Walzer — different social goods (wealth, education, health, office) belong to distinct spheres; justice means preventing dominance of one good (like money) across all spheres.",
        keyWork: "Book of UGC · Unit 2 (p. 16)",
      },
      {
        id: "fc-ugc-6",
        category: "Unit 2 · Equality",
        front:
          "What is Ronald Dworkin's 'Envy Test' in his theory of Equality of Resources?",
        back: "A distribution is fair when no individual has a justified reason to envy another's resource bundle, because holdings reflect personal choices rather than unchosen circumstances.",
        keyWork: "Book of UGC · Unit 2 (p. 16)",
      },
      {
        id: "fc-ugc-7",
        category: "Unit 2 · Democracy",
        front:
          "What are the four pillars of Arend Lijphart's 'Consociational Democracy' for plural societies?",
        back: "(1) Executive power-sharing (grand coalition), (2) Segmental autonomy, (3) Proportionality, and (4) Mutual veto rights.",
        keyWork: "Book of UGC · Unit 2 (p. 19)",
      },
      {
        id: "fc-ugc-8",
        category: "Unit 2 · Power",
        front:
          "What are Steven Lukes' Three Dimensions of Power, and Kenneth Boulding's Three Faces of Power?",
        back: "Lukes: (1) Decision-making, (2) Non-decision-making / agenda-setting, (3) Ideological power (shaping preferences). Boulding: Stick (threat), Deal (economic), Kiss (integrative).",
        keyWork: "Book of UGC · Unit 2 (p. 19)",
      },
      {
        id: "fc-ugc-9",
        category: "Unit 2 · Sovereignty",
        front:
          "Who wrote 'Six Books of the Commonwealth' establishing sovereignty as absolute, permanent, and indivisible?",
        back: "Jean Bodin (16th century) — first systematized the modern concept of sovereignty.",
        keyWork: "Book of UGC · Unit 2 (p. 19)",
      },
      {
        id: "fc-ugc-10",
        category: "Unit 2 · Citizenship",
        front:
          "What is T.H. Marshall's evolutionary sequence in 'Citizenship and Social Class' (1950)?",
        back: "Civil citizenship (18th c. legal liberties) → Political citizenship (19th c. suffrage) → Social citizenship (20th c. welfare rights).",
        keyWork: "Book of UGC · Unit 2 (p. 20)",
      },
      {
        id: "fc-ugc-11",
        category: "Unit 6 · Public Admin",
        front:
          "What are the three stages of Herbert Simon's decision-making process?",
        back: "(1) Intelligence (scanning environment & identifying problem), (2) Design (developing & analysing alternatives), (3) Choice (selecting one alternative).",
        keyWork: "Book of UGC · Unit 6 (p. 139)",
      },
      {
        id: "fc-ugc-12",
        category: "Unit 6 · Public Admin",
        front:
          "In Fred Riggs' Prismatic Society, what do 'Sala', 'Heterogeneity', 'Formalism', and 'Clects' mean?",
        back: "Sala = prismatic administrative subsystem; Heterogeneity = conflicting systems side by side; Formalism = gap between rules and behaviour; Clects = clubs + sects.",
        keyWork: "Book of UGC · Unit 6 (p. 139–140)",
      },
      {
        id: "fc-ugc-13",
        category: "Unit 6 · Public Admin",
        front:
          "Who introduced Management by Objectives (MBO) in 'The Practice of Management' (1954)?",
        back: "Peter Drucker ('Father of Modern Management') — also known as Management by Results (MBR), later refined with George T. Doran's SMART criteria (1981).",
        keyWork: "Book of UGC · Unit 6 (p. 133)",
      },
      {
        id: "fc-ugc-14",
        category: "Unit 9 · IR",
        front:
          "Who wrote 'The Twenty Years' Crisis' (1939), and what did he call the Idealists?",
        back: "E.H. Carr — he called the interwar idealists 'utopians' for ignoring power politics, marking the First Great Debate in IR.",
        keyWork: "Book of UGC · Unit 9 (p. 211)",
      },
      {
        id: "fc-ugc-15",
        category: "Unit 9 · IR",
        front:
          "Who stated 'Theory is always for someone and for some purpose', and what two theory types did he distinguish?",
        back: "Robert Cox (father of Critical International Theory, 1981) — distinguished 'problem-solving theory' (accepts existing order) from 'critical theory' (questions origins and seeks transformation).",
        keyWork: "Book of UGC · Unit 9 (p. 212)",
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
          "Aristotle (Book of UGC, p. 2): Called the Father of Political Science and Comparative Politics; his father was a court physician, influencing his empirical, scientific method.",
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
          "Book of UGC (p. 3): Machiavelli held government positions in Florence and wrote his major works during exile after the Florentine Republic collapsed in 1513.",
      },
      {
        id: "mcq-ugc-3",
        topic: "Unit 2 · Political Concepts",
        question:
          "Which political philosopher introduced the concept of 'complex equality' in the book 'Spheres of Justice' (1983)?",
        options: [
          "Ronald Dworkin",
          "Michael Walzer",
          "John Rawls",
          "Amartya Sen",
        ],
        correctIndex: 1,
        explanation:
          "Book of UGC (p. 16): Michael Walzer argued that different social goods belong to distinct spheres and justice prevents one good (like money) from dominating across spheres.",
      },
      {
        id: "mcq-ugc-4",
        topic: "Unit 2 · Political Concepts",
        question:
          "Robert Nozick's entitlement theory of justice, outlined in 'Anarchy, State, and Utopia', rests on three principles. Which of the following is NOT one of them?",
        options: [
          "Principle of Just Acquisition",
          "Principle of Just Transfer",
          "Principle of Rectification",
          "Principle of Redistribution",
        ],
        correctIndex: 3,
        explanation:
          "Book of UGC (p. 17): Nozick's three principles are Just Acquisition, Just Transfer, and Rectification; he opposed patterned redistribution.",
      },
      {
        id: "mcq-ugc-5",
        topic: "Unit 2 · Political Concepts",
        question:
          "Which theorist described rights as 'trumps', signifying their capacity to override other competing considerations?",
        options: [
          "T.H. Green",
          "Ronald Dworkin",
          "Harold Laski",
          "Edmund Burke",
        ],
        correctIndex: 1,
        explanation:
          "Book of UGC (p. 18): Ronald Dworkin formulated rights as 'trumps' over ordinary policy goals.",
      },
      {
        id: "mcq-ugc-6",
        topic: "Unit 2 · Political Concepts",
        question:
          "C.B. Macpherson criticized classical liberal individualism, which treated individuals as proprietors of their own capacities with no inherent social responsibility, by terming it:",
        options: [
          "Ethical individualism",
          "Possessive individualism",
          "Atomistic individualism",
          "Rational individualism",
        ],
        correctIndex: 1,
        explanation:
          "Book of UGC (p. 20): Macpherson termed classical liberalism's self-owning individual model 'Possessive Individualism'.",
      },
      {
        id: "mcq-ugc-7",
        topic: "Unit 2 · Political Concepts",
        question:
          "The term coined by economist John Williamson in 1989 to describe ten market-oriented policy prescriptions promoted for developing economies is:",
        options: [
          "The New Right",
          "Third Way",
          "Washington Consensus",
          "Invisible Hand doctrine",
        ],
        correctIndex: 2,
        explanation:
          "Book of UGC (p. 20): John Williamson coined 'Washington Consensus' in 1989.",
      },
      {
        id: "mcq-ugc-8",
        topic: "Unit 6 · Public Administration",
        question:
          "Which of the following is NOT a component of POSDCORB, coined by Gulick and Urwick (1937)?",
        options: ["Staffing", "Reporting", "Controlling", "Budgeting"],
        correctIndex: 2,
        explanation:
          "Book of UGC (p. 136): POSDCORB stands for Planning, Organizing, Staffing, Directing, Coordinating, Reporting and Budgeting. Controlling belongs to Fayol's POCCC.",
      },
      {
        id: "mcq-ugc-9",
        topic: "Unit 6 · Public Administration",
        question:
          "Who authored 'Politics and Administration' (1900), which treated politics as policy-making and administration as its execution?",
        options: [
          "Frank Goodnow",
          "Woodrow Wilson",
          "L.D. White",
          "W.F. Willoughby",
        ],
        correctIndex: 0,
        explanation:
          "Book of UGC (p. 136): Frank Goodnow authored Politics and Administration (1900) and is regarded as the father of American Public Administration.",
      },
      {
        id: "mcq-ugc-10",
        topic: "Unit 6 · Public Administration",
        question:
          "Which principle of Fayol is violated by F.W. Taylor's functional foremanship?",
        options: [
          "Unity of direction",
          "Unity of command",
          "Scalar chain",
          "Esprit de corps",
        ],
        correctIndex: 1,
        explanation:
          "Book of UGC (p. 137–138): Under functional foremanship, a worker takes orders from eight specialised foremen, violating Fayol's Unity of Command (one boss).",
      },
      {
        id: "mcq-ugc-11",
        topic: "Unit 6 · Public Administration",
        question:
          "In Fred Riggs' ecological approach, the administrative subsystem of a prismatic society is called:",
        options: ["Sala", "Chamber", "Office", "Bazaar-Canteen"],
        correctIndex: 0,
        explanation:
          "Book of UGC (p. 139): Chamber is fused, Sala is prismatic, and Office is diffracted. Bazaar-Canteen is the economic subsystem of a prismatic society.",
      },
      {
        id: "mcq-ugc-12",
        topic: "Unit 6 · Public Administration",
        question:
          "Who coined the term 'New Public Management' in 1991, calling it a 'marriage of opposites'?",
        options: [
          "Osborne and Gaebler",
          "H. George Frederickson",
          "Christopher Hood",
          "Patrick Dunleavy",
        ],
        correctIndex: 2,
        explanation:
          "Book of UGC (p. 140): Christopher Hood coined 'New Public Management' in 'A Public Management for All Seasons?' (1991).",
      },
      {
        id: "mcq-ugc-13",
        topic: "Unit 9 · International Relations",
        question:
          "Which work by Norman Angell (1909) argued that war does not pay and that economic interdependence promotes peace?",
        options: [
          "Perpetual Peace",
          "The Twenty Years' Crisis",
          "The Great Illusion",
          "Politics Among Nations",
        ],
        correctIndex: 2,
        explanation:
          "Book of UGC (p. 211): Norman Angell's The Great Illusion (1909) is a classic text of Liberal Internationalism / Idealism.",
      },
      {
        id: "mcq-ugc-14",
        topic: "Unit 9 · International Relations",
        question:
          "Hans Morgenthau's concept of 'animus dominandi' refers to:",
        options: [
          "The balance of power",
          "The security dilemma",
          "Hegemonic stability",
          "The lust for power",
        ],
        correctIndex: 3,
        explanation:
          "Book of UGC (p. 211): Morgenthau grounded classical realism in human nature and animus dominandi (the lust for power).",
      },
      {
        id: "mcq-ugc-15",
        topic: "Unit 9 · International Relations",
        question:
          "The concept of 'spillover', as in the move from the European Coal and Steel Community (ECSC) to the EU, belongs to:",
        options: [
          "Offensive realism",
          "Securitization theory",
          "Structuration theory",
          "Functionalism",
        ],
        correctIndex: 3,
        explanation:
          "Book of UGC (p. 212): Functionalism (David Mitrany, Ernst Haas) holds that cooperation in one technical area spills over into others.",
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
        id: "gs2-ir-playlist",
        unitLabel: "Playlist · IR",
        badge: "Video Series",
        title: "IR Current Affairs",
        subtitle: "Starting with 'Is China Trying to Repeat 1962?' — Complete Series",
        cover: "/images/thumbnail/pdf_cover/current_affairGS.webp",
        pdfUrl: "/pdf/Paper 2B Footnotes.pdf",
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
