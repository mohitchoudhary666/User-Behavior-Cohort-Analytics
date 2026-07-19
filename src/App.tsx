import { useState } from "react";
import { 
  COHORT_DATA, 
  FUNNEL_DATA, 
  QUERY_TEMPLATES 
} from "./data";
import { ChatMessage } from "./types";
import { generateClientSideResponse } from "./utils/responseGenerator";
import CohortHeatmap from "./components/CohortHeatmap";
import FunnelChart from "./components/FunnelChart";
import QueryRunner from "./components/QueryRunner";
import AIAssistant from "./components/AIAssistant";
import AcquisitionCharts from "./components/AcquisitionCharts";
import { 
  TrendingDown, 
  Calendar, 
  Database, 
  Sparkles,
  Search,
  BookOpen,
  LogOut,
  Sliders,
  HelpCircle,
  Cpu,
  Compass
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"cohort" | "funnel" | "playground" | "acquisition">("cohort");
  const [currentSql, setCurrentSql] = useState<string>(QUERY_TEMPLATES[0].sql);
  const [chatThread, setChatThread] = useState<ChatMessage[]>([]);

  // Callback to apply AI generated SQL back into the Studio editor
  const handleApplySql = (sql: string) => {
    setCurrentSql(sql);
    setActiveTab("playground");
    
    // Add a helper message in the thread indicating it was applied
    const appliedMsg: ChatMessage = {
      id: `system-apply-${Date.now()}`,
      role: "assistant",
      text: "I have successfully loaded the SQL query into the **BigQuery Studio Editor** on your dashboard! You can now edit it or click **Run Query**.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatThread(prev => [...prev, appliedMsg]);
  };

  // Explains any query via the AI assistant
  const handleExplainQuery = (queryType: "cohort" | "funnel" | "custom", sqlOverride?: string) => {
    let sqlToExplain = sqlOverride || currentSql;
    let explanationPrompt = "";

    if (queryType === "cohort") {
      sqlToExplain = QUERY_TEMPLATES.find(t => t.id === "cohort-retention")?.sql || sqlToExplain;
      explanationPrompt = "Explain how the Cohort Analysis SQL script groups users by their month of first visit and calculates subsequent 30/60 day return rates.";
    } else if (queryType === "funnel") {
      sqlToExplain = QUERY_TEMPLATES.find(t => t.id === "purchase-funnel")?.sql || sqlToExplain;
      explanationPrompt = "Explain the Purchase Funnel Drop-off SQL query, detailing the milestones trackable from hits down to absolute checkout transactions.";
    } else {
      explanationPrompt = `Explain the logic and expected results of this custom Google Analytics BigQuery query:\n\n\`\`\`sql\n${sqlToExplain}\n\`\`\``;
    }

    // Trigger local client-side explanation
    triggerAiQuery(explanationPrompt, sqlToExplain, "explain");
  };

  // Helper to trigger custom modification instructions client-side
  const handleModifyQuery = (label: string, appendedSql: string) => {
    const originalSql = currentSql;
    const isAlreadyAppended = originalSql.includes(appendedSql.trim());
    
    let newSql = originalSql;
    if (!isAlreadyAppended) {
      newSql = originalSql.trim() + "\n" + appendedSql.trim();
    }

    setCurrentSql(newSql);
    setActiveTab("playground");

    // Add user message
    const userMsg: ChatMessage = {
      id: `user-mod-${Date.now()}`,
      role: "user",
      text: `Apply quick modifier: "${label}"`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Add assistant confirmation message
    const assistMsg: ChatMessage = {
      id: `assist-mod-${Date.now()}`,
      role: "assistant",
      text: `### Quick Modifier Applied: **${label}**

I have instantly appended the following statement to your query:
\`\`\`sql
${appendedSql.trim()}
\`\`\`

You can click **Run Query** in the BigQuery Studio Editor to compile and view the updated metrics locally!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatThread(prev => [...prev, userMsg, assistMsg]);
  };

  const triggerAiQuery = (promptText: string, sql: string, apiType: "explain" | "modify" | "general") => {
    // Add User Message
    const userMsgId = Date.now().toString();
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: promptText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatThread(prev => [...prev, userMessage]);
    
    // Process fully offline client-side
    setTimeout(() => {
      const response = generateClientSideResponse(promptText, sql, apiType);
      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        text: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatThread(prev => [...prev, assistantMsg]);
    }, 400);
  };

  return (
    <div className="bg-slate-50/50 min-h-screen text-slate-800 font-sans antialiased pb-12" id="app-root">
      {/* Top Application Header */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-10 shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-100">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 tracking-tight leading-none sm:text-lg">
                User Behavior & Cohort Analytics
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-500 mt-1 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Public Dataset: google_analytics_sample.ga_sessions_*
              </p>
            </div>
          </div>

          {/* Quick Actions / Integration Status */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-[10px] font-semibold text-indigo-700">
              <Cpu className="w-3.5 h-3.5" />
              Vercel Optimized
            </div>
            <a 
              href="https://console.cloud.google.com/bigquery" 
              target="_blank" 
              rel="noreferrer"
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-950 hover:bg-slate-100 rounded-lg border border-slate-200 transition-all flex items-center gap-1.5"
              id="gcp-console-link"
            >
              GCP Console
            </a>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT SIDE: Interactive Analytics Panels (8 Columns in Desktop) */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Dashboard Tabs bar */}
            <div className="bg-white p-1 rounded-xl border border-slate-200/80 flex items-center gap-1 shadow-sm overflow-x-auto">
              <button
                onClick={() => {
                  setActiveTab("cohort");
                  setCurrentSql(QUERY_TEMPLATES[0].sql);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all flex-shrink-0 cursor-pointer ${
                  activeTab === "cohort"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                }`}
                id="cohort-tab-btn"
              >
                <Calendar className="w-4 h-4" />
                Cohort Retention
              </button>
              
              <button
                onClick={() => {
                  setActiveTab("funnel");
                  setCurrentSql(QUERY_TEMPLATES[1].sql);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all flex-shrink-0 cursor-pointer ${
                  activeTab === "funnel"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                }`}
                id="funnel-tab-btn"
              >
                <TrendingDown className="w-4 h-4" />
                Purchase Funnel Drop-off
              </button>

              <button
                onClick={() => {
                  setActiveTab("acquisition");
                  // Use a placeholder query
                  setCurrentSql(`-- Acquisition Channels and Device category ROI analysis query\nSELECT \n  channelGrouping AS marketing_channel,\n  device.deviceCategory AS device_category,\n  COUNT(DISTINCT fullVisitorId) AS total_visitors,\n  SUM(totals.pageviews) AS total_pageviews,\n  SUM(totals.transactions) AS total_transactions\nFROM \`bigquery-public-data.google_analytics_sample.ga_sessions_*\`\nGROUP BY 1, 2\nORDER BY total_visitors DESC;`);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all flex-shrink-0 cursor-pointer ${
                  activeTab === "acquisition"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                }`}
                id="acquisition-tab-btn"
              >
                <Compass className="w-4 h-4" />
                Acquisition & Devices
              </button>

              <button
                onClick={() => {
                  setActiveTab("playground");
                  setCurrentSql(QUERY_TEMPLATES[0].sql);
                }}
                className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all flex-shrink-0 cursor-pointer ${
                  activeTab === "playground"
                    ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                    : "text-slate-600 hover:text-slate-950 hover:bg-slate-50"
                }`}
                id="playground-tab-btn"
              >
                <Database className="w-4 h-4" />
                BigQuery Studio
              </button>
            </div>

            {/* Render Active View */}
            <div className="transition-all duration-300" id="main-view-container">
              {activeTab === "cohort" && (
                <CohortHeatmap 
                  data={COHORT_DATA} 
                  onExplainClick={() => handleExplainQuery("cohort")}
                />
              )}

              {activeTab === "funnel" && (
                <FunnelChart 
                  data={FUNNEL_DATA} 
                  onExplainClick={() => handleExplainQuery("funnel")}
                />
              )}

              {activeTab === "acquisition" && (
                <AcquisitionCharts 
                  onExplainClick={(title, promptText) => triggerAiQuery(promptText, currentSql, "explain")}
                />
              )}

              {activeTab === "playground" && (
                <QueryRunner 
                  onExplainClick={(sql) => handleExplainQuery("custom", sql)}
                  onModifyClick={handleModifyQuery}
                  currentSql={currentSql}
                  setCurrentSql={setCurrentSql}
                />
              )}
            </div>
          </div>

          {/* RIGHT SIDE: Intelligent AI Analytics Assistant (4 Columns in Desktop) */}
          <div className="lg:col-span-4 h-full flex flex-col">
            <div className="sticky top-24">
              <AIAssistant 
                currentSql={currentSql}
                onApplySql={handleApplySql}
                chatThread={chatThread}
                setChatThread={setChatThread}
              />
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
