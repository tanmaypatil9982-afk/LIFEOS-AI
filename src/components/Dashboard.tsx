import { useState, useRef, useEffect, FormEvent } from "react";
import { Sparkles, MessageSquare, Send, CheckSquare, Zap, Clock, Plus, Target, Brain, FileText } from "lucide-react";
import { Goal, Habit, Task, Note } from "../types";
import { motion } from "motion/react";

interface DashboardProps {
  displayName: string;
  goals: Goal[];
  habits: Habit[];
  tasks: Task[];
  notes: Note[];
  isDarkMode: boolean;
  onAddTask: (title: string, priority: "low" | "medium" | "high", category: string) => void;
  onAddNote: (title: string, content: string) => void;
  onToggleTask: (id: string, status: "pending" | "completed") => void;
}

export default function Dashboard({
  displayName,
  goals,
  habits,
  tasks,
  notes,
  isDarkMode,
  onAddTask,
  onAddNote,
  onToggleTask,
}: DashboardProps) {
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState<{ role: "user" | "ai"; content: string }[]>([
    { role: "ai", content: `System online. I am LifeOS AI, your proactive digital companion. Let's optimize your performance metrics today. What goal shall we prioritize?` },
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Quick inputs
  const [quickTaskText, setQuickTaskText] = useState("");
  const [quickNoteTitle, setQuickNoteTitle] = useState("");
  const [quickNoteContent, setQuickNoteContent] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleAskAI = async (e: FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setChatHistory((prev) => [...prev, { role: "user", content: userMsg }]);
    setIsChatLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", content: userMsg }],
          goals,
          habits,
          tasks,
          notes,
          interests: [],
        }),
      });

      if (!response.ok) {
        throw new Error("Uplink failed. Ensure your server is active.");
      }

      const data = await response.json();
      setChatHistory((prev) => [...prev, { role: "ai", content: data.reply }]);
    } catch (err: any) {
      console.error(err);
      setChatHistory((prev) => [
        ...prev,
        { role: "ai", content: `❌ UPLINK_ERROR: AI failed to process query. ${err.message || "Please verify your Gemini API key in secrets."}` },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const submitQuickTask = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTaskText.trim()) return;
    onAddTask(quickTaskText, "medium", "General");
    setQuickTaskText("");
  };

  const submitQuickNote = (e: FormEvent) => {
    e.preventDefault();
    if (!quickNoteTitle.trim() || !quickNoteContent.trim()) return;
    onAddNote(quickNoteTitle, quickNoteContent);
    setQuickNoteTitle("");
    setQuickNoteContent("");
  };

  // Compute metrics
  const completedTodayTasks = tasks.filter((t) => t.status === "completed").length;
  const activeHabitsCount = habits.length;
  const goalsInProgressCount = goals.filter((g) => g.status === "active").length;

  // Next Best Action logic: Find highest priority high-importance pending task, or recommend reviewing goals
  const pendingTasks = tasks.filter((t) => t.status === "pending");
  const highPriorityTask = pendingTasks.find((t) => t.priority === "high") || pendingTasks[0];

  return (
    <div className="space-y-6">
      
      {/* Banner / Welcome Greeting */}
      <motion.div 
        id="welcome-banner"
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-6 rounded-2xl relative overflow-hidden border shadow-sm ${isDarkMode ? "bg-gradient-to-r from-slate-900 via-[#111827] to-[#121b2d] border-slate-800" : "bg-gradient-to-r from-cyan-50 via-sky-50 to-indigo-50 border-cyan-100/60"}`}
      >
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Brain className={`w-32 h-32 ${isDarkMode ? "text-cyan-400" : "text-cyan-600"}`} />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="w-4 h-4 text-cyan-400 ai-pulse-glow" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-cyan-500 font-mono">SYSTEM_ONLINE // COMPANION_ACTIVE</span>
          </div>
          <h2 className="text-2xl font-bold font-display tracking-tight">
            Greetings, Operator <span className={isDarkMode ? "text-cyan-400" : "text-cyan-600"}>{displayName}</span>
          </h2>
          <p className={`text-xs mt-1 max-w-xl leading-relaxed ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            Welcome to your unified operating system. Today is a great opportunity to align daily activities with your long-term goals. Your AI layer has analyzed 
            your task logs and notes to curate actionable feedback below.
          </p>
        </div>
      </motion.div>

      {/* Main Grid: Bento Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: AI Uplink Dialogue (Span 7) */}
        <div className="lg:col-span-7 space-y-6 flex flex-col h-[520px]">
          <div className={`p-5 rounded-2xl border flex flex-col flex-grow shadow-sm overflow-hidden ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
            
            {/* Header */}
            <div className="flex items-center justify-between border-b pb-3 mb-3 border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold font-display uppercase tracking-wider">Ask LifeOS AI Anything</h3>
              </div>
              <span className="text-[9px] font-mono text-slate-400 uppercase">Interactive Context Proxy</span>
            </div>

            {/* Chat Body */}
            <div className="flex-grow overflow-y-auto space-y-3 pr-2 mb-3 max-h-[360px]">
              {chatHistory.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                    msg.role === "user" 
                      ? isDarkMode ? "bg-cyan-500 text-[#0a0f1d] font-medium" : "bg-cyan-600 text-white font-medium" 
                      : isDarkMode ? "bg-slate-900/80 text-slate-200 border border-slate-800" : "bg-slate-100 text-slate-800 border border-slate-200/60"
                  }`}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className={`rounded-xl p-3 text-xs flex items-center gap-2 border ${isDarkMode ? "bg-slate-900/80 text-slate-400 border-slate-800" : "bg-slate-100 text-slate-500 border-slate-200"}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce"></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]"></span>
                    <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]"></span>
                    <span>AI analyzing context...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input */}
            <form onSubmit={handleAskAI} className="flex gap-2">
              <input
                id="ask-ai-input"
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about goals, request advice, or draft a plan..."
                className={`flex-grow px-3 py-2 rounded-lg text-xs outline-none border transition-all ${isDarkMode ? "bg-slate-950 border-slate-800 focus:border-cyan-500 text-white" : "bg-slate-50 border-slate-200 focus:border-cyan-600 text-slate-800"}`}
              />
              <button
                id="ask-ai-submit"
                type="submit"
                className={`p-2 rounded-lg transition-all flex items-center justify-center cursor-pointer ${isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-slate-950" : "bg-cyan-600 hover:bg-cyan-700 text-white"}`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Key HUD & Quick Actions (Span 5) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
          
          {/* Next Best Action Card */}
          <div className={`p-5 rounded-2xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-amber-400" />
              <h4 className="text-xs font-bold font-display uppercase tracking-widest text-slate-400">Next Recommended Action</h4>
            </div>
            
            {highPriorityTask ? (
              <div className={`p-4 rounded-xl border flex items-start gap-3 ${isDarkMode ? "bg-slate-900/60 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDarkMode ? "bg-amber-500/10 text-amber-400" : "bg-amber-50 text-amber-600"}`}>
                  <Clock className="w-4.5 h-4.5" />
                </div>
                <div className="flex-grow">
                  <span className="text-[10px] font-bold font-mono text-amber-500 uppercase tracking-widest">{highPriorityTask.priority} PRIORITY TASK</span>
                  <h5 className="text-xs font-semibold mt-0.5">{highPriorityTask.title}</h5>
                  <p className="text-[10px] text-slate-400 mt-1">Due Date: {highPriorityTask.deadline || "Today"}</p>
                  
                  <button
                    id={`toggle-dash-task-${highPriorityTask.id}`}
                    onClick={() => onToggleTask(highPriorityTask.id, "completed")}
                    className={`mt-2 px-3 py-1 rounded text-[10px] font-medium transition-all border cursor-pointer flex items-center gap-1 ${isDarkMode ? "border-cyan-500/30 text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/50" : "border-cyan-200 text-cyan-600 bg-cyan-50 hover:bg-cyan-100"}`}
                  >
                    <CheckSquare className="w-3 h-3" />
                    Mark Done
                  </button>
                </div>
              </div>
            ) : (
              <div className={`p-4 rounded-xl border flex items-center justify-center text-center ${isDarkMode ? "bg-slate-900/40 border-slate-800" : "bg-slate-50 border-slate-200"}`}>
                <p className="text-xs text-slate-400">🚀 Excellent. All active priority tasks are fully handled. Create a new task or review your strategic goals.</p>
              </div>
            )}
          </div>

          {/* Quick HUD Indicators */}
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-3 rounded-xl border text-center shadow-sm ${isDarkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
              <CheckSquare className="w-4 h-4 mx-auto mb-1 text-cyan-500" />
              <span className="text-[10px] text-slate-400 uppercase block">Tasks Done</span>
              <span className="text-lg font-bold font-display">{completedTodayTasks}</span>
            </div>
            <div className={`p-3 rounded-xl border text-center shadow-sm ${isDarkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
              <Zap className="w-4 h-4 mx-auto mb-1 text-yellow-500" />
              <span className="text-[10px] text-slate-400 uppercase block">Habits Checked</span>
              <span className="text-lg font-bold font-display">{activeHabitsCount}</span>
            </div>
            <div className={`p-3 rounded-xl border text-center shadow-sm ${isDarkMode ? "bg-slate-900/60 border-slate-800/80" : "bg-slate-50 border-slate-200"}`}>
              <Target className="w-4 h-4 mx-auto mb-1 text-purple-500" />
              <span className="text-[10px] text-slate-400 uppercase block">Active Goals</span>
              <span className="text-lg font-bold font-display">{goalsInProgressCount}</span>
            </div>
          </div>

          {/* Quick Add Forms */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Quick Task */}
            <div className={`p-4 rounded-xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"><CheckSquare className="w-3.5 h-3.5 text-cyan-500" /> Quick Task</h4>
              <form onSubmit={submitQuickTask} className="space-y-2">
                <input
                  id="quick-task-input"
                  type="text"
                  placeholder="Review AI models..."
                  value={quickTaskText}
                  onChange={(e) => setQuickTaskText(e.target.value)}
                  className={`w-full px-2 py-1.5 text-xs rounded border outline-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-white focus:border-cyan-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-cyan-600"}`}
                />
                <button
                  id="quick-task-submit"
                  type="submit"
                  className={`w-full py-1 rounded text-[10px] font-medium transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-cyan-500 text-slate-950 font-semibold" : "bg-cyan-600 text-white"}`}
                >
                  <Plus className="w-3 h-3" /> Add Task
                </button>
              </form>
            </div>

            {/* Quick Note */}
            <div className={`p-4 rounded-xl border shadow-sm ${isDarkMode ? "bg-cyber-card-dark border-slate-800" : "bg-cyber-card-light border-slate-200"}`}>
              <h4 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-purple-500" /> Quick Note</h4>
              <form onSubmit={submitQuickNote} className="space-y-2">
                <input
                  id="quick-note-title"
                  type="text"
                  placeholder="Note Title"
                  value={quickNoteTitle}
                  onChange={(e) => setQuickNoteTitle(e.target.value)}
                  className={`w-full px-2 py-1.5 text-xs rounded border outline-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-white focus:border-purple-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-600"}`}
                />
                <textarea
                  id="quick-note-content"
                  placeholder="Jot ideas..."
                  value={quickNoteContent}
                  onChange={(e) => setQuickNoteContent(e.target.value)}
                  rows={1}
                  className={`w-full px-2 py-1.5 text-xs rounded border outline-none resize-none ${isDarkMode ? "bg-slate-950 border-slate-800 text-white focus:border-purple-500" : "bg-slate-50 border-slate-200 text-slate-800 focus:border-purple-600"}`}
                />
                <button
                  id="quick-note-submit"
                  type="submit"
                  className={`w-full py-1 rounded text-[10px] font-medium transition-all flex items-center justify-center gap-1 cursor-pointer ${isDarkMode ? "bg-purple-500 text-white" : "bg-purple-600 text-white"}`}
                >
                  <Plus className="w-3 h-3" /> Add Note
                </button>
              </form>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
