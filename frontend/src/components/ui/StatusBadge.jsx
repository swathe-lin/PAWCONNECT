import React from "react";

const STATUS_STYLES = {
  AVAILABLE: "bg-emerald-50 text-emerald-700 border-emerald-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  VERIFIED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  ADOPTED: "bg-blue-50 text-blue-700 border-blue-200",
  CONFIRMED: "bg-blue-50 text-blue-700 border-blue-200",
  ASSIGNMENT_ACCEPTED: "bg-blue-50 text-blue-700 border-blue-200",
  ON_THE_WAY: "bg-sky-50 text-sky-700 border-sky-200",
  ANIMAL_LOCATED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  TRANSFERRED_TO_SHELTER: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PENDING: "bg-amber-50 text-amber-700 border-amber-200",
  IN_REVIEW: "bg-amber-50 text-amber-700 border-amber-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  CANCELLED: "bg-slate-100 text-slate-600 border-slate-200",
};

export default function StatusBadge({ status }) {
  const normalized = String(status || "PENDING")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "_");

  const styleClass =
    STATUS_STYLES[normalized] || "bg-slate-100 text-slate-700 border-slate-200";

  const label = normalized.replace(/_/g, " ");

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide ${styleClass}`}
    >
      {label}
    </span>
  );
}