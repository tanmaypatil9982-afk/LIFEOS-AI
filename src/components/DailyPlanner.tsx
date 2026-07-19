import { useState, FormEvent } from "react";
import { Sparkles, Calendar, Plus, CheckSquare, Square, Trash2, Clock } from "lucide-react";
import { ActionPlan, Goal, Habit, Task } from "../types";
import { motion } from "motion/react";

interface DailyPlannerProps {
  actionPlans: ActionPlan[];
  goals: Goal[];
  habits: Habit[];
  tasks: Task[];
  isDarkMode: boolean;
  onSavePlan: (plan: ActionPlan) => void;
}

export default function DailyPlanner({ actionPlans, goals, habits, tasks, isDarkMode, onSavePlan }: DailyPlannerProps) {
  const todayDate = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(todayDate);
  const [isLoading, setIsLoading] = useState(false);
  const [customActionTitle, setCustomActionTitle] = useState("");
  const [customActionSlot, setCustomActionSlot] = useState("09:00 AM");

  // Retrieve existing plan or create an empty local buffer
  const activePlan = actionPlans.find((p) => p.date === selectedDate);

  const generateAIPlan = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goals, habits, tasks, date: selectedDate }),
      });

      if (!response.ok) {
        let errMsg = "Unable to contact planner engine.";
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      const generated = await response.json();
      
      const newPlan: ActionPlan = {
        id: selectedDate,
        userId: "active_user",
        date: selectedDate,
        focusText: generated.focusText || "Synchronize goals with persistent minor actions.",
        actions: (generated.actions || []).map((a: any, idx: number) => ({
          id: `ai-${Date.now()}-${idx}`,
          title: a.title,
          completed: false,
          timeSlot: a.timeSlot || "10:00 AM",
          category: a.category || "General",
        })),
        completed: false,
        createdAt: new Date().toISOString(),
      };

      onSavePlan(newPlan);
    } catch (error: any) {
      console.error(error);
      alert(`Failed to synthesize plan: ${error.message || error}`);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleAction = (actionId: string) => {
    if (!activePlan) return;
    const updatedActions = activePlan.actions.map((act) => {
      if (act.id === actionId) {
        return { ...act, completed: !act.completed };
      }
      return act;
    });

    const isAllCompleted = updatedActions.every((a) => a.completed);

    onSavePlan({
      ...activePlan,
      actions: updatedActions,
      completed: isAllCompleted,
    });
  };

  const addCustomAction = (e: FormEvent) => {
    e.preventDefault();
    if (!customActionTitle.trim()) return;

    const basePlan: ActionPlan = activePlan || {
      id: selectedDate,
      userId: "active_user",
      date: selectedDate,
      focusText: "Manually customized action itinerary.",
      actions: [],
      completed: false,
      createdAt: new Date().toISOString(),
    };

    const newAction = {
      id: `custom-${Date.now()}`,
      title: customActionTitle.trim(),
      completed: false,
      timeSlot: customActionSlot,
      category: "Personal",
    };

    const updatedPlan: ActionPlan = {
      ...basePlan,
      actions: [...basePlan.actions, newAction],
      completed: false,
    };

    onSavePlan(updatedPlan);
    setCustomActionTitle("");
  };

  const deleteAction = (actionId: string) => {
    if (!activePlan) return;
    const updatedActions = activePlan.actions.filter((a) => a.id !== actionId);
    onSavePlan({
      ...activePlan,
      actions: updatedActions,
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Date and Generation bar */}
      <div className={`p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-cyan-400" />
          <div>
            <h3 className="text-sm font-semibold font-display">Itinerary Date Picker</h3>
            <p className="text-[10px] text-slate-400">Schedule daily agenda steps</p>
          </div>
          <input
            id="picker-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className={`ml-2 px-2 py-1 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white" : "bg-slate-50 border-slate-200 text-slate-800"}`}
          />
        </div>

        <button
          id="btn-ai-generate-plan"
          onClick={generateAIPlan}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg text-xs font-semibold font-display tracking-wide transition-all flex items-center gap-2 cursor-pointer ${isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"} disabled:opacity-50`}
        >
          <Sparkles className="w-4 h-4" />
          {isLoading ? "Synthesizing Daily Blueprint..." : "Generate AI Daily Blueprint"}
        </button>
      </div>

      {activePlan ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Main List Area (Span 8) */}
          <div className="lg:col-span-8 space-y-4">
            
            {/* Focus Statement Card */}
            <div className={`p-4 rounded-xl border relative overflow-hidden ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-cyan-50/40 border-cyan-100"}`}>
              <span className="text-[9px] font-bold font-mono uppercase text-cyan-500 block mb-1">AI Daily Focus Matrix</span>
              <p className="text-sm font-medium italic tracking-tight">{activePlan.focusText}</p>
            </div>

            {/* Actions Itinerary Grid */}
            <div className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4 font-display">Target Hourly Slots</h4>
              
              {activePlan.actions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-xs text-slate-400">No events structured yet. Ask the AI model or append below.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activePlan.actions.map((act) => (
                    <motion.div
                      key={act.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      className={`p-3 rounded-lg border flex items-center justify-between transition-all ${
                        act.completed 
                          ? isDarkMode ? "bg-slate-950/40 border-slate-900 opacity-60" : "bg-slate-100/60 border-slate-100 opacity-60"
                          : isDarkMode ? "bg-slate-900/40 border-slate-800/60 hover:border-slate-700" : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <button
                          id={`check-action-${act.id}`}
                          onClick={() => toggleAction(act.id)}
                          className="text-cyan-500 hover:scale-110 transition-transform cursor-pointer bg-transparent border-none"
                        >
                          {act.completed ? (
                            <CheckSquare className="w-5 h-5" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-400" />
                          )}
                        </button>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold font-mono text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/10">
                              {act.timeSlot}
                            </span>
                            {act.category && (
                              <span className="text-[10px] text-slate-400 capitalize">{act.category}</span>
                            )}
                          </div>
                          <p className={`text-xs mt-1 font-medium ${act.completed ? "line-through text-slate-400" : ""}`}>
                            {act.title}
                          </p>
                        </div>
                      </div>

                      <button
                        id={`delete-action-${act.id}`}
                        onClick={() => deleteAction(act.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 transition-colors cursor-pointer bg-transparent border-none"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

          </div>

          {/* Quick Custom Event Injector (Span 4) */}
          <div className="lg:col-span-4">
            <div className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5"><Plus className="w-4 h-4 text-cyan-400" /> Append Event Step</h4>
              
              <form onSubmit={addCustomAction} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Title</label>
                  <input
                    id="inp-action-title"
                    type="text"
                    required
                    placeholder="e.g. Read Whitepaper"
                    value={customActionTitle}
                    onChange={(e) => setCustomActionTitle(e.target.value)}
                    className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Time Slot</label>
                  <select
                    id="sel-action-slot"
                    value={customActionSlot}
                    onChange={(e) => setCustomActionSlot(e.target.value)}
                    className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                  >
                    <option value="07:00 AM">07:00 AM</option>
                    <option value="08:00 AM">08:00 AM</option>
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                    <option value="07:00 PM">07:00 PM</option>
                    <option value="08:00 PM">08:00 PM</option>
                  </select>
                </div>

                <button
                  id="btn-add-action-step"
                  type="submit"
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950 font-semibold" : "bg-cyan-600 text-white"}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Append Event Step
                </button>
              </form>
            </div>
          </div>

        </div>
      ) : (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <div className="max-w-md mx-auto py-8">
            <Sparkles className="w-12 h-12 text-cyan-400 mx-auto mb-4 ai-pulse-glow" />
            <h4 className="text-base font-bold font-display tracking-tight">No Active Blueprint Exists for this date</h4>
            <p className="text-xs text-slate-400 mt-2">
              LifeOS AI can actively process your active habits, strategic milestones, and backlogged tasks to compile a beautifully optimized day.
            </p>
            <button
              id="btn-trigger-ai-plan-empty"
              onClick={generateAIPlan}
              disabled={isLoading}
              className={`mt-4 px-5 py-2.5 mx-auto rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950" : "bg-cyan-600 hover:bg-cyan-700 text-white"}`}
            >
              <Sparkles className="w-4 h-4" />
              {isLoading ? "Structuring daily blueprint..." : "Generate AI Daily Itinerary"}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
