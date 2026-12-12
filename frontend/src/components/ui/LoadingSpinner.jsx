import React from "react";
import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ label = "Loading data...", compact = false }) {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-2 text-sm text-slate-600">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className="pc-card flex flex-col items-center justify-center py-12 px-4 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-blue-600 mb-3" />
      <p className="text-sm font-medium text-slate-700">{label}</p>
    </div>
  );
}