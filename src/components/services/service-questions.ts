export type MCQQuestion = {
  id: string;
  question: string;
  options: string[];
  emoji: string;
};

export type ServiceMCQ = {
  category: string;
  questions: MCQQuestion[];
};

// Default questions used when category not found
const DEFAULT_QUESTIONS: MCQQuestion[] = [
  {
    id: "scope",
    emoji: "📋",
    question: "What is the scope of work?",
    options: ["Small repair / minor work", "Medium project", "Large project", "Full new installation"],
  },
  {
    id: "timeline",
    emoji: "📅",
    question: "When do you need it done?",
    options: ["ASAP (urgent)", "Within 1 week", "Within 1 month", "Flexible / no rush"],
  },
  {
    id: "budget",
    emoji: "💰",
    question: "What is your budget range?",
    options: ["Under £10,000", "£10,000 – £50,000", "£50,000 – £200,000", "Above £200,000"],
  },
  {
    id: "location",
    emoji: "📍",
    question: "Where is the work location?",
    options: ["Residential (home)", "Commercial (office/shop)", "Industrial site", "Outdoor / open area"],
  },
];

export const SERVICE_MCQ: Record<string, MCQQuestion[]> = {
  "Residential Construction": [
    {
      id: "propertyType",
      emoji: "🏠",
      question: "What type of property are you building?",
      options: ["Villa / Bungalow", "Apartment / Flat", "Row House / Duplex", "Farm House"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "What is the approximate built-up area?",
      options: ["Under 500 sq ft", "500 – 1,000 sq ft", "1,000 – 2,000 sq ft", "Above 2,000 sq ft"],
    },
    {
      id: "timeline",
      emoji: "📅",
      question: "What is your expected timeline?",
      options: ["Start immediately", "Within 1 month", "1 – 3 months", "3+ months / planning phase"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "What is your approximate budget?",
      options: ["Under £100,000", "£100,000 – £250,000", "£250,000 – £500,000", "Above £500,000"],
    },
  ],

  "Commercial Construction": [
    {
      id: "buildingType",
      emoji: "🏢",
      question: "What type of commercial building?",
      options: ["Office building", "Retail / Showroom", "Warehouse / Factory", "Restaurant / Hotel"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "What is the floor area?",
      options: ["Under 1,000 sq ft", "1,000 – 5,000 sq ft", "5,000 – 20,000 sq ft", "Above 20,000 sq ft"],
    },
    {
      id: "timeline",
      emoji: "📅",
      question: "Expected construction timeline?",
      options: ["Under 3 months", "3 – 6 months", "6 – 12 months", "Over 1 year"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Approximate budget?",
      options: ["Under £250,000", "£250,000 – £1,000,000", "£1,000,000 – £5,000,000", "Above £5,000,000"],
    },
  ],

  "Electrical Works": [
    {
      id: "workType",
      emoji: "⚡",
      question: "What type of electrical work is needed?",
      options: ["New wiring / full installation", "Repair / fault fixing", "Panel / DB upgrade", "Solar / EV charging setup"],
    },
    {
      id: "propertyType",
      emoji: "🏠",
      question: "Property type?",
      options: ["Residential home", "Apartment / flat", "Office / commercial", "Industrial / factory"],
    },
    {
      id: "urgency",
      emoji: "🚨",
      question: "How urgent is this?",
      options: ["Emergency — power outage", "Urgent — within 48 hours", "This week", "Flexible timing"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Expected budget?",
      options: ["Under £5,000", "£5,000 – £25,000", "£25,000 – £100,000", "Above £100,000"],
    },
  ],

  "Plumbing & Sanitation": [
    {
      id: "workType",
      emoji: "🚿",
      question: "What type of plumbing work?",
      options: ["Leakage / repair", "New pipe installation", "Bathroom fitting", "Drainage / sewage work"],
    },
    {
      id: "floors",
      emoji: "🏗️",
      question: "How many floors / bathrooms involved?",
      options: ["1 bathroom", "2 – 3 bathrooms", "Full house (4+)", "Entire building"],
    },
    {
      id: "urgency",
      emoji: "🚨",
      question: "Urgency level?",
      options: ["Emergency — active leak", "Urgent — within 24 hrs", "This week", "Flexible"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Approximate budget?",
      options: ["Under £2,000", "£2,000 – £15,000", "£15,000 – £50,000", "Above £50,000"],
    },
  ],

  "Renovation & Remodeling": [
    {
      id: "renovationType",
      emoji: "🔨",
      question: "What kind of renovation?",
      options: ["Full home renovation", "Kitchen remodel", "Bathroom renovation", "Single room / partial"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "Area to be renovated?",
      options: ["Under 200 sq ft", "200 – 500 sq ft", "500 – 1,500 sq ft", "Above 1,500 sq ft"],
    },
    {
      id: "timeline",
      emoji: "📅",
      question: "Preferred timeline?",
      options: ["Within 2 weeks", "Within 1 month", "1 – 3 months", "Flexible"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget range?",
      options: ["Under £50,000", "£50,000 – £200,000", "£200,000 – £1,000,000", "Above £1,000,000"],
    },
  ],

  "Interior Finishing": [
    {
      id: "finishType",
      emoji: "🪟",
      question: "What interior finishing work?",
      options: ["False ceiling / POP", "Flooring / tiles", "Wall panelling / wallpaper", "Complete interior design"],
    },
    {
      id: "rooms",
      emoji: "🛏️",
      question: "Number of rooms?",
      options: ["1 room", "2 – 3 rooms", "Full apartment (4+)", "Commercial space"],
    },
    {
      id: "style",
      emoji: "🎨",
      question: "Preferred design style?",
      options: ["Modern / contemporary", "Traditional / classic", "Minimalist", "Luxury / premium"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget range?",
      options: ["Under £100,000", "£100,000 – £500,000", "£500,000 – £1,500,000", "Above £1,500,000"],
    },
  ],

  "Painting & Finishing": [
    {
      id: "paintType",
      emoji: "🎨",
      question: "What painting work is needed?",
      options: ["Interior walls", "Exterior / facade", "Both interior & exterior", "Waterproofing + paint"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "Approximate area to be painted?",
      options: ["Under 500 sq ft", "500 – 1,500 sq ft", "1,500 – 3,000 sq ft", "Above 3,000 sq ft"],
    },
    {
      id: "paintQuality",
      emoji: "✨",
      question: "Preferred paint quality?",
      options: ["Economy / budget", "Standard", "Premium / luxury", "Not sure — need recommendation"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget range?",
      options: ["Under £10,000", "£10,000 – £50,000", "£50,000 – £200,000", "Above £200,000"],
    },
  ],

  "Roofing & Waterproofing": [
    {
      id: "roofType",
      emoji: "🏚️",
      question: "Type of roofing work?",
      options: ["Waterproofing treatment", "New roof construction", "Roof repair / leak fix", "Terrace garden / insulation"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "Roof area?",
      options: ["Under 500 sq ft", "500 – 1,500 sq ft", "1,500 – 3,000 sq ft", "Above 3,000 sq ft"],
    },
    {
      id: "urgency",
      emoji: "🚨",
      question: "Urgency?",
      options: ["Emergency — active leak", "Before monsoon", "Planned maintenance", "New construction"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget?",
      options: ["Under £15,000", "£15,000 – £75,000", "£75,000 – £300,000", "Above £300,000"],
    },
  ],

  "Structural Engineering": [
    {
      id: "workType",
      emoji: "🏗️",
      question: "What structural work is needed?",
      options: ["Structural audit / inspection", "Strengthening / retrofitting", "Foundation work", "RCC design & execution"],
    },
    {
      id: "buildingAge",
      emoji: "🏛️",
      question: "Building age?",
      options: ["Under 5 years (new)", "5 – 15 years", "15 – 30 years", "Above 30 years"],
    },
    {
      id: "floors",
      emoji: "🏢",
      question: "Number of floors?",
      options: ["Ground + 1 floor", "2 – 4 floors", "5 – 10 floors", "Above 10 floors"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget range?",
      options: ["Under £50,000", "£50,000 – £500,000", "£500,000 – £2,000,000", "Above £2,000,000"],
    },
  ],

  "Landscaping": [
    {
      id: "landscapeType",
      emoji: "🌿",
      question: "What landscaping work?",
      options: ["Garden design & planting", "Lawn / grass installation", "Paving / pathway", "Water feature / fountain"],
    },
    {
      id: "area",
      emoji: "📐",
      question: "Outdoor area size?",
      options: ["Small (under 200 sq ft)", "Medium (200 – 1,000 sq ft)", "Large (1,000+ sq ft)", "Full compound / estate"],
    },
    {
      id: "maintenance",
      emoji: "🔧",
      question: "Do you need ongoing maintenance?",
      options: ["One-time work only", "Monthly maintenance", "Weekly maintenance", "Full AMC contract"],
    },
    {
      id: "budget",
      emoji: "💰",
      question: "Budget?",
      options: ["Under £20,000", "£20,000 – £100,000", "£100,000 – £500,000", "Above £500,000"],
    },
  ],
};

/** Map canonical TRADE_NAMES / common labels → SERVICE_MCQ keys */
const CATEGORY_ALIASES: Record<string, string> = {
  Roofing: "Roofing & Waterproofing",
  "Fascias, Soffits & Guttering": "Roofing & Waterproofing",
  "Chimney & Fireplace": "Roofing & Waterproofing",
  "Roofing & Chimneys": "Roofing & Waterproofing",
  "Painting & Decorating": "Painting & Finishing",
  "Plastering & Rendering": "Painting & Finishing",
  Plumbing: "Plumbing & Sanitation",
  "Central Heating": "Plumbing & Sanitation",
  "Gas Works": "Plumbing & Sanitation",
  "Air conditioning": "Plumbing & Sanitation",
  "Plumbing, Heating & Cooling": "Plumbing & Sanitation",
  Electrical: "Electrical Works",
  "Security Systems": "Electrical Works",
  Locksmith: "Electrical Works",
  "Electrical & Security": "Electrical Works",
  "Gardening & Landscaping": "Landscaping",
  "Tree Surgery": "Landscaping",
  Fencing: "Landscaping",
  "Driveways & Paving": "Landscaping",
  "Garden & Outdoor": "Landscaping",
  Extensions: "Residential Construction",
  "New Build": "Residential Construction",
  Conservatories: "Residential Construction",
  "Building & Extensions": "Residential Construction",
  Conversions: "Renovation & Remodeling",
  "Loft Conversion": "Renovation & Remodeling",
  "Restoration & Refurbishment": "Renovation & Remodeling",
  "Kitchen Fitting": "Interior Finishing",
  "Bathroom Fitting": "Interior Finishing",
  Tiling: "Interior Finishing",
  "Carpets, Lino & Flooring": "Interior Finishing",
  "Kitchens & Bathrooms": "Interior Finishing",
  "Decorating & Flooring": "Painting & Finishing",
  Handyman: "Renovation & Remodeling",
  "Architectural Services": "Structural Engineering",
  "Groundwork & Foundations": "Structural Engineering",
  "Bricklaying & Repointing": "Structural Engineering",
};

const TITLE_HINTS: ReadonlyArray<readonly [RegExp, string]> = [
  [/roof|gutter|fascia|chimney|soffit/i, "Roofing & Waterproofing"],
  [/plumb|boiler|radiator|heating|gas work|air.?cond/i, "Plumbing & Sanitation"],
  [/electr|wiring|fusebox|socket|security system|locksmith/i, "Electrical Works"],
  [/paint|decorat|plaster|render/i, "Painting & Finishing"],
  [/kitchen|bathroom|tiling|flooring|interior|false ceiling/i, "Interior Finishing"],
  [/garden|landscape|fencing|driveway|paving|tree surg/i, "Landscaping"],
  [/extension|new build|conservator/i, "Residential Construction"],
  [/conversion|loft|refurb|renovat|handyman/i, "Renovation & Remodeling"],
];

/**
 * Resolve the best SERVICE_MCQ key for a listing.
 * Prefers clear title hints (e.g. title "Roofing" with wrong category "Interior Finishing").
 */
export function resolveMcqCategory(category: string, title?: string): string {
  const cat = (category ?? "").trim();
  const tit = (title ?? "").trim();

  // Title keywords win when they clearly indicate a trade (fixes mis-tagged listings)
  for (const [re, key] of TITLE_HINTS) {
    if (tit && re.test(tit)) return key;
  }

  if (cat && SERVICE_MCQ[cat]) return cat;

  if (cat && CATEGORY_ALIASES[cat]) return CATEGORY_ALIASES[cat];

  for (const [re, key] of TITLE_HINTS) {
    if (cat && re.test(cat)) return key;
  }

  const lower = cat.toLowerCase();
  if (lower) {
    for (const key of Object.keys(SERVICE_MCQ)) {
      if (
        key.toLowerCase() === lower ||
        key.toLowerCase().includes(lower) ||
        lower.includes(key.toLowerCase().split(" & ")[0]!.toLowerCase())
      ) {
        return key;
      }
    }
  }

  return cat;
}

/** Best default TRADE_NAMES-style label for the contact trade picker */
export function guessContactTrade(category: string, title?: string): string {
  const hay = `${title ?? ""} ${category ?? ""}`.trim();
  const lower = hay.toLowerCase();

  if (/roof|gutter|fascia|chimney|soffit/.test(lower)) return "Roofing";
  if (/plumb|boiler|radiator|heating/.test(lower)) return "Plumbing";
  if (/electr|wiring|fusebox|socket/.test(lower)) return "Electrical";
  if (/paint|decorat/.test(lower)) return "Painting & Decorating";
  if (/kitchen/.test(lower)) return "Kitchen Fitting";
  if (/bathroom/.test(lower)) return "Bathroom Fitting";
  if (/garden|landscape/.test(lower)) return "Gardening & Landscaping";
  if (/fencing/.test(lower)) return "Fencing";
  if (/driveway|paving/.test(lower)) return "Driveways & Paving";
  if (/extension/.test(lower)) return "Extensions";
  if (/loft/.test(lower)) return "Loft Conversion";
  if (/handyman/.test(lower)) return "Handyman";
  if (/carpentr|joinery/.test(lower)) return "Carpentry & Joinery";

  if (catIsTradeName(category)) return category.trim();
  if (catIsTradeName(title)) return (title ?? "").trim();

  return category.trim() || title?.trim() || "";
}

function catIsTradeName(value?: string) {
  if (!value?.trim()) return false;
  return value.trim() in CATEGORY_ALIASES || value.trim() in SERVICE_MCQ;
}

export function getQuestionsForCategory(
  category: string,
  title?: string
): MCQQuestion[] {
  const key = resolveMcqCategory(category, title);
  return SERVICE_MCQ[key] ?? DEFAULT_QUESTIONS;
}
