/**
 * Canonical HomeCreww trade / category list (UK marketplace).
 * Used by registration, services, job posting, and landing search.
 */
export const TRADES = [
  "Handyman",
  "Electrical",
  "Plumbing",
  "Carpentry and joinery",
  "Painting and decorating",
  "Gas works",
  "Carpets, lino and flooring",
  "Plastering and rendering",
  "Roofing",
  "Gardening & landscaping",
  "Central heating",
  "Conversions",
  "Loft conversion",
] as const;

export type TradeName = (typeof TRADES)[number];

export const TRADE_NAMES: string[] = [...TRADES];

/** Optional emoji for multi-select UIs */
export const TRADE_EMOJI: Record<string, string> = {
  Handyman: "🔧",
  Electrical: "⚡",
  Plumbing: "🚿",
  "Carpentry and joinery": "🪚",
  "Painting and decorating": "🎨",
  "Gas works": "🔥",
  "Carpets, lino and flooring": "🧩",
  "Plastering and rendering": "🧱",
  Roofing: "🏠",
  "Gardening & landscaping": "🌿",
  "Central heating": "🌡️",
  Conversions: "🏗️",
  "Loft conversion": "🪟",
};

export function tradeSpecializations() {
  return TRADE_NAMES.map((label) => ({
    label,
    emoji: TRADE_EMOJI[label] ?? "🔧",
  }));
}
