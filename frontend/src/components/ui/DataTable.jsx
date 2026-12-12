import React, { useMemo, useState, useEffect } from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import EmptyState from "./EmptyState";

export default function DataTable({
  columns = [],
  data = [],
  searchPlaceholder = "Search records...",
  searchKeys = [],
  filterConfig = null, // { label: "Status", options: ["ALL", "PENDING", ...], getValue: (row) => row.status }
  pageSize = 8,
  emptyTitle = "No matching records",
  emptyDescription = "Try clearing your search or changing the active filter.",
  onRowClick,
}) {
  const [query, setQuery] = useState("");
  const [filterValue, setFilterValue] = useState("ALL");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [query, filterValue, data.length]);

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.filter((row) => {
      if (filterConfig && filterValue !== "ALL") {
        const val = String(filterConfig.getValue(row) || "").toUpperCase();
        if (val !== filterValue.toUpperCase()) return false;
      }
      if (!q) return true;
      const keys =
        searchKeys.length > 0
          ? searchKeys
          : columns.map((c) => c.key).filter(Boolean);
      return keys.some((key) => {
        const fieldVal = row[key];
        return fieldVal && String(fieldVal).toLowerCase().includes(q);
      });
    });
  }, [data, query, filterValue, filterConfig, searchKeys, columns]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = filteredData.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="pc-input pl-9"
          />
        </div>

        {filterConfig && Array.isArray(filterConfig.options) && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {filterConfig.label}:
            </span>
            <select
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              className="pc-input w-auto py-1.5 pr-8 text-xs font-medium"
            >
              {filterConfig.options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === "ALL" ? "All" : opt.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {filteredData.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="pc-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  {columns.map((col) => (
                    <th key={col.key || col.header} className="px-4 py-3">
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {paginatedRows.map((row, idx) => (
                  <tr
                    key={row.id ?? idx}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={
                      onRowClick
                        ? "cursor-pointer hover:bg-blue-50/40 transition-colors"
                        : "hover:bg-slate-50/60"
                    }
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key || col.header}
                        className="px-4 py-3.5 text-slate-700 align-middle"
                      >
                        {col.render ? col.render(row) : row[col.key] ?? "—"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-2 border-t border-slate-200 bg-slate-50/50 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>
              Showing{" "}
              <strong className="text-slate-700">
                {(safePage - 1) * pageSize + 1}
              </strong>{" "}
              to{" "}
              <strong className="text-slate-700">
                {Math.min(safePage * pageSize, filteredData.length)}
              </strong>{" "}
              of <strong className="text-slate-700">{filteredData.length}</strong>{" "}
              records
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <span className="font-medium text-slate-700">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}