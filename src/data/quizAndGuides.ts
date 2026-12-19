import type { BadgeDefinition, QuizQuestion } from "../types/moneywise";

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Beginner
  {
    id: "q-b1",
    difficulty: "beginner",
    topic: "Budgeting",
    question: "What does the 'Pay Yourself First' budgeting habit mean?",
    options: [
      "Spend freely on entertainment before checking bills",
      "Set aside a savings amount as soon as income arrives",
      "Borrow money to increase monthly cash",
      "Keep all cash in a single wallet with no plan",
    ],
    correctIndex: 1,
    explanationEn: "Transferring savings right when income arrives makes saving consistent instead of relying only on leftovers.",
    explanationTa: "வருமானம் வந்தவுடன் முதலில் சேமிப்புத் தொகையை ஒதுக்குவது, மீதமுள்ளதை மட்டும் சேமிக்கும் பழக்கத்தை விடச் சிறந்தது.",
  },
  {
    id: "q-b2",
    difficulty: "beginner",
    topic: "Needs vs Wants",
    question: "Which of these is typically classified as an essential 'Need'?",
    options: [
      "Limited-edition gaming skin",
      "Impulse flash-sale headphones",
      "Basic groceries and daily commute to college/work",
      "Upgrading a working phone every 6 months",
    ],
    correctIndex: 2,
    explanationEn: "Needs keep you healthy, housed, and able to study or work. Wants are optional lifestyle upgrades.",
    explanationTa: "உணவு, தங்குமிடம் மற்றும் பயணம் போன்றவை அடிப்படைத் தேவைகள் (Needs). மற்றவை விருப்பங்கள் (Wants).",
  },
  {
    id: "q-b3",
    difficulty: "beginner",
    topic: "Emergency Fund",
    question: "What is the main purpose of an emergency reserve?",
    options: [
      "To buy discounted sale items quickly",
      "To cover unexpected urgent costs without costly debt",
      "To spend completely at the end of every month",
      "To replace tracking expenses",
    ],
    correctIndex: 1,
    explanationEn: "An emergency fund acts as a shock absorber for sudden repairs, health bills, or income gaps.",
    explanationTa: "திடீர் மருத்துவச் செலவு அல்லது பழுதுபார்ப்பு போன்ற அவசர நிலைகளில் அதிக வட்டி கடன் வாங்காமல் காப்பது அவசரகால நிதியின் நோக்கம்.",
  },
  {
    id: "q-b4",
    difficulty: "beginner",
    topic: "Budgeting",
    question: "When total expenses exceed total income, a budget is in:",
    options: [
      "Surplus",
      "Deficit (over-budget warning)",
      "Compound growth",
      "Equilibrium",
    ],
    correctIndex: 1,
    explanationEn: "A deficit means more money is leaving than coming in, which drains savings or creates debt if not corrected.",
    explanationTa: "வருமானத்தை விடச் செலவு அதிகமாக இருப்பதை பற்றாக்குறை (Deficit) என்பர். இது சேமிப்பைக் குறைக்கும் அல்லது கடனை உருவாக்கும்.",
  },
  {
    id: "q-b5",
    difficulty: "beginner",
    topic: "Smart Spending",
    question: "Why can a '48-hour pause' help with impulse purchases?",
    options: [
      "It guarantees every store gives a refund",
      "It separates genuine need from short-term excitement",
      "It increases inflation automatically",
      "It eliminates all taxes",
    ],
    correctIndex: 1,
    explanationEn: "Waiting two days cools down marketing urgency so you decide based on real usefulness and budget fit.",
    explanationTa: "48 மணி நேரம் காத்திருப்பதால் அவசர விளம்பர ஆசையைத் தாண்டி, அது உண்மையிலேயே தேவையா எனச் சிந்திக்க முடியும்.",
  },

  // Intermediate
  {
    id: "q-i1",
    difficulty: "intermediate",
    topic: "Irregular Income",
    question: "What is the smartest approach for someone with seasonal or gig income during a high-income month?",
    options: [
      "Raise fixed monthly rent and subscriptions to match the peak",
      "Save the extra surplus to bridge low-income months",
      "Spend the full amount because peak months always continue",
      "Stop tracking bills",
    ],
    correctIndex: 1,
    explanationEn: "Fixed bills remain steady even when income drops. Surplus from peak months smoothens slow seasons.",
    explanationTa: "வருமானம் குறையும் மாதங்களிலும் நிலையான செலவுகள் மாறாது. எனவே அதிக வருமான மாத உபரியை மந்த காலத்திற்காகச் சேமிக்க வேண்டும்.",
  },
  {
    id: "q-i2",
    difficulty: "intermediate",
    topic: "Inflation",
    question: "If inflation is 7% per year and your cash earns 0%, what happens to purchasing power?",
    options: [
      "You can buy 7% more goods each year",
      "Purchasing power stays exactly unchanged",
      "The same cash buys fewer goods over time",
      "Prices drop automatically",
    ],
    correctIndex: 2,
    explanationEn: "Inflation means general prices rise, so each rupee/dollar buys slightly less than it did before.",
    explanationTa: "பணவீக்கம் 7% இருக்கும்போது, வட்டி இல்லாத பணத்தின் மூலம் அடுத்த ஆண்டு வாங்கக்கூடிய பொருட்களின் அளவு குறையும்.",
  },
  {
    id: "q-i3",
    difficulty: "intermediate",
    topic: "Interest",
    question: "How is compound interest different from simple interest?",
    options: [
      "Compound interest charges/earns interest only on the original amount",
      "Compound interest calculates interest on both principal and accumulated past interest",
      "Simple interest always grows faster than compound interest",
      "There is no difference between them",
    ],
    correctIndex: 1,
    explanationEn: "Compounding means 'interest on interest' — powerful for long-term saving, costly when debt goes unpaid.",
    explanationTa: "கூட்டு வட்டியில் அசல் தொகைக்கும், ஏற்கனவே சேர்ந்த வட்டிக்கும் சேர்த்து வட்டி கணக்கிடப்படும்.",
  },
  {
    id: "q-i4",
    difficulty: "intermediate",
    topic: "Loan Basics",
    question: "If you pay only the interest on a loan every month without paying principal, what happens?",
    options: [
      "The loan disappears in 12 months",
      "The original principal balance remains unpaid",
      "Your lender stops charging interest permanently",
      "Your savings double",
    ],
    correctIndex: 1,
    explanationEn: "Interest-only payments avoid immediate late fees, yet the principal you owe does not shrink.",
    explanationTa: "வட்டியை மட்டும் செலுத்தினால் அசல் தொகை குறையாது; நீங்கள் தொடர்ந்து வட்டி கட்டிக்கொண்டே இருக்க நேரிடும்.",
  },
  {
    id: "q-i5",
    difficulty: "intermediate",
    topic: "Emergency Fund",
    question: "After using your emergency fund for an urgent bill, what should be the next financial priority?",
    options: [
      "Taking a luxury trip immediately",
      "Rebuilding the reserve gradually before the next surprise",
      "Canceling your budget permanently",
      "Ignoring smaller bills",
    ],
    correctIndex: 1,
    explanationEn: "Replenishing the buffer lowers your vulnerability to back-to-back unexpected expenses.",
    explanationTa: "அவசரச் செலவு முடிந்தவுடன் மீண்டும் சிறுகச் சிறுக அவசரகால நிதியை நிரப்புவதே அடுத்த பாதுகாப்பான படி.",
  },

  // Advanced
  {
    id: "q-a1",
    difficulty: "advanced",
    topic: "Loan Default",
    question: "Which consequence is most closely tied to missing multiple loan repayments (loan default)?",
    options: [
      "Automatic bonus cashback",
      "Late fees, compounding balance, and reduced future borrowing eligibility",
      "Permanent zero interest rate",
      "Guaranteed income increase",
    ],
    correctIndex: 1,
    explanationEn: "Repeated missed payments escalate fees, hurt credit records, and restrict future access to affordable financing.",
    explanationTa: "தொடர்ந்து தவணை தவறுவது அபராதம், அதிகரிக்கும் கடன் சுமை மற்றும் எதிர்காலக் கடன் தகுதி பாதிப்பு ஆகியவற்றை ஏற்படுத்தும்.",
  },
  {
    id: "q-a2",
    difficulty: "advanced",
    topic: "Debt Management",
    question: "If you anticipate difficulty paying a loan installment next month, what is generally the healthiest first step?",
    options: [
      "Ignore reminders and turn off your phone",
      "Take a higher-interest informal loan to hide the gap",
      "Communicate early with the lender to ask about restructuring options",
      "Spend remaining cash quickly",
    ],
    correctIndex: 2,
    explanationEn: "Proactive communication lets borrowers explore adjusted timelines before penalties and formal default occur.",
    explanationTa: "தவணை தவறுவதற்கு முன்பே கடன் நிறுவனத்துடன் பேசி மாற்றுத் திட்டத்தைக் கேட்பது 'loan default' பாதிப்பைக் குறைக்கும்.",
  },
  {
    id: "q-a3",
    difficulty: "advanced",
    topic: "Inflation & Math",
    question: "Roughly how much does a ₹1,000 basket cost after 3 years at 8% annual inflation?",
    options: ["₹1,080", "₹1,160", "₹1,260", "₹1,800"],
    correctIndex: 2,
    explanationEn: "Because inflation compounds (1,000 × 1.08³ ≈ ₹1,260), prices rise faster than simple addition (₹1,240).",
    explanationTa: "பணவீக்கமும் கூட்டு விகிதத்தில் வளரும்: 1,000 × 1.08³ ≈ ₹1,260.",
  },
  {
    id: "q-a4",
    difficulty: "advanced",
    topic: "Irregular Income",
    question: "A worker earns ₹2,000/week in peak season and ₹700/week in low season. Which baseline is safest for fixed commitments?",
    options: [
      "₹2,000/week",
      "₹1,800/week",
      "Near the lower/conservative average so fixed bills stay payable year-round",
      "₹2,500/week using credit",
    ],
    correctIndex: 2,
    explanationEn: "Anchoring fixed commitments to conservative income ensures survival during downturns while peak weeks build reserves.",
    explanationTa: "மாறுபடும் வருமானம் கொண்டவர்கள் நிலையான செலவுகளைக் குறைந்த/சராசரி வருமானத்திற்கு ஏற்ப அமைப்பதே பாதுகாப்பானது.",
  },
  {
    id: "q-a5",
    difficulty: "advanced",
    topic: "Credit Risk",
    question: "What does comparing the 'total repayment amount' reveal better than looking only at a low monthly installment?",
    options: [
      "The color of the bank card",
      "How much extra interest and fees you pay across the full life of the loan",
      "Your display name",
      "Today's inflation rate",
    ],
    correctIndex: 1,
    explanationEn: "Extending a loan lowers each monthly bill but often increases total interest paid significantly.",
    explanationTa: "மாதத் தவணை குறைவாகத் தோன்றினாலும், மொத்தத் திருப்பிச் செலுத்தும் தொகையைப் பார்த்தால்தான் உண்மையான வட்டி சுமை புரியும்.",
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: "first-setup",
    title: "Blueprint Builder",
    description: "Completed your personal income, currency, and savings goal setup.",
    category: "Setup",
    criteria: "Finish onboarding setup",
    pointsBonus: 50,
    isUnlocked: (s) => s.profile.setupCompleted,
  },
  {
    id: "balanced-budget",
    title: "Balanced Ledger",
    description: "Maintained a positive or zero remaining balance with expenses under income.",
    category: "Budgeting",
    criteria: "Keep expenses + savings within income",
    pointsBonus: 75,
    isUnlocked: (s, c) => s.gamification.budgetBalancedOnce || (s.profile.incomeAmount > 0 && !c.isOverBudget && c.totalExpenses > 0),
  },
  {
    id: "story-1",
    title: "Everyday Strategist",
    description: "Completed Story 1: Manage Your Money.",
    category: "Stories",
    criteria: "Finish Story 1",
    pointsBonus: 60,
    isUnlocked: (s) => Boolean(s.gamification.completedStories["manage-money"]),
  },
  {
    id: "story-2",
    title: "Shock Absorber",
    description: "Completed Story 2: Emergency Expense Challenge.",
    category: "Stories",
    criteria: "Finish Story 2",
    pointsBonus: 60,
    isUnlocked: (s) => Boolean(s.gamification.completedStories["emergency"]),
  },
  {
    id: "story-3",
    title: "Cycle Navigator",
    description: "Completed Story 3: Seasonal Income Challenge.",
    category: "Stories",
    criteria: "Finish Story 3",
    pointsBonus: 75,
    isUnlocked: (s) => Boolean(s.gamification.completedStories["seasonal"]),
  },
  {
    id: "story-4",
    title: "Inflation Analyst",
    description: "Completed Story 4: Interest and Inflation Challenge.",
    category: "Stories",
    criteria: "Finish Story 4",
    pointsBonus: 80,
    isUnlocked: (s) => Boolean(s.gamification.completedStories["interest-inflation"]),
  },
  {
    id: "quiz-ace",
    title: "Sharp Mind",
    description: "Scored 80% or higher on any difficulty level of the financial quiz.",
    category: "Quiz",
    criteria: "Score >= 80% on a quiz",
    pointsBonus: 100,
    isUnlocked: (s) => s.gamification.quizAttempts.some((a) => a.percentage >= 80),
  },
  {
    id: "bilingual-explorer",
    title: "Bilingual Learner",
    description: "Explored financial concepts in Tamil or Bilingual mode.",
    category: "Learning",
    criteria: "Switch to Tamil or Bilingual mode",
    pointsBonus: 40,
    isUnlocked: (s) => s.gamification.usedTamilOrBilingual || s.profile.preferredLanguage !== "en",
  },
];

export interface BuiltInGuideTopic {
  id: string;
  label: string;
  keywords: string[];
  en: string;
  ta: string;
}

export const BUILT_IN_GUIDES: BuiltInGuideTopic[] = [
  {
    id: "budgeting",
    label: "How to start budgeting",
    keywords: ["budget", "plan", "save", "spend", "allocation", "income", "50", "30", "20", "பட்ஜெட்", "சேமிப்பு"],
    en: "A simple starting habit is to split your income into three clear buckets as soon as you receive it: (1) Essential needs (food, travel, bills), (2) Fixed savings set aside first, and (3) Flexible lifestyle spending. MoneyWise lets you test this live using your exact income — remember, percentages are flexible educational guides, not strict rules.",
    ta: "வருமானம் வந்தவுடன் அதை மூன்று பகுதிகளாகப் பிரிப்பது எளிய வழி: (1) அத்தியாவசியத் தேவைகள் (உணவு, பயணம், பில்கள்), (2) முதலில் ஒதுக்கும் சேமிப்பு, (3) விருப்பச் செலவுகள். உங்கள் உண்மையான வருமானத்தைக் கொண்டு MoneyWise-ல் இதை நேரடியாகப் பயிற்சி செய்யலாம்.",
  },
  {
    id: "emergency",
    label: "Why emergency funds matter",
    keywords: ["emergency", "unexpected", "repair", "medical", "buffer", "reserve", "அவசர", "மருத்துவ"],
    en: "Unexpected expenses like bike repairs or medical visits happen when budgets are already tight. Keeping even a small separate emergency reserve stops you from reaching for high-interest quick loans, saving both stress and extra fees.",
    ta: "வாகனப் பழுது அல்லது மருத்துவச் செலவுகள் போன்ற திடீர் தேவைகள் எப்போது வேண்டுமானாலும் வரலாம். தனியாகச் சிறிய அவசரகால நிதியை வைத்திருப்பது அதிக வட்டி கடனிலிருந்து உங்களைக் காக்கும்.",
  },
  {
    id: "seasonal",
    label: "Handling irregular income",
    keywords: ["seasonal", "irregular", "freelance", "gig", "farmer", "variable", "low", "peak", "மாறுபடும்", "பருவகால"],
    en: "When income rises and falls across months or weeks, base your regular fixed bills on your lower or average period — not your best peak period. Save the surplus during high-income periods so you have a bridge fund during slower cycles.",
    ta: "வருமானம் ஏற்ற இறக்கத்துடன் இருக்கும்போது, நிலையான செலவுகளை உங்கள் சிறந்த மாதத்தை வைத்து அல்லாமல் சராசரி அல்லது குறைந்த மாதத்தை வைத்துத் திட்டமிடுங்கள். அதிக வருமானக் கால உபரியை மந்த காலத்திற்காகச் சேமிக்கவும்.",
  },
  {
    id: "interest",
    label: "Simple vs compound interest",
    keywords: ["interest", "compound", "simple", "emi", "வட்டி", "கூட்டு"],
    en: "Simple interest is calculated only on the original principal amount. Compound interest is calculated on the principal PLUS previously added interest. Over time, compounding helps patient savings grow faster — but makes unpaid debt expand sharply too.",
    ta: "தனி வட்டி (Simple Interest) அசல் தொகைக்கு மட்டுமே கணக்கிடப்படும். கூட்டு வட்டி (Compound Interest) அசல் மற்றும் ஏற்கனவே சேர்ந்த வட்டி ஆகிய இரண்டிற்கும் கணக்கிடப்படும். இது சேமிப்புக்கு நன்மையாகவும், தாமதமான கடனுக்குச் சுமையாகவும் மாறும்.",
  },
  {
    id: "inflation",
    label: "What is inflation?",
    keywords: ["inflation", "price", "rising", "purchasing", "power", "cost", "பணவீக்கம்", "விலை"],
    en: "Inflation is the gradual rise in the general price level of goods and services over time. If prices rise 6–8% per year, the exact same amount of cash buys slightly less each year. Reviewing your budget yearly helps you adapt early.",
    ta: "பணவீக்கம் என்பது காலப்போக்கில் அத்தியாவசியப் பொருட்கள் மற்றும் சேவைகளின் விலை உயரும் நிகழ்வு. இதனால் ஒரே பணத் தொகைக்கு வாங்கக்கூடிய பொருட்களின் அளவு ஆண்டுதோறும் குறையும்.",
  },
  {
    id: "default",
    label: "Consequences of loan default",
    keywords: ["default", "miss", "repayment", "late", "penalty", "credit", "score", "debt", "loan", "கடன்", "தவணை", "அபராதம்"],
    en: "Missing a loan repayment does not pause the debt. It typically triggers late-payment penalties, continued compounding interest, stress from recovery notices, and long-term damage to credit eligibility. Communicating early with a lender before missing a due date is far safer than ignoring the bill.",
    ta: "கடன் தவணையைத் தவறவிடுவதால் கடன் நின்றுவிடாது. அபராதக் கட்டணம், தொடரும் கூட்டு வட்டி, மற்றும் எதிர்காலக் கடன் தகுதி (credit score) சரிவு போன்ற பாதிப்புகள் ஏற்படும். சிக்கல் வரும்போது முன்கூட்டியே கடன் வழங்கிய நிறுவனத்திடம் பேசுவதே பாதுகாப்பானது.",
  },
];

export function matchBuiltInGuide(query: string): BuiltInGuideTopic {
  const lower = query.toLowerCase();
  let best: BuiltInGuideTopic = BUILT_IN_GUIDES[0];
  let bestScore = -1;
  for (const topic of BUILT_IN_GUIDES) {
    const score = topic.keywords.reduce((acc, kw) => (lower.includes(kw) ? acc + 1 : acc), 0);
    if (score > bestScore) {
      bestScore = score;
      best = topic;
    }
  }
  return best;
}

export function getLevelInfo(points: number): {
  level: number;
  title: string;
  currentMin: number;
  nextTarget: number;
  progressPct: number;
} {
  if (points >= 700) {
    return { level: 4, title: "Financial Mentor", currentMin: 700, nextTarget: 1000, progressPct: Math.min(100, ((points - 700) / 300) * 100) };
  }
  if (points >= 420) {
    return { level: 3, title: "Budget Strategist", currentMin: 420, nextTarget: 700, progressPct: ((points - 420) / 280) * 100 };
  }
  if (points >= 180) {
    return { level: 2, title: "Smart Planner", currentMin: 180, nextTarget: 420, progressPct: ((points - 180) / 240) * 100 };
  }
  return { level: 1, title: "Money Learner", currentMin: 0, nextTarget: 180, progressPct: (points / 180) * 100 };
}
