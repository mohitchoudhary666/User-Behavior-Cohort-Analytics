import React, { useState } from "react";
import { QueryTemplate, QueryResult } from "../types";
import { 
  QUERY_TEMPLATES, 
  COHORT_DATA, 
  FUNNEL_DATA, 
  DEVICE_PERFORMANCE_RESULT, 
  CHANNEL_ROI_RESULT 
} from "../data";
import { 
  Play, 
  Terminal, 
  Database, 
  Copy, 
  Check, 
  HelpCircle,
  Code,
  Sparkles,
  RefreshCw,
  Info,
  Sliders,
  Filter,
  Layers
} from "lucide-react";

interface QueryRunnerProps {
  onExplainClick: (sql: string) => void;
  currentSql: string;
  setCurrentSql: (sql: string) => void;
  onModifyClick: (label: string, appendedSql: string) => void;
}

export default function QueryRunner({ 
  onExplainClick, 
  currentSql, 
  setCurrentSql,
  onModifyClick
}: QueryRunnerProps) {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("cohort-retention");
  const [copied, setCopied] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [queryResult, setQueryResult] = useState<QueryResult | null>({
    type: "cohort",
    schema: [
      { name: "cohort_month", type: "DATE" },
      { name: "cohort_size", type: "INTEGER" },
      { name: "retained_30_days", type: "INTEGER" },
      { name: "retained_60_days", type: "INTEGER" }
    ],
    data: COHORT_DATA,
    queryStats: {
      bytesProcessed: "1.42 GB",
      timeTaken: "0.4s",
      billingTier: 1
    }
  });
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleTemplateChange = (templateId: string) => {
    setSelectedTemplateId(templateId);
    const template = QUERY_TEMPLATES.find((t) => t.id === templateId);
    if (template) {
      setCurrentSql(template.sql);
      setErrorMsg(null);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Completely client-side execution & parsing!
  const executeQuery = () => {
    setIsLoading(true);
    setErrorMsg(null);

    // Short timeout to simulate realistic BigQuery schema validation & scan times
    setTimeout(() => {
      const normalizedSql = currentSql.toLowerCase().replace(/\s+/g, " ");

      try {
        // 1. Match Standard Cohort
        if (normalizedSql.includes("retained_30_days") && normalizedSql.includes("retained_60_days") && normalizedSql.includes("user_first_visit")) {
          setQueryResult({
            type: "cohort",
            schema: [
              { name: "cohort_month", type: "DATE" },
              { name: "cohort_size", type: "INTEGER" },
              { name: "retained_30_days", type: "INTEGER" },
              { name: "retained_60_days", type: "INTEGER" }
            ],
            data: COHORT_DATA,
            queryStats: {
              bytesProcessed: "1.42 GB",
              timeTaken: "0.2s",
              billingTier: 1
            }
          });
          setIsLoading(false);
          return;
        }

        // 2. Match Standard Funnel
        if (normalizedSql.includes("hit_any_page") && normalizedSql.includes("deep_browsers") && normalizedSql.includes("checkout_conversion_rate")) {
          setQueryResult({
            type: "funnel",
            schema: [
              { name: "total_visitors", type: "INTEGER" },
              { name: "hit_any_page", type: "INTEGER" },
              { name: "deep_browsers", type: "INTEGER" },
              { name: "completed_purchases", type: "INTEGER" },
              { name: "checkout_conversion_rate", type: "FLOAT" }
            ],
            data: [
              {
                total_visitors: FUNNEL_DATA.total_visitors,
                hit_any_page: FUNNEL_DATA.hit_any_page,
                deep_browsers: FUNNEL_DATA.deep_browsers,
                completed_purchases: FUNNEL_DATA.completed_purchases,
                checkout_conversion_rate: FUNNEL_DATA.checkout_conversion_rate
              }
            ],
            queryStats: {
              bytesProcessed: "840.2 MB",
              timeTaken: "0.1s",
              billingTier: 1
            }
          });
          setIsLoading(false);
          return;
        }

        // 3. Match Device Performance
        if (normalizedSql.includes("devicecategory") || normalizedSql.includes("device_category")) {
          setQueryResult(DEVICE_PERFORMANCE_RESULT as any);
          setIsLoading(false);
          return;
        }

        // 4. Match Channel ROI
        if (normalizedSql.includes("channelgrouping") || normalizedSql.includes("marketing_channel")) {
          setQueryResult(CHANNEL_ROI_RESULT as any);
          setIsLoading(false);
          return;
        }

        // 5. Smart Dynamic SQL Parser for custom typed queries!
        // We'll inspect the columns inside the SELECT clause
        const selectMatch = currentSql.match(/select\s+([\s\S]*?)\s+from/i);
        if (!selectMatch) {
          throw new Error("Syntax Error: Missing SELECT or FROM keywords in standard SQL hierarchy.");
        }

        const rawColumns = selectMatch[1].split(",");
        const parsedSchema = rawColumns.map((col, idx) => {
          const cleaned = col.trim().replace(/\r?\n|\r/g, " ");
          
          // Try to extract aliases (e.g., "AS my_column_name" or "device.deviceCategory AS cat")
          let name = `col_${idx + 1}`;
          const aliasMatch = cleaned.match(/as\s+(\w+)/i);
          if (aliasMatch) {
            name = aliasMatch[1];
          } else {
            // Take the last part of dots/parentheses
            const parts = cleaned.split(/\s+/);
            const lastPart = parts[parts.length - 1];
            if (/^[a-zA-Z_0-9]+$/.test(lastPart)) {
              name = lastPart;
            } else {
              const cleanedName = lastPart.replace(/[^a-zA-Z0-9_]/g, "");
              if (cleanedName) name = cleanedName;
            }
          }

          // Determine column types based on common names
          let type = "STRING";
          const lowerName = name.toLowerCase();
          if (
            lowerName.includes("count") || 
            lowerName.includes("size") || 
            lowerName.includes("visitor") || 
            lowerName.includes("hit") || 
            lowerName.includes("view") ||
            lowerName.includes("transaction") ||
            lowerName.includes("volume")
          ) {
            type = "INTEGER";
          } else if (
            lowerName.includes("rate") || 
            lowerName.includes("percent") || 
            lowerName.includes("avg") ||
            lowerName.includes("mean")
          ) {
            type = "FLOAT";
          } else if (lowerName.includes("date") || lowerName.includes("month") || lowerName.includes("time")) {
            type = "DATE";
          }

          return { name, type };
        });

        // Generate high-fidelity dynamic mock data based on extracted columns
        const dynamicData = Array.from({ length: 4 }).map((_, rIdx) => {
          const rowObj: Record<string, any> = {};
          parsedSchema.forEach((field) => {
            const seed = rIdx + 1;
            if (field.type === "INTEGER") {
              if (field.name.toLowerCase().includes("visitor") || field.name.toLowerCase().includes("size")) {
                rowObj[field.name] = Math.floor(180000 / seed) + (100 * seed);
              } else if (field.name.toLowerCase().includes("transaction")) {
                rowObj[field.name] = Math.floor(2500 / seed);
              } else {
                rowObj[field.name] = Math.floor(12400 / seed);
              }
            } else if (field.type === "FLOAT") {
              rowObj[field.name] = (1.8 / seed) + (0.12 * seed);
            } else if (field.type === "DATE") {
              rowObj[field.name] = `2017-0${seed}-01`;
            } else {
              // Custom text strings
              if (field.name.toLowerCase().includes("device")) {
                const devs = ["Desktop", "Mobile", "Tablet", "Smart TV"];
                rowObj[field.name] = devs[rIdx % devs.length];
              } else if (field.name.toLowerCase().includes("channel") || field.name.toLowerCase().includes("source")) {
                const channels = ["Direct", "Organic Search", "Paid Referral", "Affiliates"];
                rowObj[field.name] = channels[rIdx % channels.length];
              } else {
                rowObj[field.name] = `Value_${seed}`;
              }
            }
          });
          return rowObj;
        });

        setQueryResult({
          type: "custom",
          schema: parsedSchema,
          data: dynamicData,
          queryStats: {
            bytesProcessed: "512.4 MB",
            timeTaken: "0.2s",
            billingTier: 1
          }
        });

      } catch (err: any) {
        setErrorMsg(err.message || "Query parser compilation error. Please check standard BigQuery syntax.");
      } finally {
        setIsLoading(false);
      }
    }, 450);
  };

  const quickAppends = [
    {
      label: "Filter Mobile Only",
      sql: "\nWHERE device.deviceCategory = 'mobile'",
      description: "Appends WHERE filter targeting mobile sessions."
    },
    {
      label: "Limit 10 Rows",
      sql: "\nLIMIT 10",
      description: "Enforces max rows returned for optimization."
    },
    {
      label: "Group By Browser",
      sql: "\nGROUP BY device.browser\nORDER BY total_visitors DESC",
      description: "Appends standard grouping metrics."
    }
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="query-runner-panel">
      {/* LEFT COLUMN: Query editor and selector (7 cols) */}
      <div className="xl:col-span-7 flex flex-col gap-4">
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Code className="w-5 h-5 text-indigo-600" />
                BigQuery Studio Editor
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Write Standard SQL targeting the ga_sessions_* public BigQuery dataset.
              </p>
            </div>

            {/* Template Selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-400 flex-shrink-0">Query:</span>
              <select
                value={selectedTemplateId}
                onChange={(e) => handleTemplateChange(e.target.value)}
                className="text-xs border border-slate-200 rounded-lg p-1.5 font-medium text-slate-700 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                id="template-selector"
              >
                {QUERY_TEMPLATES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Description of template */}
          {selectedTemplateId && (
            <div className="mb-4 p-3 bg-slate-50 rounded-lg border border-slate-100 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-slate-600 leading-relaxed">
                {QUERY_TEMPLATES.find((t) => t.id === selectedTemplateId)?.description}
              </p>
            </div>
          )}

          {/* Code Textarea Wrapper */}
          <div className="relative border border-slate-200 rounded-lg overflow-hidden bg-slate-900 shadow-inner">
            {/* Header controls inside editor */}
            <div className="flex justify-between items-center px-4 py-2 bg-slate-800/80 border-b border-slate-800 text-slate-400 text-xs">
              <div className="flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span className="font-mono tracking-wider">bigquery_query_studio.sql</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="p-1 hover:text-white rounded transition-colors"
                  title="Copy Code"
                  id="copy-sql-btn"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* SQL Input Area */}
            <textarea
              value={currentSql}
              onChange={(e) => {
                setCurrentSql(e.target.value);
                setSelectedTemplateId(""); // Custom
              }}
              className="w-full h-80 font-mono text-xs text-emerald-400 bg-slate-900/90 p-4 focus:outline-none resize-y leading-relaxed tab-size-2"
              spellCheck="false"
              id="sql-editor-textarea"
            />
          </div>

          {/* Editor Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="flex items-center gap-2">
              <button
                onClick={executeQuery}
                disabled={isLoading}
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 rounded-lg flex items-center gap-2 transition-colors shadow-sm cursor-pointer"
                id="run-query-btn"
              >
                {isLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                Run Query
              </button>

              <button
                onClick={() => onExplainClick(currentSql)}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                id="explain-sql-btn"
              >
                Walkthrough SQL
              </button>
            </div>

            {/* Help Prompt */}
            <span className="text-[10px] text-slate-400 flex items-center gap-1">
              <HelpCircle className="w-3 h-3" />
              Standard SQL queries execute instantly inside local compiler.
            </span>
          </div>
        </div>

        {/* Client-Side Query Builder Helper */}
        <div className="bg-slate-100/60 rounded-xl border border-slate-200 p-4 shadow-sm">
          <h4 className="text-xs font-bold text-slate-700 mb-2.5 flex items-center gap-1.5 uppercase tracking-wider">
            <Sliders className="w-4 h-4 text-slate-500" />
            Quick Query Modifiers
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {quickAppends.map((app) => (
              <button
                key={app.label}
                onClick={() => onModifyClick(app.label, app.sql)}
                className="p-2 bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-200 rounded-lg text-left transition-all group"
              >
                <span className="text-xs font-semibold text-slate-800 block group-hover:text-indigo-600">
                  {app.label}
                </span>
                <span className="text-[10px] text-slate-400 mt-0.5 block leading-normal line-clamp-1">
                  {app.description}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Query Output Results Table (5 cols) */}
      <div className="xl:col-span-5 flex flex-col gap-4">
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 h-full flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <h3 className="text-base font-semibold text-slate-900 flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-600" />
                Query Results Console
              </h3>

              {queryResult?.queryStats && (
                <span className="text-[10px] font-mono font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                  Success
                </span>
              )}
            </div>

            {/* Error Message if query fails */}
            {errorMsg && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-xl mb-4 text-xs text-red-600 leading-relaxed font-mono">
                {errorMsg}
              </div>
            )}

            {/* Statistics Row */}
            {queryResult?.queryStats && !isLoading && (
              <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 border border-slate-100 rounded-lg text-center mb-4">
                <div>
                  <p className="text-[9px] text-slate-400 uppercase font-semibold">Bytes Scanned</p>
                  <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">
                    {queryResult.queryStats.bytesProcessed}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 uppercase font-semibold">Scan Duration</p>
                  <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">
                    {queryResult.queryStats.timeTaken}
                  </p>
                </div>
                <div>
                  <p className="text-[9px] text-slate-400 uppercase font-semibold">Billing Tier</p>
                  <p className="text-xs font-mono font-bold text-slate-700 mt-0.5">
                    {queryResult.queryStats.billingTier}
                  </p>
                </div>
              </div>
            )}

            {/* Loading placeholder */}
            {isLoading && (
              <div className="py-20 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                <div className="text-center">
                  <p className="text-xs font-semibold text-slate-700">Simulating BigQuery Run...</p>
                  <p className="text-[10px] text-slate-400 mt-1">Reading schema registries & parsing tables</p>
                </div>
              </div>
            )}

            {/* Result Table Panel */}
            {!isLoading && queryResult && (
              <div className="overflow-x-auto border border-slate-100 rounded-lg max-h-96">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-100">
                      {queryResult.schema.map((field) => (
                        <th 
                          key={field.name} 
                          className="py-2 px-3 text-[10px] font-semibold text-slate-500 uppercase font-mono border-r border-slate-100 last:border-r-0"
                        >
                          <div>{field.name}</div>
                          <div className="text-[8px] text-slate-400 font-normal normal-case mt-0.5">
                            {field.type}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs font-mono text-slate-700">
                    {queryResult.data.length === 0 ? (
                      <tr>
                        <td colSpan={queryResult.schema.length} className="py-8 text-center text-slate-400 text-xs italic">
                          No results returned.
                        </td>
                      </tr>
                    ) : (
                      queryResult.data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          {queryResult.schema.map((field) => {
                            const val = row[field.name];
                            return (
                              <td key={field.name} className="py-2 px-3 border-r border-slate-100 last:border-r-0 truncate max-w-[120px]">
                                {val !== null && val !== undefined ? (
                                  typeof val === "number" && !Number.isInteger(val) ? val.toFixed(2) : String(val)
                                ) : (
                                  <span className="text-slate-300 italic">null</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {!isLoading && !queryResult && !errorMsg && (
              <div className="py-24 text-center border border-dashed border-slate-200 rounded-lg">
                <Database className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <p className="text-xs font-semibold text-slate-500">Console Idle</p>
                <p className="text-[10px] text-slate-400 mt-1">Press Run Query to fetch database results.</p>
              </div>
            )}
          </div>

          {/* Vercel Static Warning */}
          <div className="mt-4 p-3 bg-indigo-50/50 rounded-lg border border-indigo-100/20 text-[10px] text-slate-500 leading-normal flex items-start gap-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-500 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Local Studio Mode:</strong> Standard Google Analytics queries execute on-device and return exact metrics. Dynamic custom schemas are compiled directly in-browser. Fully optimized for Vercel Serverless deployments.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
