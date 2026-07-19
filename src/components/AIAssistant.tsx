import React, { useState, useEffect, useRef } from "react";
import { ChatMessage } from "../types";
import { generateClientSideResponse } from "../utils/responseGenerator";
import { 
  Sparkles, 
  Send, 
  RefreshCw, 
  AlertCircle, 
  BookOpen, 
  TrendingDown, 
  HelpCircle,
  HelpCircle as QuestionIcon,
  CheckCircle2,
  Lock
} from "lucide-react";

interface AIAssistantProps {
  currentSql: string;
  onApplySql: (sql: string) => void;
  chatThread: ChatMessage[];
  setChatThread: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
}

export default function AIAssistant({ 
  currentSql, 
  onApplySql, 
  chatThread, 
  setChatThread 
}: AIAssistantProps) {
  const [inputText, setInputText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const suggestedPrompts = [
    {
      title: "Retention Tips",
      prompt: "How can we improve Month 1 (30-day) cohort retention for the Google Merch Store based on these survival rates?",
      icon: <BookOpen className="w-4.5 h-4.5 text-indigo-500" />
    },
    {
      title: "CRO Audit",
      prompt: "Explain why there is a 61.46% drop-off between 'Hit Any Page' and 'Deep Browsers' and suggest 3 ways to fix it.",
      icon: <TrendingDown className="w-4.5 h-4.5 text-rose-500" />
    },
    {
      title: "Explain CTEs",
      prompt: "Explain how the WITH clause CTEs ('user_first_visit', 'user_activity') in the Cohort SQL work step-by-step.",
      icon: <HelpCircle className="w-4.5 h-4.5 text-blue-500" />
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatThread, isLoading]);

  const sendMessage = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsgId = Date.now().toString();
    const userMessage: ChatMessage = {
      id: userMsgId,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatThread(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);
    setErrorMsg(null);

    // Simulate thinking state offline
    setTimeout(() => {
      try {
        const result = generateClientSideResponse(
          textToSend,
          currentSql,
          textToSend.toLowerCase().includes("explain") ? "explain" : "general"
        );

        const assistantMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          text: result.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setChatThread(prev => [...prev, assistantMsg]);
      } catch (err: any) {
        setErrorMsg("Error parsing request details locally.");
      } finally {
        setIsLoading(false);
      }
    }, 600);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(inputText);
  };

  // Safe and clean custom Markdown renderer that handles SQL code blocks, headers, bullet points and bold formatting.
  const renderMessageContent = (text: string) => {
    const parts = text.split(/(```sql[\s\S]*?```|```[\s\S]*?```)/g);

    return parts.map((part, index) => {
      // Check if this part is a code block
      if (part.startsWith("```")) {
        const lines = part.split("\n");
        const isSql = lines[0].includes("sql");
        const codeContent = lines.slice(1, lines.length - 1).join("\n");

        return (
          <div key={index} className="my-3 border border-slate-700 rounded-lg overflow-hidden bg-slate-900 shadow-lg font-mono">
            <div className="flex justify-between items-center px-4 py-2 bg-slate-800 text-slate-400 text-[10px] uppercase font-semibold">
              <span>{isSql ? "GoogleSQL (BigQuery)" : "Code Output"}</span>
              {isSql && (
                <button
                  onClick={() => onApplySql(codeContent)}
                  className="text-indigo-400 hover:text-indigo-300 font-sans normal-case text-xs flex items-center gap-1 font-medium transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Apply to Editor
                </button>
              )}
            </div>
            <pre className="p-4 text-xs text-emerald-400 overflow-x-auto leading-relaxed tab-size-2">
              <code>{codeContent}</code>
            </pre>
          </div>
        );
      }

      // Format text body line by line
      const lines = part.split("\n");
      return (
        <div key={index} className="space-y-2">
          {lines.map((line, lineIdx) => {
            // Trimmed line checks
            const trimmed = line.trim();

            if (!trimmed) return <div key={lineIdx} className="h-2" />;

            // Header level 3
            if (trimmed.startsWith("###")) {
              return (
                <h4 key={lineIdx} className="text-sm font-bold text-slate-800 mt-4 mb-2 flex items-center gap-1.5">
                  {trimmed.replace("###", "").trim()}
                </h4>
              );
            }

            // Header level 2 or 1
            if (trimmed.startsWith("##") || trimmed.startsWith("#")) {
              return (
                <h3 key={lineIdx} className="text-base font-extrabold text-slate-900 mt-5 mb-2 border-b border-slate-100 pb-1">
                  {trimmed.replace(/^#+/, "").trim()}
                </h3>
              );
            }

            // Bullet list items
            if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
              const content = trimmed.replace(/^[-*]\s*/, "");
              return (
                <ul key={lineIdx} className="list-disc list-inside pl-2 text-xs leading-relaxed text-slate-600">
                  <li className="marker:text-indigo-400">
                    {formatBoldText(content)}
                  </li>
                </ul>
              );
            }

            // Numbered list items
            if (/^\d+\.\s+/.test(trimmed)) {
              const content = trimmed.replace(/^\d+\.\s+/, "");
              const match = trimmed.match(/^(\d+\.)\s+/);
              const numPrefix = match ? match[1] : "1.";
              return (
                <div key={lineIdx} className="pl-2 text-xs leading-relaxed text-slate-600 flex items-start gap-1">
                  <span className="font-semibold text-indigo-600 font-mono">{numPrefix}</span>
                  <span>{formatBoldText(content)}</span>
                </div>
              );
            }

            // Standard Paragraph
            return (
              <p key={lineIdx} className="text-xs leading-relaxed text-slate-600">
                {formatBoldText(line)}
              </p>
            );
          })}
        </div>
      );
    });
  };

  // Format double asterisks (**text**) into <strong> tags
  const formatBoldText = (text: string) => {
    const segments = text.split(/(\*\*.*?\*\*)/g);
    return segments.map((seg, sIdx) => {
      if (seg.startsWith("**") && seg.endsWith("**")) {
        return <strong key={sIdx} className="font-semibold text-slate-900">{seg.slice(2, seg.length - 2)}</strong>;
      }
      return seg;
    });
  };

  return (
    <div className="bg-white rounded-xl border border-slate-100 shadow-sm h-full flex flex-col overflow-hidden" id="ai-assistant-panel">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Gemini Analytics Copilot</h3>
            <p className="text-[10px] text-slate-500">Expert explanations & Conversion strategies</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[350px] max-h-[500px]">
        {chatThread.length === 0 ? (
          /* Empty State - show suggestions */
          <div className="h-full flex flex-col justify-center py-4">
            <div className="text-center mb-6">
              <Sparkles className="w-10 h-10 text-indigo-500/80 mx-auto mb-2 animate-bounce" />
              <h4 className="text-sm font-semibold text-slate-800">Ask the Analytics Assistant</h4>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-normal">
                Let Gemini audit conversion pipelines, break down SQL structures, or optimize e-commerce retention.
              </p>
            </div>

            <div className="space-y-2.5 max-w-md mx-auto w-full px-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">
                Suggested Prompts
              </span>
              {suggestedPrompts.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => sendMessage(item.prompt)}
                  className="w-full text-left p-3 border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/20 rounded-xl flex items-start gap-3 transition-all text-xs text-slate-700 font-medium"
                >
                  <span className="mt-0.5 flex-shrink-0">{item.icon}</span>
                  <div>
                    <span className="font-semibold text-slate-900 block mb-0.5">{item.title}</span>
                    <span className="text-slate-500 font-normal leading-relaxed">{item.prompt}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Active Thread */
          <div className="space-y-4">
            {chatThread.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Avatar */}
                <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold ${
                  msg.role === "user" 
                    ? "bg-slate-200 text-slate-700" 
                    : "bg-indigo-600 text-white"
                }`}>
                  {msg.role === "user" ? "ME" : "AI"}
                </div>

                {/* Message Bubble */}
                <div className={`p-3.5 rounded-2xl shadow-sm border ${
                  msg.role === "user"
                    ? "bg-slate-100 text-slate-800 border-slate-100 rounded-tr-none"
                    : "bg-white text-slate-700 border-slate-100 rounded-tl-none"
                }`}>
                  <div className="text-xs break-words">{renderMessageContent(msg.text)}</div>
                  <div className="text-[8px] text-slate-400 text-right mt-1.5 font-medium">
                    {msg.timestamp}
                  </div>
                </div>
              </div>
            ))}

            {/* Simulated loading state bubble */}
            {isLoading && (
              <div className="flex gap-3 max-w-[80%] mr-auto">
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 text-xs">
                  AI
                </div>
                <div className="p-4 bg-white border border-slate-100 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-2">
                  <div className="flex space-x-1.5">
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                  </div>
                  <span className="text-[10px] font-medium text-indigo-600 font-mono tracking-wider ml-1">AI Thinking...</span>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-100 text-red-700 text-xs rounded-xl flex items-start gap-2 max-w-sm">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-semibold">Generation Failed</p>
                  <p className="text-[10px] text-red-600 mt-0.5 leading-relaxed">{errorMsg}</p>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input form */}
      <div className="p-3.5 border-t border-slate-100 bg-slate-50/50">
        <form onSubmit={handleFormSubmit} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isLoading ? "Generating analysis..." : "Ask standard cohort / CRO questions..."}
            disabled={isLoading}
            className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 disabled:bg-slate-50 disabled:text-slate-400"
            id="chat-input"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim()}
            className="p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 transition-colors shadow-sm"
            id="send-message-btn"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
