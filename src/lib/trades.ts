/**
 * Canonical HomeCreww trade taxonomy (UK marketplace).
 * Selectable values are subcategories; main categories are grouping labels.
 * "Other" is always last.
 */

export type TradeGroup = {
  main: string;
  subs: readonly string[];
};

export const TRADE_GROUPS: readonly TradeGroup[] = [
  {
    main: "Building & Extensions",
    subs: [
      "Extensions",
      "Conversions",
      "Loft Conversion",
      "New Build",
      "Conservatories",
    ],
  },
  {
    main: "Brickwork, Stone & Groundwork",
    subs: [
      "Bricklaying & Repointing",
      "Stonemasonry",
      "Groundwork & Foundations",
      "Demolition & Clearance",
    ],
  },
  {
    main: "Roofing & Chimneys",
    subs: ["Roofing", "Fascias, Soffits & Guttering", "Chimney & Fireplace"],
  },
  {
    main: "Kitchens & Bathrooms",
    subs: ["Kitchen Fitting", "Bathroom Fitting"],
  },
  {
    main: "Plumbing, Heating & Cooling",
    subs: ["Plumbing", "Central Heating", "Gas Works", "Air conditioning"],
  },
  {
    main: "Electrical & Security",
    subs: ["Electrical", "Security Systems", "Locksmith"],
  },
  {
    main: "Carpentry, Windows & Doors",
    subs: ["Carpentry & Joinery", "Windows & Door Fitting"],
  },
  {
    main: "Decorating & Flooring",
    subs: [
      "Painting & Decorating",
      "Plastering & Rendering",
      "Tiling",
      "Carpets, Lino & Flooring",
    ],
  },
  {
    main: "Insulation & Damp",
    subs: ["Insulation", "Damp Proofing"],
  },
  {
    main: "Garden & Outdoor",
    subs: [
      "Gardening & Landscaping",
      "Tree Surgery",
      "Fencing",
      "Driveways & Paving",
    ],
  },
  {
    main: "Design, Restoration & Handyman",
    subs: [
      "Architectural Services",
      "Restoration & Refurbishment",
      "Handyman",
    ],
  },
] as const;

export const OTHER_TRADE = "Other";

/** Flat list of selectable trades (subcategories) + Other last */
export const TRADE_NAMES: string[] = [
  ...TRADE_GROUPS.flatMap((g) => [...g.subs]),
  OTHER_TRADE,
];

export const MAIN_CATEGORIES: string[] = TRADE_GROUPS.map((g) => g.main);

export function findMainCategory(sub: string): string | null {
  if (sub === OTHER_TRADE) return OTHER_TRADE;
  const group = TRADE_GROUPS.find((g) =>
    g.subs.some((s) => s.toLowerCase() === sub.toLowerCase())
  );
  return group?.main ?? null;
}

const EMOJI_BY_MAIN: Record<string, string> = {
  "Building & Extensions": "🏗️",
  "Brickwork, Stone & Groundwork": "🧱",
  "Roofing & Chimneys": "🏠",
  "Kitchens & Bathrooms": "🛁",
  "Plumbing, Heating & Cooling": "🚿",
  "Electrical & Security": "⚡",
  "Carpentry, Windows & Doors": "🪚",
  "Decorating & Flooring": "🎨",
  "Insulation & Damp": "🧊",
  "Garden & Outdoor": "🌿",
  "Design, Restoration & Handyman": "🔧",
  Other: "➕",
};

export function tradeEmoji(label: string): string {
  const main = findMainCategory(label);
  if (main && EMOJI_BY_MAIN[main]) return EMOJI_BY_MAIN[main];
  return "🔧";
}

/** Contractor registration specialisations (subs + Other), grouped for UI */
export function tradeSpecializations() {
  return [
    ...TRADE_GROUPS.flatMap((g) =>
      g.subs.map((label) => ({
        label,
        emoji: tradeEmoji(label),
        main: g.main,
      }))
    ),
    { label: OTHER_TRADE, emoji: "➕", main: OTHER_TRADE },
  ];
}

/** Defaults for job category dropdowns (canonical order, Other last) */
export function defaultTradeCategories(): string[] {
  return [...TRADE_NAMES];
}
