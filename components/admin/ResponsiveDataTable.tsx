"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Search, Info } from "lucide-react";

interface Column {
  header: string;
  accessor: string;
  render?: (row: any) => React.ReactNode;
}

interface ResponsiveDataTableProps {
  columns: Column[];
  data: any[];
  isDarkMode?: boolean;
  searchPlaceholder?: string;
  searchKey?: string;
}

export default function ResponsiveDataTable({
  columns,
  data,
  isDarkMode = true,
  searchPlaceholder = "Rechercher...",
  searchKey,
}: ResponsiveDataTableProps) {
  const [search, setSearch] = useState("");
  const [expandedRows, setExpandedRows] = useState<Record<number, boolean>>({});

  const toggleRow = (idx: number) => {
    setExpandedRows((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  // Filtrage si searchKey est spécifié
  const filteredData = data.filter((row) => {
    if (!search.trim() || !searchKey) return true;
    const value = row[searchKey];
    if (typeof value === "string") {
      return value.toLowerCase().includes(search.toLowerCase());
    }
    return false;
  });

  const borderClass = isDarkMode ? "border-white/10" : "border-slate-200";
  const bgClass = isDarkMode ? "bg-black/30" : "bg-slate-50/50";
  const hoverClass = isDarkMode ? "hover:bg-white/5" : "hover:bg-slate-50";

  return (
    <div className="space-y-4 w-full">
      {/* Barre de recherche */}
      {searchKey && (
        <div className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border ${borderClass} ${isDarkMode ? "bg-black/20" : "bg-white"}`}>
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent border-none text-xs outline-none placeholder:text-slate-500"
          />
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────────
         VUE TABLEAU DESKTOP (visible md / >= 768px)
         ───────────────────────────────────────────────────────────────── */}
      <div className={`hidden md:block w-full overflow-x-auto rounded-2xl border ${borderClass} ${bgClass}`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={`border-b ${borderClass} ${isDarkMode ? "bg-white/5" : "bg-slate-100"}`}>
              {columns.map((col, idx) => (
                <th key={idx} className="px-4 py-3.5 text-xs font-black uppercase tracking-wider text-slate-400">
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-xs text-slate-500 font-mono">
                  Aucun élément enregistré.
                </td>
              </tr>
            ) : (
              filteredData.map((row, rowIdx) => (
                <tr key={rowIdx} className={`border-b ${borderClass} last:border-0 ${hoverClass} transition-colors`}>
                  {columns.map((col, colIdx) => (
                    <td key={colIdx} className="px-4 py-3.5 text-xs font-medium truncate max-w-[200px]">
                      {col.render ? col.render(row) : row[col.accessor] ?? "-"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ─────────────────────────────────────────────────────────────────
         VUE CARTES ACCORDÉON MOBILE (visible < md / < 768px)
         ───────────────────────────────────────────────────────────────── */}
      <div className="md:hidden space-y-3">
        {filteredData.length === 0 ? (
          <div className={`p-6 text-center text-xs text-slate-500 font-mono rounded-xl border ${borderClass} ${bgClass}`}>
            Aucun élément enregistré.
          </div>
        ) : (
          filteredData.map((row, rowIdx) => {
            const isExpanded = !!expandedRows[rowIdx];
            // La première colonne sert de titre principal sur la carte mobile
            const titleCol = columns[0];
            const detailCols = columns.slice(1);

            return (
              <div
                key={rowIdx}
                className={`rounded-2xl border ${borderClass} ${bgClass} overflow-hidden transition-all`}
              >
                {/* Header de la carte cliquable */}
                <div
                  onClick={() => toggleRow(rowIdx)}
                  className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 active:bg-white/10"
                >
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
                      {titleCol.header}
                    </p>
                    <div className="text-xs font-black truncate text-white mt-0.5">
                      {titleCol.render ? titleCol.render(row) : row[titleCol.accessor] ?? "-"}
                    </div>
                  </div>

                  <button className="p-1 rounded-lg text-slate-400 hover:text-white">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
                </div>

                {/* Détails en accordéon */}
                {isExpanded && (
                  <div className={`px-4 pb-4 pt-2 border-t ${borderClass} bg-black/25 space-y-3 animate-fadeIn`}>
                    {detailCols.map((col, colIdx) => (
                      <div key={colIdx} className="grid grid-cols-3 gap-2 items-start py-1">
                        <span className="text-[10px] uppercase font-bold text-slate-500 pt-0.5">
                          {col.header}
                        </span>
                        <span className="col-span-2 text-xs font-semibold text-slate-300 break-words">
                          {col.render ? col.render(row) : row[col.accessor] ?? "-"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
