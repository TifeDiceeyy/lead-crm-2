import { Student, StudentStatus } from "@/types";

const statusConfig: Record<StudentStatus, { label: string; className: string }> = {
  "Account Creation": { label: "Account Creation", className: "bg-amber-900/50 text-amber-300 ring-amber-700/50" },
  "1st FU Sent": { label: "1st FU Sent", className: "bg-blue-900/50 text-blue-300 ring-blue-700/50" },
  "Account Created": { label: "Account Created", className: "bg-green-900/50 text-green-300 ring-green-700/50" },
  "Human Notified": { label: "Human Notified", className: "bg-red-900/50 text-red-300 ring-red-700/50" },
};

interface Props {
  students: Student[];
}

function StatusBadge({ status }: { status: string }) {
  const cfg = statusConfig[status as StudentStatus] ?? {
    label: status,
    className: "bg-slate-700 text-slate-300 ring-slate-600",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${cfg.className}`}>
      {cfg.label}
    </span>
  );
}

function formatDate(dateStr: string) {
  if (!dateStr || dateStr === "N/A") return "—";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function StudentTable({ students }: Props) {
  if (students.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900 px-8 py-16 text-center">
        <p className="text-slate-400">No students found.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-800">
      <table className="min-w-full divide-y divide-slate-800">
        <thead className="bg-slate-900">
          <tr>
            {["Student", "Email", "Phone", "Business", "Team", "Status", "Paid", "Follow-up"].map((h) => (
              <th key={h} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800 bg-slate-950">
          {students.map((s, i) => (
            <tr key={i} className="hover:bg-slate-900/60 transition-colors">
              <td className="whitespace-nowrap px-4 py-3">
                <p className="font-medium text-white">{s.fullName || "—"}</p>
                {s.goal && <p className="mt-0.5 max-w-[180px] truncate text-xs text-slate-500">{s.goal}</p>}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-300">{s.email}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-400">{s.phone || "—"}</td>
              <td className="px-4 py-3 text-sm text-slate-300">
                <p className="max-w-[140px] truncate">{s.businessName || "—"}</p>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-400">{s.teamSize || "—"}</td>
              <td className="whitespace-nowrap px-4 py-3">
                <StatusBadge status={s.status} />
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-400">{formatDate(s.paymentDate)}</td>
              <td className="whitespace-nowrap px-4 py-3 text-sm text-slate-400">{formatDate(s.firstFollowUp)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
