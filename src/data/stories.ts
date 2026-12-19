import type { StoryDefinition } from "../types/moneywise";
import { formatMoney, roundMoney } from "../utils/currency";

export const STORY_IMAGES = {
  onboarding: "/src/assets/images/hero_onboarding_finance_1797679560395.jpg",
  manageMoney: "/src/assets/images/story_manage_money_1797679558139.jpg",
  emergency: "/src/assets/images/story_emergency_1797679560386.jpg",
  seasonal: "/src/assets/images/story_seasonal_1797679562505.jpg",
  inflation: "/src/assets/images/story_inflation_1797679561287.jpg",
} as const;

export const STORIES: StoryDefinition[] = [
  {
    id: "manage-money",
    number: "01",
    title: "Manage Your Money",
    subtitle: "Practice everyday income, spending, and saving trade-offs with your real entered income.",
    imagePath: STORY_IMAGES.manageMoney,
    difficulty: "beginner",
    estimatedMinutes: 3,
    focusTopics: ["Budgeting", "Needs vs Wants", "Pay Yourself First"],
    introSummary:
      "You just received your income for the current period. Every decision below tests how prioritizing essentials, savings, and lifestyle spending shapes your ending balance.",
    fictionalAssumptions: [
      "Scenario uses your entered income as the starting cash flow.",
      "Lifestyle discounts, bonus earnings, and impulse offer prices are fictional percentages of your income for simulation practice.",
    ],
    learningPointsEn: [
      "Setting aside savings first prevents leftover-only saving habits.",
      "Distinguishing needs from wants gives your budget breathing room without harsh restriction.",
      "Small recurring treats add up across multiple cycles faster than expected.",
    ],
    learningPointsTa: [
      "முதலில் சேமிப்பை ஒதுக்குவது, மீதமுள்ளதை மட்டும் சேமிக்கும் பழக்கத்தைத் தவிர்க்க உதவும்.",
      "தேவைகளுக்கும் விருப்பங்களுக்கும் இடையிலான வேறுபாட்டை அறிவது வரவு-செலவை சீராக வைத்திருக்கும்.",
      "சிறிய தொடர்ச்சியான செலவுகள் காலப்போக்கில் பெரிய தொகையாக மாறும்.",
    ],
    steps: [
      {
        id: "mm-step-1",
        chapterTitle: "Chapter 1 · First Allocation",
        prompt: (ctx) =>
          `You receive ${formatMoney(ctx.baseIncome, ctx.currency)} (${ctx.frequencyLabel}). Your planned essentials are estimated around ${formatMoney(Math.min(ctx.baseExpenses, ctx.baseIncome * 0.65), ctx.currency)}. How do you organize this money right away?`,
        assumptionCallout: "Fictional assumption: Essential commitments are modeled at your budget level (capped at 65% here so all choices stay playable).",
        choices: [
          {
            id: "mm-1-a",
            label: "Save 20% first, then budget the rest",
            description: "Transfer a fixed reserve immediately before flexible spending begins.",
            compute: (ctx) => {
              const save = roundMoney(ctx.baseIncome * 0.2);
              const essentials = roundMoney(Math.min(ctx.baseExpenses, ctx.baseIncome * 0.6));
              return {
                cashDelta: roundMoney(-essentials - save),
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 25,
                periodLabel: "Allocation",
                outcomeTag: "strong",
                outcomeSummary: `You secured ${formatMoney(save, ctx.currency)} in savings and covered ${formatMoney(essentials, ctx.currency)} of essentials.`,
                assumptionNote: "Fictional assumption: 20% automated saving target.",
                guideExplanationEn:
                  "Paying yourself first turns saving into a predictable habit rather than an afterthought. Even on a modest income, separating a fixed share immediately lowers the temptation to spend it casually.",
                guideExplanationTa:
                  "முதலில் சேமிப்புக்குத் தனியாகப் பணம் ஒதுக்குவது ஒரு நிலையான பழக்கத்தை உருவாக்கும். வருமானம் குறைவாக இருந்தாலும், ஆரம்பத்திலேயே ஒரு பகுதியை ஒதுக்குவது தேவையற்ற செலவைக் குறைக்கும்.",
              };
            },
          },
          {
            id: "mm-1-b",
            label: "Pay essentials first, save 10% deliberately",
            description: "Keep more liquid cash available while committing a modest savings amount.",
            compute: (ctx) => {
              const save = roundMoney(ctx.baseIncome * 0.1);
              const essentials = roundMoney(Math.min(ctx.baseExpenses, ctx.baseIncome * 0.6));
              return {
                cashDelta: roundMoney(-essentials - save),
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 15,
                periodLabel: "Allocation",
                outcomeTag: "balanced",
                outcomeSummary: `You saved ${formatMoney(save, ctx.currency)} and kept extra liquid cash after covering ${formatMoney(essentials, ctx.currency)}.`,
                assumptionNote: "Fictional assumption: 10% moderate saving target.",
                guideExplanationEn:
                  "A balanced split works well when your essentials are tight or unpredictable. You still build momentum with 10% saved while reducing the risk of running short mid-period.",
                guideExplanationTa:
                  "அத்தியாவசியச் செலவுகள் அதிகமாக உள்ளபோது 10% சேமிப்பு என்பது சமநிலையான அணுகுமுறை. இதனால் பணப் பற்றாக்குறை குறையும் மற்றும் சேமிப்பும் தொடரும்.",
              };
            },
          },
          {
            id: "mm-1-c",
            label: "Spend normally and save whatever is left later",
            description: "No fixed savings transfer at the start of the cycle.",
            compute: (ctx) => {
              const essentials = roundMoney(Math.min(ctx.baseExpenses, ctx.baseIncome * 0.65));
              const lifestyleDrift = roundMoney(ctx.baseIncome * 0.18);
              return {
                cashDelta: roundMoney(-essentials - lifestyleDrift),
                savingsDelta: 0,
                debtDelta: 0,
                resilienceDelta: -10,
                periodLabel: "Allocation",
                outcomeTag: "caution",
                outcomeSummary: `Without a clear cap, untracked spending consumed an extra ${formatMoney(lifestyleDrift, ctx.currency)} and savings stayed at zero.`,
                assumptionNote: "Fictional assumption: 18% drift from unplanned spending.",
                guideExplanationEn:
                  "When savings has no dedicated boundary, everyday convenience purchases tend to expand to fill available cash. This is called lifestyle drift.",
                guideExplanationTa:
                  "சேமிப்புக்கு எனத் தனி எல்லை இல்லாதபோது, கையில் உள்ள பணம் சிறிய செலவுகளால் முழுமையாகக் கரைந்துவிடும். இதைத் திட்டமிடாத செலவு அதிகரிப்பு என்பர்.",
              };
            },
          },
        ],
      },
      {
        id: "mm-step-2",
        chapterTitle: "Chapter 2 · Social & Lifestyle Choice",
        prompt: (ctx) =>
          `Midway through the cycle, friends invite you to a weekend outing estimated at ${formatMoney(roundMoney(ctx.baseIncome * 0.22), ctx.currency)}. What do you decide?`,
        assumptionCallout: "Fictional assumption: Outing cost is modeled at 22% of your entered income.",
        choices: [
          {
            id: "mm-2-a",
            label: "Suggest a lower-cost meetup (6% of income)",
            description: "Enjoy time with friends while respecting your planned budget.",
            compute: (ctx) => {
              const cost = roundMoney(ctx.baseIncome * 0.06);
              return {
                cashDelta: -cost,
                savingsDelta: 0,
                debtDelta: 0,
                resilienceDelta: 15,
                periodLabel: "Mid-Cycle",
                outcomeTag: "strong",
                outcomeSummary: `You enjoyed the outing for ${formatMoney(cost, ctx.currency)}, saving ${formatMoney(roundMoney(ctx.baseIncome * 0.16), ctx.currency)} compared to the full event.`,
                assumptionNote: "Fictional assumption: Lower-cost alternative is 6% of income.",
                guideExplanationEn:
                  "Good budgeting is not about cutting out all enjoyment. Swapping an expensive option for a lower-cost version protects both your social life and your financial cushion.",
                guideExplanationTa:
                  "நல்ல வரவு-செலவுத் திட்டம் என்பது மகிழ்ச்சியைத் தவிர்ப்பதல்ல. குறைந்த செலவிலான மாற்றைத் தேர்ந்தெடுப்பதால் நண்பர்களுடன் நேரத்தையும் சேமிப்பையும் ஒருசேரக் காக்கலாம்.",
              };
            },
          },
          {
            id: "mm-2-b",
            label: "Join the full outing using available cash",
            description: "Pay the entire 22% cost now from your remaining balance.",
            compute: (ctx) => {
              const cost = roundMoney(ctx.baseIncome * 0.22);
              const needsDebt = ctx.runningCash < cost;
              const shortfall = needsDebt ? roundMoney(cost - Math.max(0, ctx.runningCash)) : 0;
              return {
                cashDelta: -cost,
                savingsDelta: 0,
                debtDelta: shortfall,
                resilienceDelta: needsDebt ? -18 : -4,
                periodLabel: "Mid-Cycle",
                outcomeTag: needsDebt ? "risk" : "balanced",
                outcomeSummary: needsDebt
                  ? `The outing cost ${formatMoney(cost, ctx.currency)}, pushing your cash short by ${formatMoney(shortfall, ctx.currency)} (simulated borrowing).`
                  : `You paid ${formatMoney(cost, ctx.currency)} in full from cash, leaving less room for surprises.`,
                assumptionNote: "Fictional assumption: Shortfall covered by short-term borrowing.",
                guideExplanationEn:
                  "Spending from real cash is safer than borrowing, but taking 22% out of one cycle leaves very little buffer if an unexpected bill arrives tomorrow.",
                guideExplanationTa:
                  "கையில் உள்ள பணத்தைக் கொண்டு செலவு செய்வது கடனை விட மேலானது. ஆனால் ஒரே நிகழ்வுக்கு 22% செலவிடுவது எதிர்பாராத தேவைகளுக்கான பாதுகாப்புப் பணத்தைக் குறைக்கும்.",
              };
            },
          },
          {
            id: "mm-2-c",
            label: "Join the outing on credit / pay-later option",
            description: "Delay payment to the next period with a fictional 5% fee.",
            compute: (ctx) => {
              const principal = roundMoney(ctx.baseIncome * 0.22);
              const fee = roundMoney(principal * 0.05);
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: roundMoney(principal + fee),
                resilienceDelta: -22,
                periodLabel: "Mid-Cycle",
                outcomeTag: "risk",
                outcomeSummary: `You deferred ${formatMoney(principal, ctx.currency)} plus a ${formatMoney(fee, ctx.currency)} fee, adding ${formatMoney(principal + fee, ctx.currency)} to future obligations.`,
                assumptionNote: "Fictional assumption: 5% convenience/late financing fee.",
                guideExplanationEn:
                  "Pay-later options make an expense feel painless today, but they reduce your next income before it even arrives and often add fees that make the purchase cost more.",
                guideExplanationTa:
                  "பிறகு செலுத்தும் வசதி இன்று செலவை எளிதாகக் காட்டினாலும், அடுத்த வருமானத்தை முன்கூட்டியே குறைத்து, கூடுதல் கட்டணங்களுடன் மொத்தச் செலவை உயர்த்தும்.",
              };
            },
          },
        ],
      },
      {
        id: "mm-step-3",
        chapterTitle: "Chapter 3 · End-of-Cycle Temptation",
        prompt: (ctx) =>
          `A flash sale offers a non-essential gadget or upgrade at 30% off — final price ${formatMoney(roundMoney(ctx.baseIncome * 0.25), ctx.currency)}. What is your move?`,
        assumptionCallout: "Fictional assumption: Sale price is modeled at 25% of your entered income.",
        choices: [
          {
            id: "mm-3-a",
            label: "Wait 48 hours and skip the impulse buy",
            description: "Keep the money toward your savings goal instead.",
            compute: (ctx) => {
              const bonusSave = roundMoney(ctx.baseIncome * 0.08);
              return {
                cashDelta: -bonusSave,
                savingsDelta: bonusSave,
                debtDelta: 0,
                resilienceDelta: 20,
                periodLabel: "End-Cycle",
                outcomeTag: "strong",
                outcomeSummary: `By skipping the sale, you kept full control and moved an extra ${formatMoney(bonusSave, ctx.currency)} into savings.`,
                assumptionNote: "Fictional assumption: Cooling-off period redirects 8% into goal savings.",
                guideExplanationEn:
                  "A discount only saves money if you already planned to buy the item. Waiting 48 hours helps separate genuine need from short-term excitement.",
                guideExplanationTa:
                  "நீங்கள் ஏற்கனவே வாங்கத் திட்டமிட்ட பொருளில் தள்ளுபடி கிடைத்தால்தான் அது சேமிப்பு. 48 மணி நேரம் காத்திருப்பது அவசர முடிவைத் தவிர்க்க உதவும்.",
              };
            },
          },
          {
            id: "mm-3-b",
            label: "Buy a practical second-hand/basic version (10%)",
            description: "Meet part of the want at less than half the sale price.",
            compute: (ctx) => {
              const cost = roundMoney(ctx.baseIncome * 0.1);
              return {
                cashDelta: -cost,
                savingsDelta: 0,
                debtDelta: 0,
                resilienceDelta: 5,
                periodLabel: "End-Cycle",
                outcomeTag: "balanced",
                outcomeSummary: `You spent ${formatMoney(cost, ctx.currency)} on a practical alternative instead of ${formatMoney(roundMoney(ctx.baseIncome * 0.25), ctx.currency)}.`,
                assumptionNote: "Fictional assumption: Alternative costs 10% of income.",
                guideExplanationEn:
                  "Choosing value-for-money alternatives satisfies a real utility while keeping 15% of your income available for bigger goals.",
                guideExplanationTa:
                  "விலை குறைந்த பயனுள்ள மாற்றைத் தேர்ந்தெடுப்பதால் தேவையும் பூர்த்தியாகும், உங்கள் முக்கிய இலக்குக்கான பணமும் பாதுகாப்பாக இருக்கும்.",
              };
            },
          },
          {
            id: "mm-3-c",
            label: "Buy the flash-sale item right away (25%)",
            description: "Purchase before the countdown timer ends.",
            compute: (ctx) => {
              const cost = roundMoney(ctx.baseIncome * 0.25);
              const useSavings = ctx.runningCash < cost && ctx.runningSavings > 0;
              const fromSavings = useSavings ? roundMoney(Math.min(ctx.runningSavings, cost - Math.max(0, ctx.runningCash))) : 0;
              return {
                cashDelta: roundMoney(-cost + fromSavings),
                savingsDelta: -fromSavings,
                debtDelta: 0,
                resilienceDelta: -15,
                periodLabel: "End-Cycle",
                outcomeTag: "caution",
                outcomeSummary: useSavings
                  ? `You spent ${formatMoney(cost, ctx.currency)} and had to pull ${formatMoney(fromSavings, ctx.currency)} back out of savings.`
                  : `You spent ${formatMoney(cost, ctx.currency)} on a non-essential item, shrinking your ending cash buffer.`,
                assumptionNote: "Fictional assumption: Any cash gap withdraws from simulated savings first.",
                guideExplanationEn:
                  "Urgency timers push quick decisions. Dipping into savings for a non-essential discount resets progress toward your actual goal.",
                guideExplanationTa:
                  "அவசரத் தள்ளுபடி நேர வரம்புகள் சிந்திக்காமல் வாங்கத் தூண்டும். அத்தியாவசியமற்ற பொருளுக்காகச் சேமிப்பை எடுப்பது உங்கள் இலக்கைத் தாமதப்படுத்தும்.",
              };
            },
          },
        ],
      },
    ],
  },
  {
    id: "emergency",
    number: "02",
    title: "Emergency Expense Challenge",
    subtitle: "Face an unexpected repair or medical expense and see how reserves protect you from debt.",
    imagePath: STORY_IMAGES.emergency,
    difficulty: "beginner",
    estimatedMinutes: 4,
    focusTopics: ["Emergency Reserve", "Costly Debt", "Recovery Planning"],
    introSummary:
      "Life rarely follows a neat budget. This simulation introduces a sudden expense calculated relative to your income and shows how different funding choices affect both your cash and debt.",
    fictionalAssumptions: [
      "Assumes you start with a modest fictional reserve equal to 15% of your entered income.",
      "Unexpected bills and short-term loan interest rates are fictional assumptions for educational comparison.",
    ],
    learningPointsEn: [
      "Even a small emergency buffer drastically reduces panic borrowing.",
      "High-cost informal or short-term credit turns one surprise bill into a multi-month burden.",
      "After an emergency, pausing non-essential spending helps rebuild protection faster.",
    ],
    learningPointsTa: [
      "சிறிய அவசரகாலச் சேமிப்பு கூட, அவசரக் கடனுக்குப் போகும் சூழலைப் பெருமளவில் குறைக்கும்.",
      "அதிக வட்டி உள்ள குறுகிய காலக் கடன் ஒரு திடீர் செலவை பல மாதச் சுமையாக மாற்றும்.",
      "அவசர நிலைக்குப் பிறகு தேவையற்ற செலவுகளைக் குறைத்து, மீண்டும் சேமிப்பைக் கட்டியெழுப்ப வேண்டும்.",
    ],
    steps: [
      {
        id: "em-step-1",
        chapterTitle: "Chapter 1 · Before the Surprise",
        prompt: (ctx) =>
          `You start with a fictional reserve of ${formatMoney(roundMoney(ctx.baseIncome * 0.15), ctx.currency)}. Before any emergency happens, a routine maintenance reminder comes up for your phone/bike (cost: ${formatMoney(roundMoney(ctx.baseIncome * 0.08), ctx.currency)}).`,
        assumptionCallout: "Fictional assumption: Preventive maintenance costs 8% of your income.",
        choices: [
          {
            id: "em-1-a",
            label: "Do preventive maintenance & add 10% to reserve",
            description: "Spend a little early to lower the chance of a larger breakdown.",
            compute: (ctx) => {
              const maint = roundMoney(ctx.baseIncome * 0.08);
              const add = roundMoney(ctx.baseIncome * 0.1);
              return {
                cashDelta: roundMoney(-maint - add),
                savingsDelta: add,
                debtDelta: 0,
                resilienceDelta: 24,
                periodLabel: "Prep",
                outcomeTag: "strong",
                outcomeSummary: `You spent ${formatMoney(maint, ctx.currency)} on upkeep and grew your emergency reserve by ${formatMoney(add, ctx.currency)}.`,
                assumptionNote: "Fictional assumption: Proactive upkeep lowers future disruption stress.",
                guideExplanationEn:
                  "Small preventive care and steady reserve building work together. Both reduce the shock of unexpected events.",
                guideExplanationTa:
                  "சிறிய முன்னெச்சரிக்கை பராமரிப்பும் தொடர்ச்சியான அவசரகாலச் சேமிப்பும் இணைந்து பெரிய நிதி அதிர்ச்சியிலிருந்து காக்கும்.",
              };
            },
          },
          {
            id: "em-1-b",
            label: "Skip maintenance and just keep current savings",
            description: "Hold onto cash for now without adding to the reserve.",
            compute: () => ({
              cashDelta: 0,
              savingsDelta: 0,
              debtDelta: 0,
              resilienceDelta: 0,
              periodLabel: "Prep",
              outcomeTag: "caution",
              outcomeSummary: "You kept all cash untouched, though your emergency reserve stayed small.",
              assumptionNote: "Fictional assumption: Deferring upkeep increases risk of sudden bills.",
              guideExplanationEn:
                "Delaying upkeep feels like saving money today, yet worn parts or neglected health issues frequently turn into costlier urgent bills later.",
              guideExplanationTa:
                "பராமரிப்பைத் தள்ளிப்போடுவது இன்று பணத்தைச் சேமிப்பது போல் தோன்றினாலும், நாளை அதிக அவசரச் செலவாக மாற வாய்ப்புள்ளது.",
            }),
          },
          {
            id: "em-1-c",
            label: "Use savings reserve for a weekend treat",
            description: "Assume emergencies won't happen this cycle.",
            compute: (ctx) => {
              const drain = roundMoney(ctx.baseIncome * 0.12);
              return {
                cashDelta: 0,
                savingsDelta: -drain,
                debtDelta: 0,
                resilienceDelta: -22,
                periodLabel: "Prep",
                outcomeTag: "risk",
                outcomeSummary: `Your reserve dropped by ${formatMoney(drain, ctx.currency)}, leaving very thin protection.`,
                assumptionNote: "Fictional assumption: Treating emergency funds as spendable cash.",
                guideExplanationEn:
                  "An emergency fund loses its power if used for regular wants. Keeping it separate protects you when genuine trouble arrives.",
                guideExplanationTa:
                  "அவசரகால நிதியைச் சாதாரண ஆசைகளுக்குப் பயன்படுத்தினால், உண்மையான நெருக்கடி வரும்போது உங்களுக்குப் பாதுகாப்பு இருக்காது.",
              };
            },
          },
        ],
      },
      {
        id: "em-step-2",
        chapterTitle: "Chapter 2 · The Unexpected Bill",
        prompt: (ctx) =>
          `An urgent medical/repair expense hits: ${formatMoney(roundMoney(ctx.baseIncome * 0.45), ctx.currency)} due immediately. How will you cover it?`,
        assumptionCallout: "Fictional assumption: Sudden bill equals 45% of your entered income.",
        choices: [
          {
            id: "em-2-a",
            label: "Use emergency savings first, then cash buffer",
            description: "Avoid high-interest borrowing wherever possible.",
            compute: (ctx) => {
              const bill = roundMoney(ctx.baseIncome * 0.45);
              const fromReserve = roundMoney(Math.min(Math.max(0, ctx.runningSavings), bill));
              const remaining = roundMoney(bill - fromReserve);
              const fromCash = roundMoney(Math.min(Math.max(0, ctx.runningCash), remaining));
              const debt = roundMoney(remaining - fromCash);
              return {
                cashDelta: -fromCash,
                savingsDelta: -fromReserve,
                debtDelta: debt,
                resilienceDelta: debt > 0 ? 4 : 20,
                periodLabel: "Emergency",
                outcomeTag: debt > 0 ? "balanced" : "strong",
                outcomeSummary:
                  debt > 0
                    ? `Reserve covered ${formatMoney(fromReserve, ctx.currency)}, cash covered ${formatMoney(fromCash, ctx.currency)}, leaving only ${formatMoney(debt, ctx.currency)} short.`
                    : `Paid the full ${formatMoney(bill, ctx.currency)} using your reserve and cash with zero debt added.`,
                assumptionNote: "Fictional assumption: Savings drawn down before cash and borrowing.",
                guideExplanationEn:
                  "This is the exact job of an emergency fund: absorbing a sudden bill so your future income stays free of compounding interest.",
                guideExplanationTa:
                  "திடீர் செலவுகளைக் கடன் இல்லாமல் சமாளிப்பதுதான் அவசரகால நிதியின் முக்கியப் பணி. இதனால் எதிர்கால வருமானம் வட்டி சுமையிலிருந்து பாதுகாக்கப்படும்.",
              };
            },
          },
          {
            id: "em-2-b",
            label: "Take a quick high-interest loan (18% fictional fee/interest)",
            description: "Leave your current cash intact and repay later.",
            compute: (ctx) => {
              const bill = roundMoney(ctx.baseIncome * 0.45);
              const interest = roundMoney(bill * 0.18);
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: roundMoney(bill + interest),
                resilienceDelta: -28,
                periodLabel: "Emergency",
                outcomeTag: "risk",
                outcomeSummary: `Borrowing ${formatMoney(bill, ctx.currency)} added ${formatMoney(interest, ctx.currency)} in interest — total owed: ${formatMoney(bill + interest, ctx.currency)}.`,
                assumptionNote: "Fictional assumption: 18% total short-term financing cost.",
                guideExplanationEn:
                  "High-cost emergency loans solve today's stress by creating a heavier bill later. Comparing the total repayment amount reveals how expensive quick credit can be.",
                guideExplanationTa:
                  "அதிக வட்டி உள்ள அவசரக் கடன் இன்றைய பிரச்சினையைத் தற்காலிகமாகத் தீர்த்து, நாளை பெரிய திருப்பிச் செலுத்தும் சுமையை உருவாக்கும்.",
              };
            },
          },
          {
            id: "em-2-c",
            label: "Split: pay half from cash, ask for installment plan (5% fee)",
            description: "Reduce the upfront cash hit while keeping total fees smaller.",
            compute: (ctx) => {
              const bill = roundMoney(ctx.baseIncome * 0.45);
              const cashPart = roundMoney(bill * 0.5);
              const debtPart = roundMoney(bill * 0.5 * 1.05);
              return {
                cashDelta: -cashPart,
                savingsDelta: 0,
                debtDelta: debtPart,
                resilienceDelta: -5,
                periodLabel: "Emergency",
                outcomeTag: "balanced",
                outcomeSummary: `Paid ${formatMoney(cashPart, ctx.currency)} now and scheduled ${formatMoney(debtPart, ctx.currency)} (including 5% fee) over future periods.`,
                assumptionNote: "Fictional assumption: Hospital/vendor installment fee of 5%.",
                guideExplanationEn:
                  "When savings aren't enough, negotiating a lower-fee payment plan is far less damaging than taking expensive urgent credit.",
                guideExplanationTa:
                  "சேமிப்பு போதாதபோது, அதிக வட்டி கடனை விட குறைந்த கட்டணத் தவணைத் திட்டத்தைக் கேட்டுப் பெறுவது சிறந்த பாதுகாப்பான வழியாகும்.",
              };
            },
          },
        ],
      },
      {
        id: "em-step-3",
        chapterTitle: "Chapter 3 · Recovery Plan",
        prompt: (ctx) =>
          ctx.runningDebt > 0
            ? `The dust has settled, and you still carry ${formatMoney(ctx.runningDebt, ctx.currency)} in simulated debt. How do you plan the next cycle?`
            : "The emergency is paid! Your savings buffer took a hit. How do you rebuild before the next surprise?",
        assumptionCallout: "Fictional assumption: Recovery spending adjustments modeled as percentages of income.",
        choices: [
          {
            id: "em-3-a",
            label: "Pause extras & redirect 20% to rebuild/clear debt",
            description: "Temporarily cut non-essentials to stabilize quickly.",
            compute: (ctx) => {
              const recover = roundMoney(ctx.baseIncome * 0.2);
              const debtPay = roundMoney(Math.min(ctx.runningDebt, recover));
              const toSave = roundMoney(recover - debtPay);
              return {
                cashDelta: -recover,
                savingsDelta: toSave,
                debtDelta: -debtPay,
                resilienceDelta: 22,
                periodLabel: "Recovery",
                outcomeTag: "strong",
                outcomeSummary:
                  debtPay > 0
                    ? `Cleared ${formatMoney(debtPay, ctx.currency)} of debt and added ${formatMoney(toSave, ctx.currency)} back to reserves.`
                    : `Rebuilt ${formatMoney(toSave, ctx.currency)} in your emergency reserve.`,
                assumptionNote: "Fictional assumption: 20% recovery allocation from temporary spending cuts.",
                guideExplanationEn:
                  "Recovering quickly lowers the chance that two emergencies back-to-back derail your finances. Clearing high-cost debt first stops interest from growing.",
                guideExplanationTa:
                  "விரைவாக மீண்டும் சேமிப்பைக் கட்டியெழுப்புவதும், அதிக வட்டி கடனை முதலில் அடைப்பதும் அடுத்த அவசர நிலையைச் சமாளிக்க உதவும்.",
              };
            },
          },
          {
            id: "em-3-b",
            label: "Slow recovery: contribute 8% per cycle",
            description: "Keep regular lifestyle spending mostly unchanged.",
            compute: (ctx) => {
              const recover = roundMoney(ctx.baseIncome * 0.08);
              const debtPay = roundMoney(Math.min(ctx.runningDebt, recover));
              const toSave = roundMoney(recover - debtPay);
              return {
                cashDelta: -recover,
                savingsDelta: toSave,
                debtDelta: -debtPay,
                resilienceDelta: 6,
                periodLabel: "Recovery",
                outcomeTag: "balanced",
                outcomeSummary: `Made steady progress of ${formatMoney(recover, ctx.currency)} toward recovery while keeping comfort spending.`,
                assumptionNote: "Fictional assumption: Moderate 8% rebuilding pace.",
                guideExplanationEn:
                  "Steady recovery still moves you in the right direction, though staying under-buffered for longer leaves more exposure to another surprise.",
                guideExplanationTa:
                  "மெதுவான மீட்பு முயற்சி சரியான திசையில் செல்லும், ஆனால் நீண்ட காலம் குறைந்த பாதுகாப்புடன் இருப்பது சற்று ஆபத்தானது.",
              };
            },
          },
          {
            id: "em-3-c",
            label: "Ignore rebuilding since the crisis is over",
            description: "Return to spending 100% of available cash.",
            compute: (ctx) => {
              const lateFee = ctx.runningDebt > 0 ? roundMoney(ctx.runningDebt * 0.1) : 0;
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: lateFee,
                resilienceDelta: -20,
                periodLabel: "Recovery",
                outcomeTag: "risk",
                outcomeSummary:
                  lateFee > 0
                    ? `Unpaid debt attracted a fictional ${formatMoney(lateFee, ctx.currency)} late charge.`
                    : "Your reserve stayed depleted, leaving you vulnerable to the next unexpected expense.",
                assumptionNote: "Fictional assumption: 10% late charge on ignored unpaid balance.",
                guideExplanationEn:
                  "Unexpected expenses happen in cycles. Waiting until the next crisis to prepare repeats the stress every time.",
                guideExplanationTa:
                  "பிரச்சினை முடிந்துவிட்டது என்று சேமிப்பை மறந்தால், அடுத்த திடீர் செலவில் அதே மன அழுத்தமும் கடனும் மீண்டும் வரும்.",
              };
            },
          },
        ],
      },
    ],
  },
  {
    id: "seasonal",
    number: "03",
    title: "Seasonal Income Challenge",
    subtitle: "Navigate high-income and low-income periods to learn how smoothing prevents cash crunches.",
    imagePath: STORY_IMAGES.seasonal,
    difficulty: "intermediate",
    estimatedMinutes: 4,
    focusTopics: ["Irregular Income", "Peak-Season Reserve", "Fixed Costs"],
    introSummary:
      "Freelancers, gig workers, farmers, and small shopkeepers rarely earn the same amount every cycle. Experience a High (150%), Normal (100%), Low (50%), and Recovery (110%) income wave based on your entered income.",
    fictionalAssumptions: [
      "Seasonal multipliers (150% peak, 100% normal, 50% lean, 110% recovery) are fictional simulation waves.",
      "Fixed essential bills stay at 65% of your normal baseline income across every season.",
    ],
    learningPointsEn: [
      "Fixed bills stay constant even when income drops sharply during off-peak seasons.",
      "Saving windfalls during peak periods creates a bridge fund for lean cycles.",
      "Basing your regular lifestyle on your *average or low* income prevents painful shortfalls.",
    ],
    learningPointsTa: [
      "குறைந்த வருமானக் காலங்களிலும் அத்தியாவசிய நிலையான செலவுகள் மாறாது.",
      "அதிக வருமானக் காலத்தில் சேமிக்கும் பணமே குறைந்த வருமானக் காலத்திற்குப் பாலமாக அமையும்.",
      "உச்ச வருமானத்தை அல்லாமல், சராசரி வருமானத்தை அடிப்படையாகக் கொண்டு வாழ்வதே பாதுகாப்பானது.",
    ],
    steps: [
      {
        id: "se-step-1",
        chapterTitle: "Season 1 · Peak Season (150% Income)",
        prompt: (ctx) =>
          `Demand surges! You earn ${formatMoney(roundMoney(ctx.baseIncome * 1.5), ctx.currency)} this cycle, while fixed bills are ${formatMoney(roundMoney(ctx.baseIncome * 0.65), ctx.currency)}. What do you do with the extra 50%?`,
        assumptionCallout: "Fictional assumption: Peak season income is 150% of your baseline; fixed bills stay at 65%.",
        choices: [
          {
            id: "se-1-a",
            label: "Save the entire extra 50% as a Lean-Season Fund",
            description: "Keep your lifestyle fixed at your baseline income level.",
            compute: (ctx) => {
              const income = roundMoney(ctx.baseIncome * 1.5);
              const bills = roundMoney(ctx.baseIncome * 0.65);
              const save = roundMoney(ctx.baseIncome * 0.5);
              return {
                cashDelta: roundMoney(income - bills - save - ctx.runningCash),
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 30,
                periodLabel: "Peak (150%)",
                outcomeTag: "strong",
                outcomeSummary: `Peak income paid ${formatMoney(bills, ctx.currency)} in bills and banked ${formatMoney(save, ctx.currency)} for low seasons.`,
                assumptionNote: "Fictional assumption: Entire 50% peak surplus moved to reserve.",
                guideExplanationEn:
                  "Treating peak-season income as temporary rather than permanent is the single strongest habit for irregular earners.",
                guideExplanationTa:
                  "அதிக வருமானத்தை நிரந்தரமாக நினைக்காமல், அதிலிருந்து கூடுதல் பகுதியைச் சேமிப்பதே மாறுபடும் வருமானம் கொண்டவர்களுக்கான சிறந்த பழக்கம்.",
              };
            },
          },
          {
            id: "se-1-b",
            label: "Save half the bonus (25%), upgrade lifestyle with the rest",
            description: "Enjoy part of the boom while storing a moderate buffer.",
            compute: (ctx) => {
              const income = roundMoney(ctx.baseIncome * 1.5);
              const bills = roundMoney(ctx.baseIncome * 0.65);
              const lifestyle = roundMoney(ctx.baseIncome * 0.25);
              const save = roundMoney(ctx.baseIncome * 0.25);
              return {
                cashDelta: roundMoney(income - bills - lifestyle - save - ctx.runningCash),
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 12,
                periodLabel: "Peak (150%)",
                outcomeTag: "balanced",
                outcomeSummary: `Saved ${formatMoney(save, ctx.currency)} and enjoyed ${formatMoney(lifestyle, ctx.currency)} extra during the peak cycle.`,
                assumptionNote: "Fictional assumption: Bonus split 50/50 between reserve and lifestyle.",
                guideExplanationEn:
                  "Splitting a windfall gives you some reward today while building a partial cushion for slower months ahead.",
                guideExplanationTa:
                  "கூடுதல் வருமானத்தைப் பாதியாகப் பிரித்துச் சேமிப்பது ஓரளவு பாதுகாப்பைத் தரும்; எனினும் நீண்ட மந்த காலத்திற்கு இது போதாமல் போகலாம்.",
              };
            },
          },
          {
            id: "se-1-c",
            label: "Spend generously & commit to new fixed subscriptions (35%)",
            description: "Upgrade your ongoing lifestyle assuming peaks will continue.",
            compute: (ctx) => {
              const income = roundMoney(ctx.baseIncome * 1.5);
              const bills = roundMoney(ctx.baseIncome * 0.65);
              const upgrade = roundMoney(ctx.baseIncome * 0.6);
              return {
                cashDelta: roundMoney(income - bills - upgrade - ctx.runningCash),
                savingsDelta: 0,
                debtDelta: 0,
                resilienceDelta: -20,
                periodLabel: "Peak (150%)",
                outcomeTag: "risk",
                outcomeSummary: `Lifestyle spending jumped to ${formatMoney(upgrade, ctx.currency)} with zero reserve saved for the coming dip.`,
                assumptionNote: "Fictional assumption: Assuming peak earnings repeat every period.",
                guideExplanationEn:
                  "Upgrading fixed expenses during a peak season creates a painful trap the moment demand cools down.",
                guideExplanationTa:
                  "அதிக வருமானக் காலத்தில் புதிய நிரந்தரச் செலவுகளை உருவாக்கினால், வருமானம் குறையும்போது கடும் நெருக்கடி ஏற்படும்.",
              };
            },
          },
        ],
      },
      {
        id: "se-step-2",
        chapterTitle: "Season 2 · Normal Season (100% Income)",
        prompt: (ctx) =>
          `Income returns to normal: ${formatMoney(ctx.baseIncome, ctx.currency)}. Fixed bills are ${formatMoney(roundMoney(ctx.baseIncome * 0.65), ctx.currency)}. How do you manage?`,
        assumptionCallout: "Fictional assumption: Normal season equals 100% of your baseline income.",
        choices: [
          {
            id: "se-2-a",
            label: "Live modestly & add 15% more to reserve",
            description: "Top up your buffer while earnings are steady.",
            compute: (ctx) => {
              const net = roundMoney(ctx.baseIncome * 0.2);
              const save = roundMoney(ctx.baseIncome * 0.15);
              return {
                cashDelta: net,
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 18,
                periodLabel: "Normal (100%)",
                outcomeTag: "strong",
                outcomeSummary: `Covered bills, kept ${formatMoney(net, ctx.currency)} cash flow, and grew your buffer by ${formatMoney(save, ctx.currency)}.`,
                assumptionNote: "Fictional assumption: 15% added to seasonal buffer.",
                guideExplanationEn:
                  "Normal months are quiet opportunities to strengthen your safety net before an inevitable slowdown arrives.",
                guideExplanationTa:
                  "சாதாரண மாதங்களில்தான் எதிர்பார்க்கக்கூடிய மந்த காலத்திற்கான பாதுகாப்பு நிதியை மேலும் வலுப்படுத்த முடியும்.",
              };
            },
          },
          {
            id: "se-2-b",
            label: "Break even — spend all remaining cash",
            description: "Neither add to nor withdraw from savings.",
            compute: () => ({
              cashDelta: 0,
              savingsDelta: 0,
              debtDelta: 0,
              resilienceDelta: 0,
              periodLabel: "Normal (100%)",
              outcomeTag: "balanced",
              outcomeSummary: "Bills were covered cleanly, and your reserve held steady for now.",
              assumptionNote: "Fictional assumption: 100% of normal income spent.",
              guideExplanationEn:
                "Breaking even avoids debt in average times, yet relies entirely on earlier peak savings when lean months hit.",
              guideExplanationTa:
                "வரவும் செலவும் சமமாக இருப்பது கடன் இல்லாமல் வைத்திருக்கும், ஆனால் குறைந்த வருமானக் காலத்தில் பழைய சேமிப்பை மட்டுமே நம்பியிருக்க நேரிடும்.",
            }),
          },
        ],
      },
      {
        id: "se-step-3",
        chapterTitle: "Season 3 · Lean Season (50% Income)",
        prompt: (ctx) =>
          `Slow season arrives! Income drops by half to ${formatMoney(roundMoney(ctx.baseIncome * 0.5), ctx.currency)}, yet essential bills remain ${formatMoney(roundMoney(ctx.baseIncome * 0.65), ctx.currency)}. Gap: ${formatMoney(roundMoney(ctx.baseIncome * 0.15), ctx.currency)} plus daily needs.`,
        assumptionCallout: "Fictional assumption: Lean season drops income to 50% while fixed bills stay 65%.",
        choices: [
          {
            id: "se-3-a",
            label: "Draw carefully from your Lean-Season Fund",
            description: "Bridge the shortfall using stored peak-season reserves.",
            compute: (ctx) => {
              const gap = roundMoney(ctx.baseIncome * 0.25);
              const fromSave = roundMoney(Math.min(Math.max(0, ctx.runningSavings), gap));
              const debt = roundMoney(gap - fromSave);
              return {
                cashDelta: 0,
                savingsDelta: -fromSave,
                debtDelta: debt,
                resilienceDelta: debt > 0 ? -6 : 20,
                periodLabel: "Lean (50%)",
                outcomeTag: debt > 0 ? "caution" : "strong",
                outcomeSummary:
                  debt > 0
                    ? `Your reserve covered ${formatMoney(fromSave, ctx.currency)}, leaving ${formatMoney(debt, ctx.currency)} borrowed.`
                    : `Your peak-season reserve smoothed the entire ${formatMoney(gap, ctx.currency)} gap with zero debt!`,
                assumptionNote: "Fictional assumption: Total lean gap (bills + minimum living) modeled at 25% of baseline.",
                guideExplanationEn:
                  "This is income smoothing in action: surplus from peak cycles funds the gap during slow cycles so your life stays stable.",
                guideExplanationTa:
                  "இதுதான் வருமானச் சமநிலைப்படுத்தல் (income smoothing): அதிக வருமானக் காலத்து உபரிப் பணம், மந்த காலத்துப் பற்றாக்குறையைக் கடன் இல்லாமல் நிரப்புகிறது.",
              };
            },
          },
          {
            id: "se-3-b",
            label: "Borrow the full gap at 12% fictional interest",
            description: "Keep savings locked and cover the slow season with short-term debt.",
            compute: (ctx) => {
              const gap = roundMoney(ctx.baseIncome * 0.25);
              const interest = roundMoney(gap * 0.12);
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: roundMoney(gap + interest),
                resilienceDelta: -24,
                periodLabel: "Lean (50%)",
                outcomeTag: "risk",
                outcomeSummary: `Borrowed ${formatMoney(gap, ctx.currency)} + ${formatMoney(interest, ctx.currency)} interest to cover fixed expenses.`,
                assumptionNote: "Fictional assumption: 12% seasonal borrowing interest.",
                guideExplanationEn:
                  "Using high-cost credit during predictable low seasons turns normal business cycles into shrinking future profits.",
                guideExplanationTa:
                  "எதிர்பார்க்கக்கூடிய மந்த காலத்திலேயே அதிக வட்டிக்குக் கடன் வாங்குவது, அடுத்த கட்ட வருமானத்தில் வட்டியாகப் பெரும் பகுதியை எடுத்துவிடும்.",
              };
            },
          },
        ],
      },
      {
        id: "se-step-4",
        chapterTitle: "Season 4 · Recovery Cycle (110% Income)",
        prompt: (ctx) =>
          `Demand picks back up to ${formatMoney(roundMoney(ctx.baseIncome * 1.1), ctx.currency)}. How do you reset your seasonal plan?`,
        assumptionCallout: "Fictional assumption: Recovery income rebounds to 110% of baseline.",
        choices: [
          {
            id: "se-4-a",
            label: "Pay down any debt first, then replenish reserve",
            description: "Use the 10% bounce + disciplined budget to reset stronger.",
            compute: (ctx) => {
              const available = roundMoney(ctx.baseIncome * 0.25);
              const debtPay = roundMoney(Math.min(ctx.runningDebt, available));
              const rest = roundMoney(available - debtPay);
              return {
                cashDelta: roundMoney(ctx.baseIncome * 0.1),
                savingsDelta: rest,
                debtDelta: -debtPay,
                resilienceDelta: 20,
                periodLabel: "Recovery (110%)",
                outcomeTag: "strong",
                outcomeSummary:
                  debtPay > 0
                    ? `Cleared ${formatMoney(debtPay, ctx.currency)} debt and restored ${formatMoney(rest, ctx.currency)} in reserve.`
                    : `Replenished ${formatMoney(rest, ctx.currency)} in reserve ahead of the next cycle.`,
                assumptionNote: "Fictional assumption: Disciplined rebound allocation.",
                guideExplanationEn:
                  "Resetting your reserve during recovery closes the seasonal loop and ensures the next dip feels manageable rather than frightening.",
                guideExplanationTa:
                  "வருமானம் திரும்பியவுடன் கடனை அடைத்து மீண்டும் சேமிப்பை நிரப்புவதன் மூலம், அடுத்த மந்த காலத்தை நம்பிக்கையுடன் எதிர்கொள்ளலாம்.",
              };
            },
          },
          {
            id: "se-4-b",
            label: "Celebrate immediately and leave planning for next peak",
            description: "Spend the extra 10% boost right away.",
            compute: (ctx) => ({
              cashDelta: 0,
              savingsDelta: 0,
              debtDelta: ctx.runningDebt > 0 ? roundMoney(ctx.runningDebt * 0.08) : 0,
              resilienceDelta: -10,
              periodLabel: "Recovery (110%)",
              outcomeTag: "caution",
              outcomeSummary:
                ctx.runningDebt > 0
                  ? `Debt carried forward grew by ${formatMoney(roundMoney(ctx.runningDebt * 0.08), ctx.currency)} in interest.`
                  : "Spent the rebound bonus without rebuilding your lean-season cushion.",
              assumptionNote: "Fictional assumption: 8% continued interest if debt remains unpaid.",
              guideExplanationEn:
                "Without consistent rebuilding across normal and recovery seasons, peak months alone rarely cover prolonged slow periods.",
              guideExplanationTa:
                "சாதாரண மற்றும் மீட்புக் காலங்களில் தொடர்ந்து சேமிப்பை நிரப்பாவிட்டால், உச்ச மாத வருமானம் மட்டுமே போதாது.",
            }),
          },
        ],
      },
    ],
  },
  {
    id: "interest-inflation",
    number: "04",
    title: "Interest and Inflation Challenge",
    subtitle: "See how rising prices erode buying power, how interest compounds, and why missed loan repayments hurt.",
    imagePath: STORY_IMAGES.inflation,
    difficulty: "advanced",
    estimatedMinutes: 5,
    focusTopics: ["Inflation", "Compound Interest", "Loan Default Risk"],
    introSummary:
      "This story explores three silent forces behind long-term money outcomes: inflation making everyday baskets costlier, compounding interest growing both savings and debt, and missed repayments triggering loan default penalties.",
    fictionalAssumptions: [
      "Assumes a fictional 8% annual inflation rate on an everyday basket equal to 60% of your entered income.",
      "Simulated loan equals 100% of your entered income at a fictional 14% annual interest rate with 5% late-payment penalties for missed installments.",
    ],
    learningPointsEn: [
      "Inflation reduces what the same amount of cash can buy over time.",
      "Compound interest rewards patient savers and penalizes overdue borrowers.",
      "Missing loan repayments triggers late fees, rising principal, credit score harm, and default risk.",
    ],
    learningPointsTa: [
      "பணவீக்கம் என்பது காலப்போக்கில் ஒரே தொகைக்கு வாங்கக்கூடிய பொருட்களின் அளவைக் குறைக்கிறது.",
      "கூட்டு வட்டி சேமிப்பவர்களுக்கு வளர்ச்சியையும், கடன் தாமதப்படுத்துபவர்களுக்கு அதிக சுமையையும் தரும்.",
      "கடன் தவணையைத் தவறவிடுவது அபராதம், அதிகரிக்கும் கடன் சுமை மற்றும் கடன் மதிப்பு (credit score) சரிவுக்கு வழிவகுக்கும்.",
    ],
    steps: [
      {
        id: "ii-step-1",
        chapterTitle: "Chapter 1 · Rising Prices (Inflation)",
        prompt: (ctx) => {
          const basketToday = roundMoney(ctx.baseIncome * 0.6);
          const basketLater = roundMoney(basketToday * Math.pow(1.08, 3));
          return `Your everyday basket costs ${formatMoney(basketToday, ctx.currency)} today. At a fictional 8% annual inflation rate, the exact same basket rises to ${formatMoney(basketLater, ctx.currency)} in 3 years. How do you prepare?`;
        },
        assumptionCallout: "Fictional assumption: 8% yearly inflation over 3 years applied to 60% of your baseline income.",
        choices: [
          {
            id: "ii-1-a",
            label: "Increase savings buffer & review recurring expenses",
            description: "Adjust your budget upward early to keep pace with rising prices.",
            compute: (ctx) => {
              const save = roundMoney(ctx.baseIncome * 0.18);
              const trim = roundMoney(ctx.baseIncome * 0.08);
              return {
                cashDelta: roundMoney(-save + trim),
                savingsDelta: save,
                debtDelta: 0,
                resilienceDelta: 22,
                periodLabel: "Inflation",
                outcomeTag: "strong",
                outcomeSummary: `Added ${formatMoney(save, ctx.currency)} to savings and freed ${formatMoney(trim, ctx.currency)} by reviewing rising costs.`,
                assumptionNote: "Fictional assumption: 8% savings gained via recurring subscription trim.",
                guideExplanationEn:
                  "Inflation quietly shrinks idle cash's buying power. Tracking essential price increases yearly lets you adapt budgets before running into deficits.",
                guideExplanationTa:
                  "பணவீக்கம் பணத்தின் வாங்கும் சக்தியை அமைதியாகக் குறைக்கும். விலை உயர்வுக்கு ஏற்ப ஆண்டுதோறும் வரவு-செலவை மாற்றுவது பற்றாக்குறையைத் தடுக்கும்.",
              };
            },
          },
          {
            id: "ii-1-b",
            label: "Keep spending identical and ignore price increases",
            description: "Leave your budget unchanged while costs climb.",
            compute: (ctx) => {
              const squeeze = roundMoney(ctx.baseIncome * 0.15);
              return {
                cashDelta: -squeeze,
                savingsDelta: 0,
                debtDelta: 0,
                resilienceDelta: -12,
                periodLabel: "Inflation",
                outcomeTag: "caution",
                outcomeSummary: `Price increases squeezed your remaining cash by ${formatMoney(squeeze, ctx.currency)} without adding any buffer.`,
                assumptionNote: "Fictional assumption: 15% cumulative buying-power squeeze.",
                guideExplanationEn:
                  "Even if your salary stays the same, rising prices mean the real value of your income falls. Static budgets gradually slip into deficit.",
                guideExplanationTa:
                  "வருமானம் மாறாமல் இருக்கும்போது விலை உயர்ந்தால், உங்கள் உண்மையான வாங்கும் சக்தி குறையும். பழைய பட்ஜெட் பற்றாக்குறையாக மாறும்.",
              };
            },
          },
        ],
      },
      {
        id: "ii-step-2",
        chapterTitle: "Chapter 2 · Simple vs Compound Borrowing Cost",
        prompt: (ctx) => {
          const loan = roundMoney(ctx.baseIncome);
          const simple1Yr = roundMoney(loan * 0.14);
          const comp3Yr = roundMoney(loan * (Math.pow(1.14, 3) - 1));
          return `Suppose you face a fictional loan of ${formatMoney(loan, ctx.currency)} at 14% annual interest. One year of interest is ${formatMoney(simple1Yr, ctx.currency)}, whereas leaving it unpaid to compound for 3 years adds ${formatMoney(comp3Yr, ctx.currency)} in interest!`;
        },
        assumptionCallout: "Fictional assumption: 14% interest rate comparing 1 year vs 3 years compounded unpaid.",
        choices: [
          {
            id: "ii-2-a",
            label: "Pay the scheduled installment on time",
            description: "Reduce principal steadily to keep interest shrinking.",
            compute: (ctx) => {
              const payment = roundMoney(ctx.baseIncome * 0.3);
              const interest = roundMoney(ctx.baseIncome * 0.05);
              const principalPaid = roundMoney(payment - interest);
              return {
                cashDelta: -payment,
                savingsDelta: 0,
                debtDelta: roundMoney(ctx.baseIncome - principalPaid),
                resilienceDelta: 25,
                periodLabel: "Repayment",
                outcomeTag: "strong",
                outcomeSummary: `Paid ${formatMoney(payment, ctx.currency)} on time (${formatMoney(principalPaid, ctx.currency)} toward principal, ${formatMoney(interest, ctx.currency)} interest).`,
                assumptionNote: "Fictional assumption: Simulated repayment schedule on a loan equal to 1x income.",
                guideExplanationEn:
                  "Every timely payment chips away at the principal balance, shrinking the amount future interest is calculated on and protecting your credit profile.",
                guideExplanationTa:
                  "நேரத்தில் செலுத்தும் ஒவ்வொரு தவணையும் அசல் தொகையைக் குறைத்து, எதிர்கால வட்டியைச் சிறியதாக்கும் மற்றும் உங்கள் கடன் நம்பகத்தன்மையைப் பாதுகாக்கும்.",
              };
            },
          },
          {
            id: "ii-2-b",
            label: "Pay only minimum interest — leave principal unchanged",
            description: "Lower today's outflow, keeping total debt high.",
            compute: (ctx) => {
              const minPay = roundMoney(ctx.baseIncome * 0.14);
              return {
                cashDelta: -minPay,
                savingsDelta: 0,
                debtDelta: roundMoney(ctx.baseIncome),
                resilienceDelta: -10,
                periodLabel: "Repayment",
                outcomeTag: "caution",
                outcomeSummary: `Paid ${formatMoney(minPay, ctx.currency)} in interest only — the full ${formatMoney(ctx.baseIncome, ctx.currency)} principal remains owed.`,
                assumptionNote: "Fictional assumption: Interest-only payment avoids late fees but leaves principal untouched.",
                guideExplanationEn:
                  "Paying only interest prevents immediate default, yet keeps you paying fees over and over without actually becoming debt-free.",
                guideExplanationTa:
                  "வட்டியை மட்டும் செலுத்துவது உடனடி அபராதத்தைத் தவிர்க்கும்; ஆனால் அசல் தொகை குறையாமல் தொடர்ந்து சுமையாக இருக்கும்.",
              };
            },
          },
          {
            id: "ii-2-c",
            label: "Skip this repayment completely",
            description: "Hold onto cash and miss the due date.",
            compute: (ctx) => {
              const principal = roundMoney(ctx.baseIncome);
              const latePenalty = roundMoney(principal * 0.05);
              const accruedInt = roundMoney(principal * 0.14);
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: roundMoney(principal + latePenalty + accruedInt),
                resilienceDelta: -32,
                periodLabel: "Missed EMI",
                outcomeTag: "risk",
                outcomeSummary: `Missed repayment triggered a ${formatMoney(latePenalty, ctx.currency)} penalty plus ${formatMoney(accruedInt, ctx.currency)} interest. Balance jumped to ${formatMoney(principal + latePenalty + accruedInt, ctx.currency)}.`,
                assumptionNote: "Fictional assumption: 5% late penalty + 14% annual interest added.",
                guideExplanationEn:
                  "Skipping a payment doesn't pause the clock. Late penalties and interest get added right on top, accelerating debt growth and lowering creditworthiness.",
                guideExplanationTa:
                  "தவணையைத் தவிர்ப்பதால் கடன் நின்றுவிடாது. தாமத அபராதமும் வட்டியும் அசலுடன் சேர்ந்து மொத்தக் கடன் தொகையை வேகமாக உயர்த்தும்.",
              };
            },
          },
        ],
      },
      {
        id: "ii-step-3",
        chapterTitle: "Chapter 3 · Handling Loan Default Risk",
        prompt: (ctx) =>
          `You are facing pressure on a ${formatMoney(Math.max(ctx.baseIncome * 0.5, ctx.runningDebt), ctx.currency)} balance. Two consecutive missed payments can push a loan toward formal default status (affecting future borrowing ability, triggering collection notices, and compounding penalties). What is the safest path?`,
        assumptionCallout: "Fictional assumption: Illustrates educational consequences of loan default vs proactive lender communication.",
        choices: [
          {
            id: "ii-3-a",
            label: "Contact lender early & negotiate a smaller affordable plan",
            description: "Restructure before formal default damages your financial record.",
            compute: (ctx) => {
              const currentDebt = ctx.runningDebt > 0 ? ctx.runningDebt : roundMoney(ctx.baseIncome * 0.7);
              const reducedPay = roundMoney(currentDebt * 0.25);
              return {
                cashDelta: -reducedPay,
                savingsDelta: 0,
                debtDelta: -reducedPay,
                resilienceDelta: 22,
                periodLabel: "Restructure",
                outcomeTag: "strong",
                outcomeSummary: `Acknowledging the issue early stopped penalty escalation and cleared ${formatMoney(reducedPay, ctx.currency)} safely.`,
                assumptionNote: "Fictional assumption: Proactive restructuring waives additional default penalty.",
                guideExplanationEn:
                  "Communicating early with a lender before missing payments can help arrange modified terms and avoid the severe long-term impact of formal loan default.",
                guideExplanationTa:
                  "கடன் தவணை தவறுவதற்கு முன்பே கடன் வழங்கிய நிறுவனத்தைத் தொடர்புகொண்டு பேசினால், மாற்றுத் தவணைத் திட்டத்தின் மூலம் 'loan default' பாதிப்பைத் தவிர்க்கலாம்.",
              };
            },
          },
          {
            id: "ii-3-b",
            label: "Ignore notices and default on the loan",
            description: "Stop responding and let unpaid balances accumulate.",
            compute: (ctx) => {
              const currentDebt = ctx.runningDebt > 0 ? ctx.runningDebt : roundMoney(ctx.baseIncome);
              const penalty = roundMoney(currentDebt * 0.2);
              return {
                cashDelta: 0,
                savingsDelta: 0,
                debtDelta: penalty,
                resilienceDelta: -40,
                periodLabel: "Default Risk",
                outcomeTag: "risk",
                outcomeSummary: `Default consequences added ${formatMoney(penalty, ctx.currency)} in penalties, damaged simulated credit standing, and restricted future credit access.`,
                assumptionNote: "Fictional assumption: 20% combined default penalty & recovery charge for educational display.",
                guideExplanationEn:
                  "Loan default is far more serious than one missed bill: it sharply raises total debt via legal/penalty fees, hurts credit scores for years, and makes future housing, education, or business financing harder.",
                guideExplanationTa:
                  "கடனைத் திருப்பிச் செலுத்தாமல் விடுவது (Loan Default) பல ஆண்டுகளுக்கு உங்கள் கடன் மதிப்பைப் பாதிக்கும்; அபராதங்களுடன் எதிர்காலக் கல்வி/வீட்டுக் கடன்களைப் பெறுவது கடினமாகும்.",
              };
            },
          },
        ],
      },
    ],
  },
];

export function evaluateStoryEnding(resilience: number): {
  rating: "resilient" | "balanced" | "strained" | "at-risk";
  title: string;
  summary: string;
  points: number;
} {
  if (resilience >= 90) {
    return {
      rating: "resilient",
      title: "Financially Resilient",
      summary: "Your choices protected essentials, kept debt low, and built a strong cushion for future shocks.",
      points: 180,
    };
  }
  if (resilience >= 60) {
    return {
      rating: "balanced",
      title: "Balanced Decision Maker",
      summary: "You made thoughtful trade-offs and stayed mostly stable, with a few areas to strengthen next time.",
      points: 135,
    };
  }
  if (resilience >= 35) {
    return {
      rating: "strained",
      title: "Budget Under Strain",
      summary: "Several choices squeezed your margin or raised debt. Replay to test how earlier reserves change the outcome.",
      points: 95,
    };
  }
  return {
    rating: "at-risk",
    title: "High Financial Risk",
    summary: "Short-term borrowing or missed repayments compounded quickly. Notice how early buffers prevent this spiral.",
    points: 70,
  };
}
