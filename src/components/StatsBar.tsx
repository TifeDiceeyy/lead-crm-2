import { StatsData } from "@/types";

interface Props {
  stats: StatsData;
}

const cards = [
  { key: "total" as const, label: "Total Students", color: "bg-slate-800 border-slate-700", valueColor: "text-white" },
  { key: "accountCreated" as const, label: "Account Created", color: "bg-green-950 border-green-800", valueColor: "text-green-400" },
  { key: "needsFollowUp" as const, label: "Needs Follow-up", color: "bg-amber-950 border-amber-800", valueColor: "text-amber-400" },
  { key: "escalated" as const, label: "Escalated", color: "bg-red-950 border-red-800", valueColor: "text-red-400" },
];

export default function StatsBar({ stats }: Props) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {cards.map((card) => (
        <div key={card.key} className={`rounded-xl border px-5 py-4 ${card.color}`}>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{card.label}</p>
          <p className={`mt-1 text-3xl font-bold ${card.valueColor}`}>{stats[card.key]}</p>
        </div>
      ))}
    </div>
  );
}
