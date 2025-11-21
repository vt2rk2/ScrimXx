// frontend/src/data/tournaments.ts
import type { Rank } from "../user";

export type TournamentAccess = "ANY" | "RANKED_ONLY";

export type Tournament = {
  id: string;
  title: string;
  game: string;
  prize: number;
  date: string;
  allowAll: boolean;           // true = كل الرتب تدخل
  minRank?: Rank;              // أقل Rank مسموح
  imageUrl: string;
};

export const tournaments: Tournament[] = [
  {
    id: "cod-gc-only",
    title: "بطولة GRAND CHAMPION",
    game: "MW3 RANKED",
    prize: 32500,
    date: "30 NOV",
    allowAll: false,
    minRank: "GRAND_CHAMPION",
    imageUrl: "/images/games/cod-gc.png",
  },
  {
    id: "cod-crimson-plus",
    title: "بطولة Crimson+",
    game: "MW3 RANKED",
    prize: 10000,
    date: "23 NOV",
    allowAll: false,
    minRank: "CRIMSON",
    imageUrl: "/images/games/cod-crimson.png",
  },
  {
    id: "open-cup",
    title: "بطولة مفتوحة للجميع",
    game: "WARZONE",
    prize: 4500,
    date: "22 NOV",
    allowAll: true, // أي Rank يدخل
    imageUrl: "/images/games/open-cup.png",
  },
];
