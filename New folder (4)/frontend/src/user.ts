// frontend/src/user.ts

export type Rank =
  | "BRONZE"
  | "SILVER"
  | "GOLD"
  | "PLATINUM"
  | "DIAMOND"
  | "CRIMSON"
  | "IRIDESCENT"
  | "GRAND_CHAMPION";

export type User = {
  id: string;
  name: string;
  rank: Rank;
};

export const currentUser: User = {
  id: "1",
  name: "Turki",
  // غيّرها للي تبيه مؤقتاً
  rank: "CRIMSON",
};
