import React from "react";
import { FunnelRow, FunnelStep } from "../types";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";
import { 
  Users, 
  Eye, 
  BookOpen, 
  CheckCircle, 
  ArrowDown, 
  TrendingDown, 
  Percent,
  Sparkles
} from "lucide-react";

interface FunnelChartProps {
  data: FunnelRow;
  onExplainClick: () => void;
}

export default function FunnelChart({ data, onExplainClick }: FunnelChartProps) {
  // Translate the flat FunnelRow into individual sequential steps
  const steps: FunnelStep[] = [
    {
      name: "Total Visitors",
      count: data.total_visitors,
      percentageOfTotal: 100,
      dropOffRate: 0,
      iconName: "Users",
      description: "All unique visitors logged in the BigQuery GA sample session dataset.",
    },
    {
      name: "Hit Any Page",
      count: data.hit_any_page,
      percentageOfTotal: (data.hit_any_page / data.total_visitors) * 100,
      dropOffRate: ((data.total_visitors - data.hit_any_page) / data.total_visitors) * 100,
      iconName: "Eye",
      description: "Visitors who initiated at least one trackable interaction event/hit.",
    },
    {
      name: "Deep Browsers",
      count: data.deep_browsers,
      percentageOfTotal: (data.deep_browsers / data.total_visitors) * 100,
      dropOffRate: ((data.hit_any_page - data.deep_browsers) / data.hit_any_page) * 100,
      iconName: "BookOpen",
      description: "High-intent visitors who viewed more than 2 pages in a session.",
    },
    {
      name: "Completed Purchases",
      count: data.completed_purchases,
      percentageOfTotal: (data.completed_purchases / data.total_visitors) * 100,
      dropOffRate: ((data.deep_browsers - data.completed_purchases) / data.deep_browsers) * 100,
      iconName: "CheckCircle",
      description: "Users who completed checkout and recorded 1 or more transactions.",
    }
  ];

  // Prepare data for Recharts
  const chartData = steps.map((step) => ({
    name: step.name,
    "Users": step.count,
    "Conversion %": parseFloat(step.percentageOfTotal.toFixed(2)),
  }));

  const getStepIcon = (iconName: string) => {
    switch (iconName) {
      case "Users":
        return <Users className="w-5 h-5 text-blue-600" />;
      case "Eye":
        return <Eye className="w-5 h-5 text-cyan-600" />;
      case "BookOpen":
        return <BookOpen className="w-5 h-5 text-indigo-600" />;
      case "CheckCircle":
        return <CheckCircle className="w-5 h-5 text-emerald-600" />;
      default:
        return <Users className="w-5 h-5" />;
    }
  };

  const getStepColorClass = (index: number) => {
    const colors = [
      "border-blue-100 bg-blue-50/50 text-blue-600",
      "border-cyan-100 bg-cyan-50/50 text-cyan-600",
      "border-indigo-100 bg-indigo-50/50 text-indigo-600",
      "border-emerald-100 bg-emerald-50/50 text-emerald-600",
    ];
    return colors[index] || "border-slate-100 bg-slate-50 text-slate-600";
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden" id="funnel-chart-panel">
      {/* Header */}
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
            <TrendingDown className="w-5 h-5 text-indigo-600" />
            Conversion Funnel & Drop-off Journey
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Visualizing visitor progression from first page hit down to completed purchase transactions.
          </p>
        </div>

        <button
          onClick={onExplainClick}
          className="px-3.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 border border-indigo-200 rounded-lg transition-colors self-start sm:self-auto"
          id="funnel-ai-explain-btn"
        >
          Explain Query
        </button>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Visual pipeline list (Left / 7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Milestone Progression
          </h4>

          {steps.map((step, index) => {
            const hasPrev = index > 0;
            const prevStep = hasPrev ? steps[index - 1] : null;
            const percentChangeFromPrev = prevStep 
              ? ((prevStep.count - step.count) / prevStep.count) * 100 
              : 0;

            return (
              <React.Fragment key={step.name}>
                {/* Connector showing drop-off */}
                {hasPrev && (
                  <div className="flex items-center pl-10 py-1.5 text-xs text-red-600 bg-slate-50/30 rounded-lg border border-dashed border-slate-100 mx-4 justify-between">
                    <div className="flex items-center gap-1.5 font-medium">
                      <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                      <span>{percentChangeFromPrev.toFixed(2)}% drop-off</span>
                    </div>
                    <div className="pr-4 font-mono text-slate-400">
                      -{ (prevStep!.count - step.count).toLocaleString() } visitors lost
                    </div>
                  </div>
                )}

                {/* Funnel Step Card */}
                <div className="p-4 rounded-xl border border-slate-100 hover:border-slate-200 hover:shadow-sm transition-all flex items-start gap-4 bg-white relative">
                  {/* Step Icon Badge */}
                  <div className={`p-2.5 rounded-lg border ${getStepColorClass(index)} flex-shrink-0`}>
                    {getStepIcon(step.iconName)}
                  </div>

                  {/* Core Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 text-sm sm:text-base">
                        {step.name}
                      </span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Step {index + 1}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {step.description}
                    </p>
                  </div>

                  {/* Numerical Indicators */}
                  <div className="text-right flex-shrink-0 flex flex-col justify-center border-l border-slate-100 pl-4 h-full min-w-24">
                    <div className="font-mono font-bold text-slate-900 text-sm sm:text-base">
                      {step.count.toLocaleString()}
                    </div>
                    <div className="text-xs font-medium text-slate-500 mt-0.5 flex items-center justify-end gap-0.5">
                      <Percent className="w-3 h-3 text-indigo-500" />
                      <span>{step.percentageOfTotal.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Visualized Charts Column (Right / 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Conversion Gauge card */}
          <div className="p-5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl border border-indigo-100/50 flex items-center justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 translate-x-3 -translate-y-3 pointer-events-none">
              <Sparkles className="w-24 h-24 text-indigo-600" />
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-indigo-950">Overall Checkout Conversion</h4>
              <p className="text-xs text-indigo-700/80 mt-1">Completed purchases over total traffic volume.</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-indigo-950 font-mono">
                {data.checkout_conversion_rate}%
              </span>
              <div className="text-[10px] text-indigo-600 font-semibold bg-indigo-100 px-1.5 py-0.5 rounded mt-1 inline-block">
                GA Sample Dataset Limit
              </div>
            </div>
          </div>

          {/* Bar Chart representing drop-off scale */}
          <div className="h-64 border border-slate-100 rounded-xl p-4 bg-slate-50/50">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Volume Distribution (Log Scale)
            </h4>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  scale="log" 
                  domain={[1000, 1000000]} 
                  tick={{ fill: '#64748b', fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const users = payload[0].value;
                      const percent = payload[1]?.value;
                      return (
                        <div className="bg-slate-900 text-white p-3 rounded-lg border border-slate-800 text-xs shadow-xl font-sans">
                          <p className="font-semibold">{payload[0].payload.name}</p>
                          <p className="text-slate-300 mt-1 font-mono">Users: {Number(users).toLocaleString()}</p>
                          {percent !== undefined && (
                            <p className="text-indigo-300 font-mono">Conversion: {percent}%</p>
                          )}
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="Users" radius={[4, 4, 0, 0]}>
                  {chartData.map((entry, index) => {
                    const colors = ["#2563eb", "#06b6d4", "#4f46e5", "#10b981"];
                    return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
