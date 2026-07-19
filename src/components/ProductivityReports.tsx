import { useState } from "react";
import { Sparkles, BarChart, Calendar, Award, AlertCircle, Zap, TrendingUp, CheckSquare, RefreshCw } from "lucide-react";
import { ProductivityReport, Goal, Habit, Task, Note } from "../types";
import { motion } from "motion/react";

interface ProductivityReportsProps {
  reports: ProductivityReport[];
  goals: Goal[];
  habits: Habit[];
  tasks: Task[];
  notes: Note[];
  isDarkMode: boolean;
  onSaveReport: (report: ProductivityReport) => void;
}

export default function ProductivityReports({
  reports,
  goals,
  habits,
  tasks,
  notes,
  isDarkMode,
  onSaveReport,
}: ProductivityReportsProps) {
  const [period, setPeriod] = useState<"daily" | "weekly" | "monthly">("weekly");
  const [isLoading, setIsLoading] = useState(false);

  const activeReport = reports.find((r) => r.period === period) || reports[0];

  const generateAIReport = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, habits, tasks, notes, period }),
      });

      if (!response.ok) {
        let errMsg = "Unable to contact diagnostic auditor.";
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      const generated = await response.json();

      const newReport: ProductivityReport = {
        id: `report-${period}-${Date.now()}`,
        userId: "active_user",
        period,
        date: new Date().toISOString().split("T")[0],
        completionScore: generated.completionScore || 70,
        summary: generated.summary || "Complete actions continuously to generate deeper critique logs.",
        stats: {
          tasksCreated: generated.stats?.tasksCreated || tasks.length,
          tasksCompleted: generated.stats?.tasksCompleted || tasks.filter((t) => t.status === "completed").length,
          habitsMaintained: generated.stats?.habitsMaintained || habits.filter((h) => h.streak > 0).length,
          goalsAdvanced: generated.stats?.goalsAdvanced || goals.filter((g) => g.progress > 20).length,
        },
        createdAt: new Date().toISOString(),
      };

      onSaveReport(newReport);
    } catch (error: any) {
      console.error(error);
      alert(`Failed to synthesize productivity diagnostics: ${error.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Controller Bar */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
        <div className="flex items-center gap-3">
          <BarChart className="w-5 h-5 text-purple-400" />
          <div>
            <h3 className="text-sm font-semibold font-display">Productivity Diagnostics</h3>
            <p className="text-[10px] text-slate-400">Review AI performance and compliance scores</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Period Selector */}
          <select
            id="report-period-selector"
            value={period}
            onChange={(e) => setPeriod(e.target.value as any)}
            className={`px-3 py-1.5 text-xs rounded border outline-none cursor-pointer ${isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`}
          >
            <option value="daily">Daily Analysis</option>
            <option value="weekly">Weekly Analysis</option>
            <option value="monthly">Monthly Analysis</option>
          </select>

          <button
            id="btn-recalc-diagnostics"
            onClick={generateAIReport}
            disabled={isLoading}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-display tracking-wide transition-all flex items-center gap-1.5 cursor-pointer ${isDarkMode ? "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]" : "bg-purple-600 hover:bg-purple-700 text-white shadow-md"} disabled:opacity-50`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "Running Audit..." : "Initiate Audit"}
          </button>
        </div>
      </div>

      {activeReport ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Diagnostics Score & Metrics Charts (Span 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Score Ring Card */}
            <div className={`p-6 rounded-2xl border text-center shadow-sm relative overflow-hidden ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <span className="text-[9px] uppercase tracking-widest font-bold text-slate-400 block mb-2 font-mono">Performance Compliance Rating</span>
              
              <div className="relative w-36 h-36 mx-auto flex items-center justify-center my-4">
                {/* SVG Radial Progress */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                    strokeWidth="10"
                    fill="transparent"
                  />
                  <circle
                    cx="72"
                    cy="72"
                    r="60"
                    stroke="#bd00ff"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray="377"
                    strokeDashoffset={377 - (377 * activeReport.completionScore) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-bold font-display tracking-tight text-white dark:text-white glow-text-purple">{activeReport.completionScore}</span>
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-mono">SYS_SCORE</span>
                </div>
              </div>

              <div className="flex justify-center items-center gap-1.5 mt-2 text-xs font-semibold text-purple-400 font-mono">
                <TrendingUp className="w-4 h-4" />
                <span>RATING: {activeReport.completionScore >= 80 ? "EXCEPTIONAL" : activeReport.completionScore >= 60 ? "NOMINAL" : "UNSATISFACTORY"}</span>
              </div>
            </div>

            {/* Custom SVG/Bar Chart representation of stats */}
            <div className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 font-display">Audit Quantitative Metrics</h4>
              
              <div className="space-y-4 text-xs">
                {/* Metric 1 */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-semibold text-slate-400">
                    <span className="flex items-center gap-1"><CheckSquare className="w-3.5 h-3.5" /> Tasks Completed</span>
                    <span>{activeReport.stats.tasksCompleted} / {activeReport.stats.tasksCreated}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all duration-500" 
                      style={{ width: `${activeReport.stats.tasksCreated ? (activeReport.stats.tasksCompleted / activeReport.stats.tasksCreated) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Metric 2 */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-semibold text-slate-400">
                    <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-500" /> Active Habits Kept</span>
                    <span>{activeReport.stats.habitsMaintained} Checked</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-yellow-500 rounded-full transition-all duration-500" 
                      style={{ width: `${activeReport.stats.habitsMaintained ? 100 : 0}%` }}
                    />
                  </div>
                </div>

                {/* Metric 3 */}
                <div>
                  <div className="flex justify-between text-[11px] mb-1 font-semibold text-slate-400">
                    <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-purple-400" /> Goals Advanced</span>
                    <span>{activeReport.stats.goalsAdvanced} Milestone Logs</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-purple-500 rounded-full transition-all duration-500" 
                      style={{ width: `${activeReport.stats.goalsAdvanced ? 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: AI Critique Analysis (Span 7) */}
          <div className="lg:col-span-7 h-full">
            <div className={`p-6 rounded-2xl border flex flex-col h-full shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <div className="flex items-center gap-2 mb-4 border-b pb-3 border-slate-100 dark:border-slate-850">
                <Sparkles className="w-4 h-4 text-purple-400 ai-pulse-glow" />
                <h4 className="text-xs font-bold uppercase tracking-wider font-display text-slate-300">AI Diagnostic critique</h4>
              </div>

              {/* Critique Analysis text body */}
              <div className="overflow-y-auto pr-2 max-h-[460px]">
                <div className={`text-xs leading-relaxed whitespace-pre-wrap markdown-body ${isDarkMode ? "text-slate-200" : "text-slate-700"}`}>
                  {activeReport.summary}
                </div>
              </div>
            </div>
          </div>

        </div>
      ) : (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <BarChart className="w-12 h-12 text-purple-400 mx-auto mb-3" />
          <h4 className="text-sm font-bold font-display">Diagnostics Log Offline</h4>
          <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
            Audit your action completion rates. The AI generates critical growth critiques, rating rings, and progress analytics.
          </p>
          <button
            id="btn-trigger-diagnostics-empty"
            onClick={generateAIReport}
            disabled={isLoading}
            className={`mt-4 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${isDarkMode ? "bg-purple-600 text-white hover:bg-purple-500" : "bg-purple-600 text-white hover:bg-purple-700"}`}
          >
            Initiate Audit
          </button>
        </div>
      )}

    </div>
  );
}
