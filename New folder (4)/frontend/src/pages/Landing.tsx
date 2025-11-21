import React from "react";
import TournamentCard from "../components/TournamentCard";

const tournaments = [
  {
    id: 1,
    title: "بطولة WARZONE",
    season: "S6",
    gameName: "Call of Duty: Warzone",
    gameCode: "COD",
    prize: "4,500﷼",
    endDay: "23",
    endMonth: "NOV",
    players: 19,
    imageUrl:
      "https://images.pexels.com/photos/9072300/pexels-photo-9072300.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: 2,
    title: "بطولة PUBG MOBILE",
    season: "S4",
    gameName: "PUBG Mobile",
    gameCode: "PUBGM",
    prize: "10,000﷼",
    endDay: "22",
    endMonth: "NOV",
    players: 101,
    imageUrl:
      "https://images.pexels.com/photos/4520797/pexels-photo-4520797.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: 3,
    title: "BLACK OPS 7 بطولة",
    season: "S4",
    gameName: "Call of Duty: Black Ops 7",
    gameCode: "COD",
    prize: "32,500﷼",
    endDay: "30",
    endMonth: "NOV",
    players: 77,
    imageUrl:
      "https://images.pexels.com/photos/9071730/pexels-photo-9071730.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: 4,
    title: "ROCKET LEAGUE",
    season: "S4",
    gameName: "Rocket League",
    gameCode: "RL",
    prize: "28,000﷼",
    endDay: "30",
    endMonth: "NOV",
    players: 946,
    imageUrl:
      "https://images.pexels.com/photos/4523005/pexels-photo-4523005.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: 5,
    title: "البطولة الكبرى ROCKET LEAGUE",
    season: "S3",
    gameName: "Rocket League",
    gameCode: "RL",
    prize: "13,500﷼",
    endDay: "21",
    endMonth: "NOV",
    players: 4,
    imageUrl:
      "https://images.pexels.com/photos/4523000/pexels-photo-4523000.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    id: 6,
    title: "BLACK OPS 7 SCRIMS",
    season: "SX",
    gameName: "Black Ops 7",
    gameCode: "BO7",
    prize: "Custom Lobby",
    endDay: "LIVE",
    endMonth: "",
    players: 250,
    imageUrl:
      "https://images.pexels.com/photos/9071738/pexels-photo-9071738.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
];

const Landing: React.FC = () => {
  return (
    <main className="min-h-screen bg-gradient-to-b from-[#020617] via-[#020617] to-[#020617]">
      <div className="mx-auto max-w-6xl px-4 py-8" dir="rtl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
              بطولات ScrimX
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              اختر البطولة، وبعدها بنخلي لها صفحة Leaderboard داخل التطبيق 🔥
            </p>
          </div>
          <span className="hidden md:inline-flex px-3 py-1 rounded-full text-[11px] border border-slate-700 text-slate-300 tracking-[0.25em] uppercase">
            PRIME STYLE
          </span>
        </div>

        <div className="grid gap-5 md:gap-6 md:grid-cols-2">
          {tournaments.map((t) => (
            <TournamentCard key={t.id} {...t} />
          ))}
        </div>
      </div>
    </main>
  );
};

export default Landing;
