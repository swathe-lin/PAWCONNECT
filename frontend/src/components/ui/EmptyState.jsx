import React from "react";
import { FolderOpen } from "lucide-react";

export default function EmptyState({
  icon: Icon = FolderOpen,
  title = "No records found",
  description = "There are no items matching your current view or filters.",
  actionLabel,
  onAction,
}) {
  return (
    <div className="pc-card flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="pc-btn-primary mt-4 px-4 py-2 text-sm"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}