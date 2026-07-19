import { useState, FormEvent } from "react";
import { Plus, CheckCircle, Circle, Trash2, Calendar, AlertCircle, Filter } from "lucide-react";
import { Task } from "../types";
import { motion } from "motion/react";

interface TaskManagerProps {
  tasks: Task[];
  isDarkMode: boolean;
  onAddTask: (title: string, priority: "low" | "medium" | "high", category: string, deadline: string) => void;
  onToggleTask: (id: string, status: "pending" | "completed") => void;
  onDeleteTask: (id: string) => void;
}

export default function TaskManager({
  tasks,
  isDarkMode,
  onAddTask,
  onToggleTask,
  onDeleteTask,
}: TaskManagerProps) {
  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [category, setCategory] = useState("General");
  const [deadline, setDeadline] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [filterPriority, setFilterPriority] = useState<"all" | "high" | "medium" | "low">("all");
  const [filterCategory, setFilterCategory] = useState("all");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;
    onAddTask(title.trim(), priority, category.trim(), deadline);
    setTitle("");
    setCategory("General");
    setDeadline("");
    setIsCreating(false);
  };

  // Find unique categories for filter
  const uniqueCategories = Array.from(new Set(tasks.map((t) => t.category || "General")));

  // Filter tasks
  const filteredTasks = tasks.filter((t) => {
    const matchesPriority = filterPriority === "all" || t.priority === filterPriority;
    const matchesCategory = filterCategory === "all" || t.category === filterCategory;
    return matchesPriority && matchesCategory;
  });

  return (
    <div className="space-y-6">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold font-display uppercase tracking-wider">Dynamic Tasks & Deadlines</h3>
          <p className="text-xs text-slate-400">Handle active tasks backlog and deadlines</p>
        </div>

        <button
          id="btn-add-task-toggle"
          onClick={() => setIsCreating(!isCreating)}
          className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
            isCreating 
              ? "bg-slate-500 text-white hover:bg-slate-600"
              : isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.3)]" : "bg-cyan-600 hover:bg-cyan-700 text-white shadow-md"
          }`}
        >
          <Plus className="w-4 h-4" />
          {isCreating ? "Cancel" : "Add Task Item"}
        </button>
      </div>

      {/* Quick Filters Panel */}
      <div className={`p-4 rounded-xl border flex flex-wrap items-center gap-4 ${isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>Filter Logs:</span>
        </div>

        {/* Priority Filter */}
        <select
          id="filter-task-priority"
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value as any)}
          className={`px-2.5 py-1 text-xs rounded border outline-none cursor-pointer ${isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`}
        >
          <option value="all">All Priorities</option>
          <option value="high">🔥 High</option>
          <option value="medium">⚡ Medium</option>
          <option value="low">🌱 Low</option>
        </select>

        {/* Category Filter */}
        <select
          id="filter-task-category"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className={`px-2.5 py-1 text-xs rounded border outline-none cursor-pointer ${isDarkMode ? "bg-slate-950 border-slate-800 text-white" : "bg-white border-slate-200 text-slate-800"}`}
        >
          <option value="all">All Categories</option>
          {uniqueCategories.map((cat) => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Creation Form Modal */}
      {isCreating && (
        <motion.div
          id="create-task-form-panel"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}
        >
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Task Title</label>
                <input
                  id="inp-task-title"
                  type="text"
                  required
                  placeholder="e.g. Audit API routes security logs"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Priority</label>
                  <select
                    id="inp-task-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Category</label>
                  <input
                    id="inp-task-category"
                    type="text"
                    placeholder="Work, Health, Personal..."
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <label className="block text-[10px] uppercase tracking-wider font-semibold text-slate-400 mb-1">Target Deadline</label>
                <input
                  id="inp-task-deadline"
                  type="date"
                  required
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className={`w-full px-3 py-2 rounded text-xs outline-none border ${isDarkMode ? "bg-slate-900 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                />
              </div>

              <button
                id="btn-create-task-submit"
                type="submit"
                className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950 font-semibold" : "bg-cyan-600 text-white"}`}
              >
                Assemble Task Item
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {/* Tasks List */}
      {filteredTasks.length === 0 ? (
        <div className={`p-8 rounded-2xl border text-center shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
          <CheckCircle className="w-10 h-10 text-cyan-400 mx-auto mb-3 animate-pulse" />
          <p className="text-xs text-slate-400">All task buffers are clear. Relax, or append a task.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((t) => {
            const isHighPriority = t.priority === "high";
            const isCompleted = t.status === "completed";

            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-all shadow-sm ${
                  isCompleted
                    ? isDarkMode ? "bg-slate-950/40 border-slate-900 opacity-60" : "bg-slate-100/60 border-slate-100 opacity-60"
                    : isDarkMode ? "bg-cyber-card-dark border-slate-800 hover:border-slate-700" : "bg-cyber-card-light border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Circle Check */}
                  <button
                    id={`toggle-task-btn-${t.id}`}
                    onClick={() => onToggleTask(t.id, isCompleted ? "pending" : "completed")}
                    className="text-cyan-500 hover:scale-110 transition-transform cursor-pointer bg-transparent border-0"
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <Circle className={`w-5 h-5 ${isHighPriority ? "text-rose-400" : "text-slate-400"}`} />
                    )}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-semibold uppercase ${
                        t.priority === "high" 
                          ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                          : t.priority === "medium"
                          ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                          : "bg-slate-500/10 text-slate-400 border border-slate-500/20"
                      }`}>
                        {t.priority}
                      </span>

                      {t.category && (
                        <span className="text-[10px] text-slate-400 font-medium capitalize bg-slate-900/10 dark:bg-slate-950 px-2 py-0.5 rounded-md">
                          {t.category}
                        </span>
                      )}
                    </div>

                    <p className={`text-xs mt-1.5 font-medium ${isCompleted ? "line-through text-slate-400" : ""}`}>
                      {t.title}
                    </p>
                  </div>
                </div>

                {/* Right Panel: Deadline & Trash */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>DUE_DATE: {t.deadline}</span>
                  </div>

                  <button
                    id={`delete-task-btn-${t.id}`}
                    onClick={() => onDeleteTask(t.id)}
                    className="text-slate-400 hover:text-rose-400 p-1.5 transition-colors cursor-pointer bg-transparent border-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

    </div>
  );
}
