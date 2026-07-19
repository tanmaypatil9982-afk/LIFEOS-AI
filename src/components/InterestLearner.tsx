import { useState, useEffect } from "react";
import { Sparkles, Brain, Award, ArrowRight, Zap, RefreshCw } from "lucide-react";
import { LearnedInterest, Note, Task } from "../types";
import { motion } from "motion/react";

interface InterestLearnerProps {
  interests: LearnedInterest[];
  notes: Note[];
  tasks: Task[];
  isDarkMode: boolean;
  onSaveInterests: (interests: LearnedInterest[]) => void;
}

export default function InterestLearner({
  interests,
  notes,
  tasks,
  isDarkMode,
  onSaveInterests,
}: InterestLearnerProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [selectedInterest, setSelectedInterest] = useState<LearnedInterest | null>(null);

  const triggerAIAnalysis = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/analyze-interests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes, tasks }),
      });

      if (!response.ok) {
        let errMsg = "Unable to contact diagnostic extraction model.";
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      const extracted: LearnedInterest[] = await response.json();
      onSaveInterests(extracted);
      if (extracted.length > 0) {
        setSelectedInterest(extracted[0]);
      }
    } catch (error: any) {
      console.error(error);
      alert(`Failed to analyze interests map: ${error.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (interests.length > 0 && !selectedInterest) {
      setSelectedInterest(interests[0]);
    }
  }, [interests, selectedInterest]);

  return (
    <div className="space-y-6">
      
      {/* Banner HUD */}
      <div className={`p-5 rounded-2xl border shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
        <div className="flex items-center gap-3">
          <Brain className="w-5 h-5 text-cyan-400 ai-pulse-glow" />
          <div>
            <h3 className="text-sm font-semibold font-display">Active Interest Profile</h3>
            <p className="text-[10px] text-slate-400">Dynamic AI extraction of focus areas and core topics</p>
          </div>
        </div>

        <button
          id="btn-trigger-interest-analysis"
          onClick={triggerAIAnalysis}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg text-xs font-semibold font-display tracking-wide transition-all flex items-center gap-2 cursor-pointer ${isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"} disabled:opacity-50`}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
          {isLoading ? "Analyzing Cognitive Signals..." : "Recalibrate Cognitive Profile"}
        </button>
      </div>

      {interests.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <Brain className="w-12 h-12 text-cyan-400 mx-auto mb-3 ai-pulse-glow" />
          <h4 className="text-sm font-bold font-display">Cognitive Signals Empty</h4>
          <p className="text-xs text-slate-400 mt-2 max-w-md mx-auto">
            The AI analyzes your journals, documents, and task history, then structures weighted focus metrics and next actions.
          </p>
          <button
            id="btn-recalibrate-empty"
            onClick={triggerAIAnalysis}
            disabled={isLoading}
            className={`mt-4 px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950" : "bg-cyan-600 text-white"}`}
          >
            Synthesize Profile
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Node Weights Panel (Span 5) */}
          <div className="lg:col-span-5 space-y-4">
            <div className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 font-display">Topic Dominance Weighted</h4>
              
              <div className="space-y-4">
                {interests.map((it) => {
                  const isSelected = selectedInterest?.category === it.category;
                  return (
                    <div
                      key={it.category}
                      id={`interest-row-${it.category.replace(/\s+/g, '-').toLowerCase()}`}
                      onClick={() => setSelectedInterest(it)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        isSelected 
                          ? isDarkMode ? "bg-cyan-500/10 border-cyan-500/40 text-white" : "bg-cyan-50 border-cyan-200 text-cyan-900"
                          : isDarkMode ? "bg-slate-900/40 border-slate-800/60 hover:border-slate-700" : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold">{it.category}</span>
                        <span className="text-[10px] font-mono text-cyan-400 font-bold">{it.weight}% Weight</span>
                      </div>

                      {/* ProgressBar */}
                      <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-cyan-500 transition-all duration-500" 
                          style={{ width: `${it.weight}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Node Insights & Recommendations (Span 7) */}
          <div className="lg:col-span-7">
            {selectedInterest ? (
              <div className={`p-6 rounded-2xl border flex flex-col justify-between shadow-sm h-full ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
                
                {/* Topic info and Mind Map subtopics */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-cyan-400 ai-pulse-glow" />
                    <span className="text-[9px] font-bold font-mono uppercase tracking-widest text-slate-400">Concept Map Analysis</span>
                  </div>
                  <h3 className="text-base font-bold font-display">{selectedInterest.category}</h3>
                  
                  {/* Concept mind-map subtopics */}
                  <div className="mt-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-2">Extracted Concept Nodes</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedInterest.subtopics?.map((sub) => (
                        <span 
                          key={sub}
                          className={`text-xs px-2.5 py-1 rounded-full border ${isDarkMode ? "bg-slate-950 border-slate-800 text-cyan-400" : "bg-slate-50 border-slate-200 text-cyan-600"}`}
                        >
                          {sub}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* AI Action Recommendations */}
                <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-850">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5 mb-3">
                    <Zap className="w-4 h-4 text-amber-400" />
                    AI Recommended Activities
                  </span>

                  <div className="space-y-2.5">
                    {selectedInterest.recommendedActions?.map((act, index) => (
                      <div 
                        key={index}
                        className={`p-3 rounded-lg border text-xs flex items-center justify-between gap-3 ${isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"}`}
                      >
                        <p className="font-medium leading-relaxed">{act}</p>
                        <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            ) : (
              <div className={`p-6 rounded-2xl border text-center flex flex-col items-center justify-center h-full ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
                <p className="text-xs text-slate-400">Select an interest profile node from the left dominance weight list.</p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
