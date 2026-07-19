import { useEffect, useState } from "react";
import { Cpu, LogOut, Sun, Moon, Goal, Terminal } from "lucide-react";
import { motion } from "motion/react";

interface HeaderProps {
  displayName: string;
  onLogout: () => void;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  activeGoalsCount: number;
}

export default function Header({ displayName, onLogout, isDarkMode, onToggleTheme, activeGoalsCount }: HeaderProps) {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header 
      id="main-header"
      className={`h-16 px-6 border-b flex items-center justify-between relative backdrop-blur-md transition-colors duration-300 ${isDarkMode ? "bg-[#0b101f]/75 border-slate-800/80 text-white" : "bg-white/80 border-slate-200 text-slate-800"}`}
    >
      {/* Brand & AI Pulse HUD */}
      <div className="flex items-center gap-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center border shadow-sm ${isDarkMode ? "bg-cyan-900/30 border-cyan-500/30 text-cyan-400" : "bg-cyan-50 border-cyan-200 text-cyan-600"}`}>
          <Cpu className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display font-bold tracking-tight text-lg">LifeOS AI</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
          </div>
          <p className="text-[9px] uppercase tracking-widest font-mono text-slate-400">Digital Layer v1.0.4</p>
        </div>
      </div>

      {/* Clock & Core Metrics */}
      <div className="hidden md:flex items-center gap-6">
        {/* System Time */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md font-mono text-xs border border-transparent select-none bg-slate-900/10 dark:bg-slate-900/30">
          <Terminal className="w-3.5 h-3.5 text-cyan-400" />
          <span className="text-slate-400 font-medium">SYS_TIME:</span>
          <span className="text-cyan-400 font-bold">{currentTime}</span>
        </div>

        {/* Goals Metric */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs border border-transparent bg-slate-900/10 dark:bg-slate-900/30">
          <Goal className="w-3.5 h-3.5 text-purple-400" />
          <span className="text-slate-400 font-medium">STRATEGIC_GOALS:</span>
          <span className="text-purple-400 font-bold">{activeGoalsCount} ACTIVE</span>
        </div>
      </div>

      {/* User Commands */}
      <div className="flex items-center gap-4">
        <div className="text-right">
          <span className="text-xs text-slate-400 block">Operator logged:</span>
          <span className="text-xs font-semibold font-display">{displayName}</span>
        </div>

        {/* Theme Toggler */}
        <button
          id="theme-toggle"
          onClick={onToggleTheme}
          className={`p-2 rounded-lg border transition-all cursor-pointer ${isDarkMode ? "bg-slate-900/40 border-slate-800 hover:border-slate-700 text-yellow-400" : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-600"}`}
          title="Toggle system spectrum"
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Logout */}
        <button
          id="logout-btn"
          onClick={onLogout}
          className={`p-2 rounded-lg border transition-all hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer ${isDarkMode ? "bg-slate-900/40 border-slate-800 hover:border-rose-500/30 text-slate-400" : "bg-slate-50 border-slate-200 hover:bg-slate-100 text-slate-500"}`}
          title="Sever active uplink connection"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
