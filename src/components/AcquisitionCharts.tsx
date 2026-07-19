import React, { useState } from "react";
import { 
  DEVICE_PERFORMANCE_RESULT, 
  CHANNEL_ROI_RESULT 
} from "../data";
import { 
  BarChart, 
  Bar, 
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  ResponsiveContainer, 
} from "recharts";
import { 
  Smartphone, 
  Laptop, 
  Tablet, 
  TrendingUp, 
  PieChart as PieIcon, 
  Compass, 
  Sparkles, 
  Info,
  DollarSign,
  ArrowUpRight
} from "lucide-react";

interface AcquisitionChartsProps {
  onExplainClick: (title: string, context: string) => void;
}

export default function AcquisitionCharts({ onExplainClick }: AcquisitionChartsProps) {
  const [deviceMetric, setDeviceMetric] = useState<"visitors" | "transactions" | "rate">("visitors");
  const [channelMetric, setChannelMetric] = useState<"visitors" | "conversion">("visitors");

  const deviceData = DEVICE_PERFORMANCE_RESULT.data;
  const channelData = CHANNEL_ROI_RESULT.data;

  // Pie chart colors
  const COLORS = ["#4f46e5", "#06b6d4", "#2563eb", "#10b981", "#f59e0b"];

  // Helper to get device icon
  const getDeviceIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "desktop": return <Laptop className="w-4 h-4 text-indigo-600" />;
      case "mobile": return <Smartphone className="w-4 h-4 text-cyan-600" />;
      case "tablet": return <Tablet className="w-4 h-4 text-blue-600" />;
      default: return <Laptop className="w-4 h-4" />;
    }
  };

  // Safe totals calculation
  const totalVisitors = channelData.reduce((acc, curr) => acc + curr.total_visitors, 0);
  const totalConverting = channelData.reduce((acc, curr) => acc + curr.converting_users, 0);
  const averageConversion = (totalConverting * 100) / totalVisitors;

  return (
    <div className="flex flex-col gap-6" id="acquisition-analysis-dashboard">
      
      {/* Overview Cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Card 1 */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Desktop Lead Conversion</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-1 block">1.86%</span>
            <span className="text-[10px] text-emerald-600 font-medium flex items-center gap-0.5 mt-1">
              <ArrowUpRight className="w-3 h-3" />
              Highest rate overall
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
            <Laptop className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Global Conversion</span>
            <span className="text-xl font-bold text-slate-900 font-mono mt-1 block">
              {averageConversion.toFixed(2)}%
            </span>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">
              Across all acquisition channels
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Top Traffic Source</span>
            <span className="text-xl font-bold text-slate-900 mt-1 block">Organic Search</span>
            <span className="text-[10px] text-indigo-600 font-medium mt-1 block">
              42.2% of overall sessions
            </span>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
            <Compass className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Grid: Devices (Left) & Channels (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Device Performance Card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between" id="device-performance-chart-card">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Laptop className="w-4 h-4 text-indigo-600" />
                  Device Performance Breakdown
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Analyze volume vs. transaction conversion rates across terminal sizes.
                </p>
              </div>

              {/* Selector */}
              <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                <button
                  onClick={() => setDeviceMetric("visitors")}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    deviceMetric === "visitors" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Traffic
                </button>
                <button
                  onClick={() => setDeviceMetric("rate")}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    deviceMetric === "rate" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Conv. Rate
                </button>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-56 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={deviceData}
                  layout="vertical"
                  margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={true} vertical={false} />
                  <XAxis 
                    type="number" 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    type="category" 
                    dataKey="device_category" 
                    tick={{ fill: '#475569', fontSize: 10, fontWeight: 'medium' }}
                    axisLine={false}
                    tickLine={false}
                    width={70}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(241, 245, 249, 0.4)' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-lg text-xs shadow-xl font-sans border border-slate-800">
                            <p className="font-bold uppercase tracking-wide text-indigo-300">{data.device_category}</p>
                            <p className="mt-1">Total Visitors: <span className="font-mono font-semibold">{data.total_visitors.toLocaleString()}</span></p>
                            <p>Transactions: <span className="font-mono font-semibold">{data.transactions.toLocaleString()}</span></p>
                            <p className="text-emerald-400 font-semibold mt-0.5">Conv. Rate: {data.conversion_rate}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar 
                    dataKey={deviceMetric === "visitors" ? "total_visitors" : "conversion_rate"} 
                    radius={[0, 4, 4, 0]}
                    barSize={20}
                  >
                    {deviceData.map((entry, index) => {
                      const colors = ["#4f46e5", "#06b6d4", "#2563eb"];
                      return <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Simple List Breakdown */}
          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
            {deviceData.map((dev) => (
              <div key={dev.device_category} className="p-2 bg-slate-50/50 rounded-lg">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                  {getDeviceIcon(dev.device_category)}
                  <span className="text-[10px] font-semibold text-slate-700 capitalize">{dev.device_category}</span>
                </div>
                <p className="text-xs font-bold font-mono text-slate-900">{dev.conversion_rate}%</p>
                <p className="text-[9px] text-slate-400 font-mono mt-0.5">{dev.total_visitors.toLocaleString()} visit</p>
              </div>
            ))}
          </div>
        </div>

        {/* Acquisition Channel Conversion Line Chart */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between" id="channel-roi-chart-card">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                  <Compass className="w-4 h-4 text-indigo-600" />
                  Marketing Channel Conversion ROI
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Contrast total visitor volume with actual checkout converting rates.
                </p>
              </div>

              {/* Toggle metric */}
              <div className="flex border border-slate-200 rounded-lg p-0.5 bg-slate-50">
                <button
                  onClick={() => setChannelMetric("visitors")}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    channelMetric === "visitors" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Visits
                </button>
                <button
                  onClick={() => setChannelMetric("conversion")}
                  className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all cursor-pointer ${
                    channelMetric === "conversion" ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Conv %
                </button>
              </div>
            </div>

            {/* Line/Area Chart */}
            <div className="h-56 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={channelData}
                  margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis 
                    dataKey="marketing_channel" 
                    tick={{ fill: '#64748b', fontSize: 9 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis 
                    tick={{ fill: '#64748b', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-900 text-white p-3 rounded-lg text-xs shadow-xl font-sans border border-slate-800">
                            <p className="font-bold text-indigo-300">{data.marketing_channel}</p>
                            <p className="mt-1">Visitors: <span className="font-mono">{data.total_visitors.toLocaleString()}</span></p>
                            <p>Pageviews: <span className="font-mono">{data.total_pageviews.toLocaleString()}</span></p>
                            <p className="text-emerald-400 font-semibold mt-0.5">Conversion: {data.conversion_rate}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={channelMetric === "visitors" ? "total_visitors" : "conversion_rate"} 
                    stroke="#4f46e5" 
                    strokeWidth={3} 
                    dot={{ fill: '#4f46e5', strokeWidth: 2 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Simple conversion table summary */}
          <div className="mt-4 pt-3 border-t border-slate-100 text-xs flex flex-wrap gap-2 justify-between text-slate-500">
            <span>Average Organic: <strong className="text-slate-800 font-mono">1.34%</strong></span>
            <span>Average Paid Search: <strong className="text-slate-800 font-mono">0.45%</strong></span>
            <span>Average Direct: <strong className="text-slate-800 font-mono">1.47%</strong></span>
          </div>
        </div>
      </div>

      {/* Traffic Proportion Pie Chart row */}
      <div className="bg-white rounded-xl border border-slate-100 p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <PieIcon className="w-4.5 h-4.5 text-indigo-600" />
          Proportional Channel Contribution Share
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Pie Visual (4 Columns) */}
          <div className="md:col-span-4 h-48 flex justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={channelData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="total_visitors"
                >
                  {channelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => [value.toLocaleString(), "Sessions"]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Table Breakdown (8 Columns) */}
          <div className="md:col-span-8 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400">
                  <th className="pb-2 font-semibold">Channel</th>
                  <th className="pb-2 font-semibold font-mono text-right">Traffic Volume</th>
                  <th className="pb-2 font-semibold text-right">Contribution %</th>
                  <th className="pb-2 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {channelData.map((chan, idx) => {
                  const contribution = (chan.total_visitors * 100) / totalVisitors;
                  return (
                    <tr key={chan.marketing_channel}>
                      <td className="py-2.5 font-medium flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                        {chan.marketing_channel}
                      </td>
                      <td className="py-2.5 font-mono text-right">{chan.total_visitors.toLocaleString()}</td>
                      <td className="py-2.5 font-mono text-right">{contribution.toFixed(1)}%</td>
                      <td className="py-2.5 text-right">
                        <button
                          onClick={() => onExplainClick(
                            `Acquisition Audit: ${chan.marketing_channel}`, 
                            `Explain the conversion performance of ${chan.marketing_channel} with ${chan.total_visitors.toLocaleString()} visitors and an actual conversion rate of ${chan.conversion_rate}%. Give 3 recommendations to scale conversions.`
                          )}
                          className="text-[10px] text-indigo-600 font-semibold hover:bg-indigo-50 px-2 py-1 rounded transition-colors"
                        >
                          Audit Source
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
