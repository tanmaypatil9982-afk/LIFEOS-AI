import { useState, FormEvent } from "react";
import { Plus, Check, Award, Flame, Calendar, Trash2 } from "lucide-react";
import { Habit } from "../types";
import { motion } from "motion/react";

interface HabitTrackerProps {
  habits: Habit[];
  isDarkMode: boolean;
  onAddHabit: (name: string, frequency: "daily" | "weekly") => void;
  onToggleHabitDate: (id: string, date: string) => void;
  onDeleteHabit: (id: string) => void;
}

export default function HabitTracker({
  habits,
  isDarkMode,
  onAddHabit,
  onToggleHabitDate,
  onDeleteHabit,
}: HabitTrackerProps) {
  const [habitName, setHabitName] = useState("");
  const [frequency, setFrequency] = useState<"daily" | "weekly">("daily");
  const [isCreating, setIsCreating] = useState(false);

  // Generate last 7 days strings YYYY-MM-DD for checking off
  const getLast7Days = () => {
    const dates = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split("T")[0]);
    }
    return dates;
  };

  const days = getLast7Days();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    onAddHabit(habitName.trim(), frequency);
    setHabitName("");
    setIsCreating(false);
  };

  const formatDayLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    const dayName = d.toLocaleDateString([], { weekday: "narrow" });
    const dayNum = d.getDate();
    return { dayName, dayNum };
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold font-display uppercase tracking-wider">Automatic Routine Habits</h3>
          <p className="text-xs text-slate-400">Lock down daily micro actions and streaks</p>
        </div>

        <button
          id="btn-add-habit-toggle"
          onClick={() => setIsCreating(!isCreating)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
            isCreating 
              ? "bg-slate-500 text-white hover:bg-slate-600"
              : isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"
          }`}
        >
          <Plus className="w-4 h-4" />
          {isCreating ? "Cancel" : "Establish Habit"}
        </button>
      </div>

      {/* Inline Creation Form */}
      {isCreating && (
        <motion.div
          id="create-habit-form-panel"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}
        >
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-end gap-4">
            <div className="flex-grow space-y-2">
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Habit Descriptor</label>
              <input
                id="inp-habit-name"
                type="text"
                required
                placeholder="e.g. 15 Minutes Quiet Meditation"
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400">Frequency</label>
              <select
                id="sel-habit-freq"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as any)}
                className={`px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>

            <button
              id="btn-create-habit-submit"
              type="submit"
              className={`px-5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400" : "bg-cyan-600 text-white hover:bg-cyan-700"}`}
            >
              Lock Habit
            </button>
          </form>
        </motion.div>
      )}

      {/* Habits Deck */}
      {habits.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <Calendar className="w-10 h-10 text-cyan-400 mx-auto mb-3" />
          <p className="text-xs text-slate-400">No recurring habits formulated yet. Stabilize routines to trigger streaks.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {habits.map((h) => (
            <motion.div
              key={h.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-5 rounded-2xl border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6 ${isDarkMode ? "bg-cyber-card-dark border-slate-800 hover:border-slate-700" : "bg-cyber-card-light border-slate-200 hover:border-slate-300"}`}
            >
              {/* Profile info & streak */}
              <div className="flex-grow space-y-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold font-display">{h.name}</h4>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold uppercase ${
                    h.frequency === "daily" 
                      ? isDarkMode ? "bg-cyan-950/40 text-cyan-400 border border-cyan-500/10" : "bg-cyan-50 text-cyan-600 border border-cyan-200"
                      : isDarkMode ? "bg-purple-950/40 text-purple-400 border border-purple-500/10" : "bg-purple-50 text-purple-600 border border-purple-200"
                  }`}>
                    {h.frequency}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-amber-500 font-mono">
                    <Flame className="w-4.5 h-4.5 animate-pulse text-amber-500" />
                    <span>STREAK: {h.streak} DAYS</span>
                  </div>

                  <div className="flex items-center gap-1 text-slate-400 text-[10px] font-mono">
                    <Award className="w-3.5 h-3.5 text-yellow-500" />
                    <span>TOTAL_CHECKS: {h.history.length}</span>
                  </div>
                </div>
              </div>

              {/* 7-Day History Grid Checkers */}
              <div className="flex items-center gap-3 self-end md:self-center">
                <div className="flex items-center gap-2 bg-slate-900/10 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                  {days.map((dateStr) => {
                    const { dayName, dayNum } = formatDayLabel(dateStr);
                    const isCompleted = h.history.includes(dateStr);

                    return (
                      <div key={dateStr} className="flex flex-col items-center">
                        <span className="text-[9px] uppercase font-bold text-slate-400 mb-1">{dayName}</span>
                        <button
                          id={`toggle-habit-${h.id}-${dateStr}`}
                          onClick={() => onToggleHabitDate(h.id, dateStr)}
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all border cursor-pointer ${
                            isCompleted
                              ? isDarkMode ? "bg-cyan-500 text-slate-950 border-cyan-400" : "bg-cyan-600 text-white border-cyan-500"
                              : isDarkMode ? "bg-slate-900 hover:bg-slate-850 border-slate-800 text-slate-600" : "bg-white hover:bg-slate-50 border-slate-200 text-slate-300"
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : <span className="text-[10px] font-mono">{dayNum}</span>}
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Delete Habit button */}
                <button
                  id={`delete-habit-${h.id}`}
                  onClick={() => onDeleteHabit(h.id)}
                  className="p-2 rounded-xl border border-transparent hover:border-slate-200 dark:hover:border-slate-800 text-slate-400 hover:text-rose-400 transition-all cursor-pointer bg-transparent"
                  title="Remove this habit"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </motion.div>
          ))}
        </div>
      )}

    </div>
  );
}
