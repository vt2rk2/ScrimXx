import type { Rank } from "@/user";

export type Tournament = {
  id: string;
  title: string;
  game: string;
  prize: number;
  date: string;
  allowAll: boolean;
  minRank?: Rank;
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
    imageUrl: "",
  },
  {
    id: "cod-crimson-plus",
    title: "بطولة Crimson+",
    game: "MW3 RANKED",
    prize: 10000,
    date: "23 NOV",
    allowAll: false,
    minRank: "CRIMSON",
    imageUrl: "",
  },
  {
    id: "open-cup",
    title: "بطولة مفتوحة للجميع",
    game: "WARZONE",
    prize: 4500,
    date: "22 NOV",
    allowAll: true,
    imageUrl: "",
  },
];
