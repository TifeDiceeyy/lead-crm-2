import { StudentStatus } from "@/types";

const ALL = "All";
type FilterValue = StudentStatus | typeof ALL;

const tabs: FilterValue[] = [
  ALL,
  "Account Creation",
  "1st FU Sent",
  "Account Created",
  "Human Notified",
];

interface Props {
  active: FilterValue;
  onChange: (value: FilterValue) => void;
  counts: Record<FilterValue, number>;
}

export default function StatusFilter({ active, onChange, counts }: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
            active === tab
              ? "bg-indigo-600 text-white"
              : "bg-slate-800 text-slate-300 hover:bg-slate-700"
          }`}
        >
          {tab}
          <span className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
            active === tab ? "bg-indigo-500 text-white" : "bg-slate-700 text-slate-400"
          }`}>
            {counts[tab] ?? 0}
          </span>
        </button>
      ))}
    </div>
  );
}

export type { FilterValue };
