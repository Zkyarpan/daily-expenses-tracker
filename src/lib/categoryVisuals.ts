/**
 * src/lib/categoryVisuals.ts
 *
 * The expressive side of a category: a Phosphor icon and a hue, used by
 * <CategoryIcon> (dimensional tiles), charts and budget cards. Colours for the
 * stored categories come from CATEGORY_COLORS_BY_NAME in config.ts so charts
 * and icons always agree; the extra names cover concepts the UI shows that are
 * not expense categories (salary, savings, bills…).
 */

import {
  Airplane,
  Bank,
  Barbell,
  Car,
  Coins,
  DotsThreeCircle,
  FilmSlate,
  FirstAidKit,
  ForkKnife,
  GasPump,
  Gift,
  GraduationCap,
  House,
  type Icon,
  Lightning,
  PiggyBank,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Target,
  Television,
  Train,
  Wallet,
  Warning,
} from "@phosphor-icons/react";

import { CATEGORY_COLORS_BY_NAME } from "@/lib/config";

export interface CategoryVisual {
  /** CSS colour (oklch) used for the tile tint, chart series and meters. */
  color: string;
  icon: Icon;
}

const FALLBACK: CategoryVisual = { color: "oklch(0.6 0.04 250)", icon: DotsThreeCircle };

const VISUALS: Record<string, CategoryVisual> = {
  // Stored expense categories (DEFAULT_CATEGORIES).
  Car: { color: CATEGORY_COLORS_BY_NAME.Car, icon: Car },
  Gifts: { color: CATEGORY_COLORS_BY_NAME.Gifts, icon: Gift },
  Grocery: { color: CATEGORY_COLORS_BY_NAME.Grocery, icon: ShoppingCart },
  Misc: { color: CATEGORY_COLORS_BY_NAME.Misc, icon: DotsThreeCircle },
  Petrol: { color: CATEGORY_COLORS_BY_NAME.Petrol, icon: GasPump },
  Shopping: { color: CATEGORY_COLORS_BY_NAME.Shopping, icon: ShoppingBag },
  Takeout: { color: CATEGORY_COLORS_BY_NAME.Takeout, icon: ForkKnife },
  Travel: { color: CATEGORY_COLORS_BY_NAME.Travel, icon: Airplane },
  Utilities: { color: CATEGORY_COLORS_BY_NAME.Utilities, icon: Lightning },

  // Concepts shown around the app.
  Bills: { color: "oklch(0.7 0.14 75)", icon: Receipt },
  Education: { color: "oklch(0.58 0.14 255)", icon: GraduationCap },
  Entertainment: { color: "oklch(0.6 0.17 330)", icon: FilmSlate },
  Expenses: { color: "oklch(0.4 0.03 165)", icon: Receipt },
  Fitness: { color: "oklch(0.62 0.15 30)", icon: Barbell },
  Goal: { color: "oklch(0.6 0.15 25)", icon: Target },
  Healthcare: { color: "oklch(0.62 0.18 18)", icon: FirstAidKit },
  Income: { color: "oklch(0.55 0.13 155)", icon: Coins },
  Rent: { color: "oklch(0.55 0.08 60)", icon: House },
  Salary: { color: "oklch(0.55 0.13 155)", icon: Bank },
  Savings: { color: "oklch(0.72 0.17 128)", icon: PiggyBank },
  Subscriptions: { color: "oklch(0.56 0.16 295)", icon: Television },
  Transport: { color: "oklch(0.56 0.15 275)", icon: Train },
  Uncategorized: FALLBACK,
  Wallet: { color: "oklch(0.52 0.115 160)", icon: Wallet },
  Warning: { color: "oklch(0.68 0.16 60)", icon: Warning },
};

/** Icon + colour for a category (or concept) name; unknown names get a neutral "other". */
export const categoryVisual = (name: string | null | undefined): CategoryVisual =>
  (name && VISUALS[name]) || FALLBACK;
