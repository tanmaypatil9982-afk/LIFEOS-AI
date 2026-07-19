import { useState, FormEvent } from "react";
import { Plus, Target, Check, Trash2, Sliders, Calendar } from "lucide-react";
import { Goal } from "../types";
import { motion } from "motion/react";

interface GoalsTrackerProps {
  goals: Goal[];
  isDarkMode: boolean;
  onAddGoal: (title: string, description: string, targetDate: string) => void;
  onUpdateGoalProgress: (id: string, progress: number) => void;
  onUpdateGoalStatus: (id: string, status: "active" | "completed" | "paused") => void;
  onDeleteGoal: (id: string) => void;
}

export default function GoalsTracker({
  goals,
  isDarkMode,
  onAddGoal,
  onUpdateGoalProgress,
  onUpdateGoalStatus,
  onDeleteGoal,
}: GoalsTrackerProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !targetDate) return;
    onAddGoal(title.trim(), description.trim(), targetDate);
    setTitle("");
    setDescription("");
    setTargetDate("");
    setIsCreating(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Strategic Header and Action bar */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-display uppercase tracking-wider">Strategic Milestones</h3>
          <p className="text-xs text-slate-400">Map and update multi-month objectives</p>
        </div>

        <button
          id="btn-add-goal-toggle"
          onClick={() => setIsCreating(!isCreating)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
            isCreating 
              ? "bg-slate-500 text-white hover:bg-slate-600"
              : isDarkMode ? "bg-purple-600 hover:bg-purple-500 text-white shadow-[0_0_12px_rgba(168,85,247,0.3)]" : "bg-purple-600 hover:bg-purple-700 text-white shadow-md"
          }`}
        >
          <Plus className="w-4 h-4" />
          {isCreating ? "Cancel" : "Add Goal Milestone"}
        </button>
      </div>

      {/* Creation Modal / Inline Form */}
      {isCreating && (
        <motion.div
          id="create-goal-form-panel"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}
        >
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Goal Title</label>
                <input
                  id="inp-goal-title"
                  type="text"
                  required
                  placeholder="e.g. Master TensorFlow Modeling"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-purple-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-600"}`}
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Milestone Description</label>
                <textarea
                  id="inp-goal-desc"
                  placeholder="What key results measure this goal's achievement?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-purple-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-600"}`}
                />
              </div>
            </div>

            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Target Completion Date</label>
                <input
                  id="inp-goal-date"
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-purple-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-600"}`}
                />
              </div>

              <button
                id="btn-create-goal-submit"
                type="submit"
                className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-purple-600 text-white hover:bg-purple-500" : "bg-purple-600 text-white hover:bg-purple-700"}`}
              >
                <Target className="w-4 h-4" /> Initialize Milestone
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Goals Milestones Grid */}
      {goals.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <Target className="w-10 h-10 text-purple-400 mx-auto mb-3" />
          <p className="text-xs text-slate-400">No strategic milestones formulated yet. Add a goal to anchor daily actions.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((g) => (
            <motion.div
              key={g.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`p-5 rounded-2xl border relative overflow-hidden shadow-sm flex flex-col justify-between ${
                g.status === "completed" 
                  ? isDarkMode ? "bg-slate-950/40 border-slate-900 opacity-70" : "bg-slate-100/60 border-slate-100 opacity-70"
                  : isDarkMode ? "bg-cyber-card-dark border-slate-800 hover:border-purple-500/30" : "bg-cyber-card-light border-slate-200 hover:border-purple-300"
              }`}
            >
              {/* Card top details */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center border ${
                      g.status === "completed" 
                        ? isDarkMode ? "bg-emerald-950/30 border-emerald-500/20 text-emerald-400" : "bg-emerald-50 border-emerald-100 text-emerald-600"
                        : isDarkMode ? "bg-purple-950/30 border-purple-500/20 text-purple-400" : "bg-purple-50 border-purple-100 text-purple-600"
                    }`}>
                      <Target className="w-4.5 h-4.5" />
                    </div>
                    <span className="text-[9px] font-bold font-mono tracking-wider uppercase text-slate-400">Strategic Goal</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <select
                      id={`status-goal-${g.id}`}
                      value={g.status}
                      onChange={(e) => onUpdateGoalStatus(g.id, e.target.value as any)}
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-1 rounded bg-slate-900/10 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:outline-none cursor-pointer`}
                    >
                      <option value="active">Active</option>
                      <option value="completed">Completed</option>
                      <option value="paused">Paused</option>
                    </select>

                    <button
                      id={`delete-goal-${g.id}`}
                      onClick={() => onDeleteGoal(g.id)}
                      className="text-slate-400 hover:text-rose-400 p-1.5 transition-colors cursor-pointer bg-transparent border-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h4 className={`text-sm font-bold font-display ${g.status === "completed" ? "line-through text-slate-400" : ""}`}>{g.title}</h4>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{g.description || "No supplemental descriptions."}</p>
              </div>

              {/* Progress HUD segment */}
              <div className="mt-5 space-y-2">
                <div className="flex items-center justify-between text-[10px] font-semibold text-slate-400 font-mono">
                  <span className="flex items-center gap-1 uppercase"><Sliders className="w-3.5 h-3.5" /> Complete_Rate</span>
                  <span className="text-cyan-400">{g.progress}%</span>
                </div>

                <div className="flex items-center gap-3">
                  {/* Slider or Progress bar */}
                  <input
                    id={`slider-goal-${g.id}`}
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={g.progress}
                    disabled={g.status === "completed"}
                    onChange={(e) => onUpdateGoalProgress(g.id, parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  />
                  {g.progress === 100 && g.status !== "completed" && (
                    <button
                      id={`complete-btn-goal-${g.id}`}
                      onClick={() => onUpdateGoalStatus(g.id, "completed")}
                      className="px-2 py-1 rounded bg-emerald-500 text-white text-[10px] font-bold cursor-pointer flex items-center gap-0.5"
                    >
                      <Check className="w-3 h-3" /> Complete
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-400 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>TARGET_DATE:</span>
                  <span className="text-slate-200 font-bold">{g.targetDate || "N/A"}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

    </div>
  );
}
