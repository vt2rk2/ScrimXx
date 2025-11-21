import { tournaments } from "../data/tournaments";
import TournamentCard from "../components/TournamentCard";

export default function Dashboard() {
  return (
    <div
      style={{
        padding: "30px",
        display: "flex",
        gap: "20px",
        flexWrap: "wrap",
      }}
    >
      {tournaments.map((t) => (
        <TournamentCard key={t.id} tournament={t} />
      ))}
    </div>
  );
}
