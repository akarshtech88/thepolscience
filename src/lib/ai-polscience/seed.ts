import type { Payload } from "payload";
import psirPyqQuestions from "@/data/psirPyqQuestions.json";

let seedPromise: Promise<void> | null = null;

function getKolkataDateOffset(daysOffset: number): string {
  const now = new Date();
  const kolkataStr = now.toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  }); // YYYY-MM-DD
  const [y, m, d] = kolkataStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysOffset, 6, 30, 0));
  return dt.toISOString();
}

export async function ensureAiPolScienceSeeded(payload: Payload): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const [topicsRes, packsRes] = await Promise.all([
        payload.find({
          collection: "answer-topics",
          limit: 1,
          overrideAccess: true,
        }),
        payload.find({
          collection: "packs",
          limit: 1,
          overrideAccess: true,
        }),
      ]);

      if (topicsRes.totalDocs === 0) {
        const t1 = await payload.create({
          collection: "answer-topics",
          overrideAccess: true,
          data: {
            track: "psir",
            label: "Paper 1 · Sec A — Political Theory & Thought",
            sortOrder: 1,
          },
        });
        const t2 = await payload.create({
          collection: "answer-topics",
          overrideAccess: true,
          data: {
            track: "psir",
            label: "Paper 1 · Sec B — Indian Government & Politics",
            sortOrder: 2,
          },
        });
        const t3 = await payload.create({
          collection: "answer-topics",
          overrideAccess: true,
          data: {
            track: "psir",
            label: "Paper 2 · Sec A — Comparative Politics & IR",
            sortOrder: 3,
          },
        });
        const t4 = await payload.create({
          collection: "answer-topics",
          overrideAccess: true,
          data: {
            track: "psir",
            label: "Paper 2 · Sec B — India and the World",
            sortOrder: 4,
          },
        });
        const tGs = await payload.create({
          collection: "answer-topics",
          overrideAccess: true,
          data: {
            track: "gs2",
            label: "GS Paper 2 · Polity, Governance & IR",
            sortOrder: 5,
          },
        });

        const qRawls = await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t1.id,
            questionText:
              "Examine John Rawls's Difference Principle and its communitarian critiques.",
            paper: "Paper I · Sec A",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "Rawls's Difference Principle in A Theory of Justice (1971) permits socio-economic inequalities only if they benefit the least advantaged. Communitarians (Michael Sandel, Charles Taylor, Alasdair MacIntyre) critique the 'unencumbered self' behind the Veil of Ignorance, arguing identity and justice are socially constituted.",
            markingScheme:
              "Intro (3M): Define Difference Principle & Veil of Ignorance. Body (8M): Maximin rule + Sandel/Taylor/Walzer critiques + Rawls's Political Liberalism reply. Conclusion (4M): Balanced synthesis & Indian welfare linkage (DPSPs).",
            isActive: true,
          },
        });

        const qRawlsDaily = await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t1.id,
            questionText:
              "“Rawls' conception of the self is excessively individualistic and detached from its social and communitarian context.” Discuss this criticism in the light of the communitarian critique of Rawls' theory of justice.",
            paper: "Paper I · Sec A",
            maxMarks: 15,
            wordLimit: 250,
            modelAnswer:
              "Michael Sandel in Liberalism and the Limits of Justice (1982) argues Rawls presupposes an 'unencumbered self' choosing principles behind the Veil of Ignorance. Walzer emphasizes 'spheres of justice' rooted in shared social meanings, while Charles Taylor critiques atomism.",
            markingScheme:
              "Intro (3M): Locate Rawls's Original Position. Body (8M): Sandel's unencumbered self, Taylor's social thesis, Walzer's complex equality, and Rawls's reply in Political Liberalism. Conclusion (4M): Synthesis.",
            isActive: true,
          },
        });

        const qAmbedkar = await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t1.id,
            questionText:
              "Discuss B. R. Ambedkar's views on democracy and State socialism.",
            paper: "Paper I · Sec A",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "Ambedkar viewed democracy as 'a mode of associated living' (Dewey) requiring social and economic democracy alongside political democracy. In States and Minorities (1947), he advocated constitutional State Socialism—nationalization of key industries and agriculture via parliamentary means.",
            markingScheme:
              "Intro (3M): Associated living definition. Body (8M): Critique of political-only democracy + States and Minorities blueprint + contrast with Marxism. Conclusion (4M): Link to Indian DPSPs.",
            isActive: true,
          },
        });

        const qKautilya = await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t1.id,
            questionText:
              "Analyze Kautilya's Saptanga theory and its relevance in modern statecraft.",
            paper: "Paper I · Sec A",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "Kautilya's Arthashastra conceptualizes the state as an organic seven-limbed entity: Swami, Amatya, Janapada, Durga, Kosha, Danda, and Mitra. It anticipates modern realist state-capacity metrics across governance, fiscal strength, defense, and alliances.",
            markingScheme:
              "Intro (3M): Arthashastra organic state. Body (8M): Explain all 7 limbs + modern Indian statecraft parallels. Conclusion (4M): Comparison with Weber/Machiavelli.",
            isActive: true,
          },
        });

        await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t2.id,
            questionText:
              "Contrast nationalist historiography (V.D. Savarkar) with colonial interpretations of 1857.",
            paper: "Paper I · Sec B",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "British colonial scholars dismissed 1857 as a mere 'sepoy mutiny' or backward reaction, whereas V.D. Savarkar termed it the 'First War of Independence' highlighting Hindu–Muslim unity under Bahadur Shah Zafar.",
            markingScheme:
              "Intro (3M): Historiographical debate. Body (8M): Colonial view vs Savarkar vs Bipan Chandra/Subaltern nuances. Conclusion (4M): Composite nationalism.",
            isActive: true,
          },
        });

        await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t2.id,
            questionText:
              "Critically evaluate cooperative vs. competitive federalism in India's fiscal architecture.",
            paper: "Paper I · Sec B",
            maxMarks: 20,
            wordLimit: 250,
            modelAnswer:
              "Granville Austin called Indian federalism 'cooperative'. Post-2014 shifts (NITI Aayog, GST Council, Finance Commission awards) blend cooperation with competitive state rankings amid tensions over cess/surcharge centralization.",
            markingScheme:
              "Intro (4M): Austin quote. Body (12M): GST Council, FC trends, S.R. Bommai & NCT Delhi jurisprudence. Conclusion (4M): Mature fiscal dialogue.",
            isActive: true,
          },
        });

        await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t3.id,
            questionText:
              "What are the distinctive features of the post-modern state in advanced capitalist economies?",
            paper: "Paper II · Sec A",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "Robert Cooper distinguishes the post-modern state by pooled sovereignty (EU), rejection of force among members, mutual transparency, and Bob Jessop's shift from Keynesian Welfare State to Schumpeterian Competition State.",
            markingScheme:
              "Intro (3M): Contrast Westphalian vs post-modern state. Body (8M): Cooper's features + Jessop + democratic deficit. Conclusion (4M): Populist pushback.",
            isActive: true,
          },
        });

        await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t3.id,
            questionText:
              "Comment on the decline of political parties; examine New Social Movements as an alternative link.",
            paper: "Paper II · Sec A",
            maxMarks: 20,
            wordLimit: 250,
            modelAnswer:
              "Mass parties face cartelization and personalization (Kirchheimer). New Social Movements (environmental, feminist, rights-based) democratize civil society (Rajni Kothari) but cannot replace parties' electoral governing mandate.",
            markingScheme:
              "Intro (4M): Party decline thesis. Body (12M): Drivers of decline + NSM strengths + limits. Conclusion (4M): Kothari synthesis.",
            isActive: true,
          },
        });

        await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: t4.id,
            questionText:
              "Explain India's shift from Non-Alignment to 'Minimaxing' and multi-alignment in a multipolar world.",
            paper: "Paper II · Sec B",
            maxMarks: 15,
            wordLimit: 200,
            modelAnswer:
              "Former NSA Shivshankar Menon defines India's strategy as 'Minimaxing'—minimizing risks and maximizing benefits. S. Jaishankar's Raisina Dialogue framework emphasizes broad engagement, managing global contradictions, and advancing multipolar interests.",
            markingScheme:
              "Intro (3M): NAM to strategic autonomy. Body (8M): Menon's Minimaxing + Jaishankar's 4 priorities + Quad/BRICS+ balancing. Conclusion (4M): Pragmatic realism.",
            isActive: true,
          },
        });

        const qGs = await payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "gs2",
            topic: tGs.id,
            questionText:
              "Analyze the role of Parliamentary Committees in ensuring executive accountability in India. Why has the rate of bill referrals declined?",
            paper: "GS Paper 2 · Polity",
            maxMarks: 15,
            wordLimit: 250,
            modelAnswer:
              "Parliamentary Committees act as non-partisan mini-legislatures scrutinizing bills and budgets. Referral rates fell from ~60–71% (14th–15th LS) to under 20% recently due to executive urgency, lack of mandatory referral, and limited research support.",
            markingScheme:
              "Intro (3M): Role & Article 105 context. Body (8M): Accountability functions + PRS referral decline data + 2nd ARC reforms. Conclusion (4M): Mandatory scrutiny.",
            isActive: true,
          },
        });

        const defaultVideo =
          "https://www.youtube.com/watch?v=oe-8wh9CLrM&list=PLpuxPG4TUOR73q3EkkBu6eaJwDfiqp9tJ";

        await Promise.all([
          payload.create({
            collection: "daily-schedule",
            overrideAccess: true,
            data: {
              programme: "daily-answer-writing",
              date: getKolkataDateOffset(-2),
              qNo: "Q.27",
              question: qKautilya.id,
              videoUrl: defaultVideo,
            },
          }),
          payload.create({
            collection: "daily-schedule",
            overrideAccess: true,
            data: {
              programme: "daily-answer-writing",
              date: getKolkataDateOffset(-1),
              qNo: "Q.28",
              question: qAmbedkar.id,
              videoUrl: defaultVideo,
            },
          }),
          payload.create({
            collection: "daily-schedule",
            overrideAccess: true,
            data: {
              programme: "daily-answer-writing",
              date: getKolkataDateOffset(0),
              qNo: "Q.29",
              question: qRawlsDaily.id,
              videoUrl: defaultVideo,
            },
          }),
          payload.create({
            collection: "daily-schedule",
            overrideAccess: true,
            data: {
              programme: "gs-daily",
              date: getKolkataDateOffset(0),
              qNo: "GS.01",
              question: qGs.id,
              videoUrl: defaultVideo,
            },
          }),
        ]);
        void qRawls;
      }

      if (packsRes.totalDocs === 0) {
        await Promise.all([
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "3 Questions",
              kind: "pay_per_question",
              description: "3 questions · validity 15 days",
              priceInr: 75,
              questionCount: 3,
              validityDays: 15,
              isActive: true,
              sortOrder: 1,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "10 Questions",
              kind: "pay_per_question",
              description: "10 questions · validity 1 month",
              priceInr: 245,
              questionCount: 10,
              validityDays: 30,
              isActive: true,
              sortOrder: 2,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "25 Questions",
              kind: "pay_per_question",
              description: "25 questions · validity 2 months",
              priceInr: 600,
              questionCount: 25,
              validityDays: 60,
              isActive: true,
              sortOrder: 3,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "50 Questions",
              kind: "pay_per_question",
              description: "50 questions · validity 4 months",
              priceInr: 1050,
              questionCount: 50,
              validityDays: 120,
              isActive: true,
              sortOrder: 4,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "100 Questions",
              kind: "pay_per_question",
              description: "100 questions · validity 6 months",
              priceInr: 1900,
              questionCount: 100,
              validityDays: 180,
              badge: "BEST VALUE",
              isActive: true,
              sortOrder: 5,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "Daily Answer Writing",
              kind: "daily_programme",
              description: "100 questions · Active 2026–2027 Batch",
              priceInr: 3000,
              questionCount: 100,
              validityDays: 100,
              programmeStart: "2026-11-23T00:00:00.000Z",
              programmeEnd: "2027-02-28T23:59:59.000Z",
              badge: "BEST VALUE",
              isActive: true,
              sortOrder: 6,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "Daily Answer Writing + Class Notes",
              kind: "daily_programme",
              description: "100 questions · printed notes included",
              priceInr: 5100,
              questionCount: 100,
              validityDays: 120,
              programmeStart: "2026-11-23T00:00:00.000Z",
              programmeEnd: "2027-02-28T23:59:59.000Z",
              isActive: true,
              sortOrder: 7,
            },
          }),
          payload.create({
            collection: "packs",
            overrideAccess: true,
            data: {
              name: "PSIR Class Notes",
              kind: "notes",
              description:
                "Paper I + Paper II · Set of booklets · Courier included",
              priceInr: 2100,
              questionCount: 0,
              validityDays: 365,
              isActive: true,
              sortOrder: 8,
            },
          }),
        ]);
      }
      await ensurePsirPyqsSeeded(payload);
    } catch (err) {
      seedPromise = null;
      console.error("Failed to seed AI PolScience data:", err);
    }
  })();

  return seedPromise;
}

interface PyqSeedItem {
  year: string;
  topicKey: string;
  paper: string;
  qLabel: string;
  questionText: string;
  maxMarks: number;
  wordLimit: number;
  modelAnswer: string;
}

async function ensurePsirPyqsSeeded(payload: Payload): Promise<void> {
  const existingPsirRes = await payload.find({
    collection: "answer-questions",
    where: { track: { equals: "psir" } },
    limit: 1000,
    overrideAccess: true,
  });

  if (existingPsirRes.totalDocs >= 400) return;

  const topicsRes = await payload.find({
    collection: "answer-topics",
    where: { track: { equals: "psir" } },
    sort: "sortOrder",
    limit: 20,
    overrideAccess: true,
  });

  const topicMap = new Map<string, number>();
  for (const t of topicsRes.docs) {
    const label = String(t.label || "");
    if (/Paper\s*1.*Sec\s*A/i.test(label)) topicMap.set("p1-a", t.id);
    else if (/Paper\s*1.*Sec\s*B/i.test(label)) topicMap.set("p1-b", t.id);
    else if (/Paper\s*2.*Sec\s*A/i.test(label)) topicMap.set("p2-a", t.id);
    else if (/Paper\s*2.*Sec\s*B/i.test(label)) topicMap.set("p2-b", t.id);
  }

  if (topicMap.size < 4) return;

  const existingKeys = new Set(
    existingPsirRes.docs.map(
      (q) =>
        `${String(q.paper || "").trim()}::${String(q.questionText || "")
          .trim()
          .toLowerCase()}`,
    ),
  );

  const items = psirPyqQuestions as PyqSeedItem[];
  const toInsert = items.filter((item) => {
    const key = `${item.paper.trim()}::${item.questionText.trim().toLowerCase()}`;
    return !existingKeys.has(key) && topicMap.has(item.topicKey);
  });

  const BATCH_SIZE = 10;
  for (let i = 0; i < toInsert.length; i += BATCH_SIZE) {
    const chunk = toInsert.slice(i, i + BATCH_SIZE);
    await Promise.all(
      chunk.map((item) =>
        payload.create({
          collection: "answer-questions",
          overrideAccess: true,
          data: {
            track: "psir",
            topic: topicMap.get(item.topicKey)!,
            questionText: item.questionText,
            paper: item.paper,
            maxMarks: item.maxMarks,
            wordLimit: item.wordLimit,
            modelAnswer: item.modelAnswer,
            isActive: true,
          },
        }),
      ),
    );
  }
}
