"use client";

import { useEffect, useState, useCallback } from "react";
import { Student, StatsData, StudentStatus } from "@/types";
import StatsBar from "@/components/StatsBar";
import StatusFilter, { FilterValue } from "@/components/StatusFilter";
import StudentTable from "@/components/StudentTable";
import AddStudentModal from "@/components/AddStudentModal";

function computeStats(students: Student[]): StatsData {
  return {
    total: students.length,
    accountCreated: students.filter((s) => s.status === "Account Created").length,
    needsFollowUp: students.filter((s) => s.status === "Account Creation" || s.status === "1st FU Sent").length,
    escalated: students.filter((s) => s.status === "Human Notified").length,
  };
}

function computeCounts(students: Student[]): Record<FilterValue, number> {
  const counts: Record<FilterValue, number> = {
    All: students.length,
    "Account Creation": 0,
    "1st FU Sent": 0,
    "Account Created": 0,
    "Human Notified": 0,
  };
  for (const s of students) {
    const key = s.status as StudentStatus;
    if (key in counts) counts[key]++;
  }
  return counts;
}

export default function DashboardPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterValue>("All");
  const [showModal, setShowModal] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/students");
      if (!res.ok) throw new Error(`Failed to load students (${res.status})`);
      const data = await res.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const filtered = filter === "All" ? students : students.filter((s) => s.status === filter);
  const stats = computeStats(students);
  const counts = computeCounts(students);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">MBA Academy</h1>
          <p className="mt-1 text-sm text-slate-400">Student Onboarding Dashboard</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchStudents}
            disabled={loading}
            className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 transition-colors"
          >
            + Add Student
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6">
        <StatsBar stats={stats} />
      </div>

      {/* Filter */}
      <div className="mb-4">
        <StatusFilter active={filter} onChange={setFilter} counts={counts} />
      </div>

      {/* Table */}
      {loading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 px-8 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-indigo-500" />
          <p className="mt-3 text-slate-400">Loading students...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-red-800 bg-red-950 px-6 py-8 text-center">
          <p className="font-medium text-red-400">Error loading students</p>
          <p className="mt-1 text-sm text-red-500">{error}</p>
          <button
            onClick={fetchStudents}
            className="mt-4 rounded-lg bg-red-800 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
          >
            Try again
          </button>
        </div>
      ) : (
        <StudentTable students={filtered} />
      )}

      {/* Modal */}
      {showModal && (
        <AddStudentModal
          onClose={() => setShowModal(false)}
          onSuccess={() => {
            setShowModal(false);
            fetchStudents();
          }}
        />
      )}
    </div>
  );
}
