import React, { useState } from "react";
import { CohortRow } from "../types";
import { Users, Calendar, Percent, Hash } from "lucide-react";

interface CohortHeatmapProps {
  data: CohortRow[];
  onExplainClick: () => void;
}

export default function CohortHeatmap({ data, onExplainClick }: CohortHeatmapProps) {
  const [viewMode, setViewMode] = useState<"percentage" | "count">("percentage");

  const formatMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", { year: "numeric", month: "short", timeZone: "UTC" });
    } catch {
      return dateStr;
    }
  };

  const getHeatmapColor = (percentage: number) => {
    if (percentage === 100) return "bg-slate-100 text-slate-800 font-medium";
    if (percentage > 5.5) return "bg-indigo-600 text-white font-medium";
    if (percentage > 5.0) return "bg-indigo-500 text-white font-medium";
    if (percentage > 2.3) return "bg-indigo-400 text-white";
    if (percentage > 1.8) return "bg-indigo-300 text-indigo-950";
    if (percentage > 1.0) return "bg-indigo-200 text-indigo-900";
    if (percentage > 0.0) return "bg-indigo-100/70 text-indigo-850";
    return "bg-slate-50 text-slate-400";
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="cohort-heatmap-panel">
      {/* Panel Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            Cohort Retention Shading Matrix
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Tracking return rates of visitor cohorts over subsequent 30 and 60-day survival windows.
          </p>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
            <button
              onClick={() => setViewMode("percentage")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                viewMode === "percentage"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="view-percentage-btn"
            >
              <Percent className="w-3.5 h-3.5" />
              Percentage
            </button>
            <button
              onClick={() => setViewMode("count")}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${
                viewMode === "count"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              id="view-count-btn"
            >
              <Hash className="w-3.5 h-3.5" />
              Count
            </button>
          </div>

          <button
            onClick={onExplainClick}
            className="px-3.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg transition-colors"
            id="heatmap-ai-explain-btn"
          >
            Explain Query
          </button>
        </div>
      </div>

      {/* Grid Heatmap Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 border-b border-slate-100">
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-36">
                Cohort Month
              </th>
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider w-32">
                Cohort Size
              </th>
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center w-28 bg-slate-100/50">
                Month 0
              </th>
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center w-36">
                Day 1 - 30 (Month 1)
              </th>
              <th className="py-3 px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center w-36">
                Day 31 - 60 (Month 2)
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {data.map((row) => {
              const p30 = row.cohort_size > 0 ? (row.retained_30_days * 100) / row.cohort_size : 0;
              const p60 = row.cohort_size > 0 ? (row.retained_60_days * 100) / row.cohort_size : 0;

              return (
                <tr key={row.cohort_month} className="hover:bg-slate-50/50 transition-colors">
                  {/* Cohort Month */}
                  <td className="py-3 px-4 font-medium text-slate-900 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                    {formatMonth(row.cohort_month)}
                  </td>

                  {/* Size */}
                  <td className="py-3 px-4 text-slate-600 font-mono">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {row.cohort_size.toLocaleString()}
                    </div>
                  </td>

                  {/* Month 0 (Base 100%) */}
                  <td className="py-3.5 px-2 text-center bg-indigo-50 border-x border-white text-indigo-900 font-semibold">
                    {viewMode === "percentage" ? "100.0%" : row.cohort_size.toLocaleString()}
                  </td>

                  {/* Day 1-30 */}
                  <td className={`py-3.5 px-2 text-center border-x border-white transition-all ${getHeatmapColor(p30)}`}>
                    <div className="font-mono text-xs">
                      {viewMode === "percentage" ? `${p30.toFixed(2)}%` : row.retained_30_days.toLocaleString()}
                    </div>
                  </td>

                  {/* Day 31-60 */}
                  <td className={`py-3.5 px-2 text-center border-x border-white transition-all ${getHeatmapColor(p60)}`}>
                    <div className="font-mono text-xs">
                      {viewMode === "percentage" ? `${p60.toFixed(2)}%` : row.retained_60_days.toLocaleString()}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Legend & Key Insights */}
      <div className="p-4 bg-slate-50/50 border-t border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        {/* Shading Legend */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 font-medium">Retention Level:</span>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-indigo-100/70 border border-indigo-200"></div>
            <span className="text-[10px] text-slate-600">&lt; 2%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-indigo-300"></div>
            <span className="text-[10px] text-slate-600">2% - 5%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-indigo-500"></div>
            <span className="text-[10px] text-slate-600">5% - 5.5%</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded bg-indigo-600"></div>
            <span className="text-[10px] text-slate-600">&gt; 5.5%</span>
          </div>
        </div>

        {/* Micro-insights */}
        <div className="text-xs text-slate-500 italic flex items-center gap-1">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-amber-500 mr-1 animate-pulse"></span>
          August 2017 cohort is truncated due to GA sample dataset date limitations.
        </div>
      </div>
    </div>
  );
}
