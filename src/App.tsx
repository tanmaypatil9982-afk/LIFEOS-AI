import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  deleteDoc, 
  onSnapshot, 
  query,
  orderBy
} from "firebase/firestore";
import { auth, db, validateFirestoreConnection } from "./lib/firebase";
import { 
  Goal, 
  ActionPlan, 
  Habit, 
  Task, 
  Note, 
  LearnedInterest, 
  ProductivityReport 
} from "./types";

// Import UI Screens
import AuthScreen from "./components/AuthScreen";
import Header from "./components/Header";
import Dashboard from "./components/Dashboard";
import DailyPlanner from "./components/DailyPlanner";
import GoalsTracker from "./components/GoalsTracker";
import HabitTracker from "./components/HabitTracker";
import TaskManager from "./components/TaskManager";
import NotesManager from "./components/NotesManager";
import InterestLearner from "./components/InterestLearner";
import ProductivityReports from "./components/ProductivityReports";

// Lucide Icons for Left rail navigation
import { 
  LayoutDashboard, 
  Calendar, 
  Target, 
  RefreshCw, 
  CheckSquare, 
  FileText, 
  Brain, 
  BarChart2, 
  Terminal 
} from "lucide-react";

// Vercel Speed Insights
import { SpeedInsights } from "@vercel/speed-insights/react";

export default function App() {
  const [user, setUser] = useState<{ uid: string; displayName: string; email: string; isGuest: boolean } | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"dashboard" | "planner" | "goals" | "habits" | "tasks" | "notes" | "interests" | "reports">("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(true);

  // Firestore Core Data States
  const [goals, setGoals] = useState<Goal[]>([]);
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [interests, setInterests] = useState<LearnedInterest[]>([]);
  const [reports, setReports] = useState<ProductivityReport[]>([]);

  // Validate database connection health on boot
  useEffect(() => {
    validateFirestoreConnection();
  }, []);

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setIsAuthLoading(true);
      if (firebaseUser) {
        // Retrieve custom user configuration from Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        let displayName = firebaseUser.displayName || "Navigator";
        let email = firebaseUser.email || "guest_lifeos@example.com";
        let userInterests: string[] = [];

        try {
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            const data = userDoc.data();
            displayName = data.displayName || displayName;
            email = data.email || email;
            setIsDarkMode(data.theme === "dark");
          } else {
            // First time initialization
            await setDoc(userDocRef, {
              userId: firebaseUser.uid,
              email,
              displayName,
              interests: ["Biohacking", "Stoicism", "Artificial Intelligence"],
              theme: "dark",
              createdAt: new Date().toISOString()
            });
          }
        } catch (err) {
          console.error("Error synchronizing profile configurations", err);
        }

        setUser({
          uid: firebaseUser.uid,
          displayName,
          email,
          isGuest: firebaseUser.isAnonymous
        });
      } else {
        setUser(null);
      }
      setIsAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Firestore Real-time Collections Sync Hook
  useEffect(() => {
    if (!user) return;

    const uid = user.uid;

    // 1. Sync Goals
    const qGoals = query(collection(db, "users", uid, "goals"), orderBy("createdAt", "desc"));
    const unsubGoals = onSnapshot(qGoals, (snapshot) => {
      const list: Goal[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as Goal));
      setGoals(list);
    }, (err) => console.error("Goals sync failed", err));

    // 2. Sync Daily Action Plans
    const qPlans = query(collection(db, "users", uid, "action_plans"), orderBy("createdAt", "desc"));
    const unsubPlans = onSnapshot(qPlans, (snapshot) => {
      const list: ActionPlan[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as ActionPlan));
      setActionPlans(list);
    }, (err) => console.error("Action Plans sync failed", err));

    // 3. Sync Habits
    const qHabits = query(collection(db, "users", uid, "habits"), orderBy("createdAt", "desc"));
    const unsubHabits = onSnapshot(qHabits, (snapshot) => {
      const list: Habit[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as Habit));
      setHabits(list);
    }, (err) => console.error("Habits sync failed", err));

    // 4. Sync Tasks
    const qTasks = query(collection(db, "users", uid, "tasks"), orderBy("createdAt", "desc"));
    const unsubTasks = onSnapshot(qTasks, (snapshot) => {
      const list: Task[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as Task));
      setTasks(list);
    }, (err) => console.error("Tasks sync failed", err));

    // 5. Sync Notes
    const qNotes = query(collection(db, "users", uid, "notes"), orderBy("updatedAt", "desc"));
    const unsubNotes = onSnapshot(qNotes, (snapshot) => {
      const list: Note[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as Note));
      setNotes(list);
    }, (err) => console.error("Notes sync failed", err));

    // 6. Sync Reports
    const qReports = query(collection(db, "users", uid, "reports"), orderBy("createdAt", "desc"));
    const unsubReports = onSnapshot(qReports, (snapshot) => {
      const list: ProductivityReport[] = [];
      snapshot.forEach((doc) => list.push({ ...doc.data() } as ProductivityReport));
      setReports(list);
    }, (err) => console.error("Reports sync failed", err));

    // 7. Sync Learned Interests
    const profileRef = doc(db, "users", uid);
    const unsubInterests = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists() && docSnap.data().learnedInterests) {
        setInterests(docSnap.data().learnedInterests);
      } else {
        setInterests([]);
      }
    }, (err) => console.error("Profile settings sync failed", err));

    return () => {
      unsubGoals();
      unsubPlans();
      unsubHabits();
      unsubTasks();
      unsubNotes();
      unsubReports();
      unsubInterests();
    };
  }, [user]);

  // Seed Initial Demo Mock Data helper for pristine Workspace experience
  useEffect(() => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") return;
    
    const seedMockData = async () => {
      const uid = user.uid;
      const goalsCheck = await getDocs(collection(db, "users", uid, "goals"));
      
      if (goalsCheck.empty) {
        console.log("Empty profile detected. Seeding core demo telemetry steps...");

        // Seed 1: Mock Strategic Goal
        const goalId = `goal_seed_${Date.now()}`;
        await setDoc(doc(db, "users", uid, "goals", goalId), {
          id: goalId,
          userId: uid,
          title: "Build & Deploy LifeOS Enterprise Engine",
          description: "Ship a full-stack automated companion leveraging neural AI layers to streamline goals tracking and routine habits.",
          progress: 45,
          status: "active",
          targetDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          createdAt: new Date().toISOString()
        } as Goal);

        // Seed 2: Mock Tasks
        const t1 = `task_seed_1_${Date.now()}`;
        await setDoc(doc(db, "users", uid, "tasks", t1), {
          id: t1,
          userId: uid,
          title: "Integrate Gemini 2.5 Flash API proxy layers",
          category: "Engineering",
          deadline: new Date().toISOString().split("T")[0],
          priority: "high",
          status: "pending",
          createdAt: new Date().toISOString()
        } as Task);

        const t2 = `task_seed_2_${Date.now()}`;
        await setDoc(doc(db, "users", uid, "tasks", t2), {
          id: t2,
          userId: uid,
          title: "Design gorgeous cyberpunk sidebar navigational HUD",
          category: "UI Design",
          deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
          priority: "medium",
          status: "pending",
          createdAt: new Date().toISOString()
        } as Task);

        // Seed 3: Mock Habits
        const h1 = `habit_seed_1_${Date.now()}`;
        await setDoc(doc(db, "users", uid, "habits", h1), {
          id: h1,
          userId: uid,
          name: "Commit 100 lines of functional typescript code",
          frequency: "daily",
          streak: 4,
          history: [
            new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
            new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
          ],
          createdAt: new Date().toISOString()
        } as Habit);

        // Seed 4: Mock Note
        const n1 = `note_seed_1_${Date.now()}`;
        await setDoc(doc(db, "users", uid, "notes", n1), {
          id: n1,
          userId: uid,
          title: "LifeOS AI Operational Roadmap Notes",
          content: `## Project Vision & Architecture
This workspace holds details on the high-level roadmap.
- Complete express proxy routes for Gemini.
- Build visual cognitive interest maps.
- Test Firestore zero-trust attribute security rules.

## Priority Milestones
1. Core HUD dashboard compilation.
2. Streak tracking logic synchronization.
3. Production esbuild bundle testing.`,
          updatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        } as Note);
      }
    };

    seedMockData();
  }, [user]);

  // Auth logout handler
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // Toggle Theme Spectrum
  const toggleTheme = async () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);

    if (user) {
      try {
        await setDoc(doc(db, "users", user.uid), { theme: nextDark ? "dark" : "light" }, { merge: true });
      } catch (err) {
        console.error("Theme preference persist error", err);
      }
    }
  };

  // --- Collection Actions Handlers ---
  const handleAddGoal = async (title: string, description: string, targetDate: string) => {
    if (!user) return;
    const newId = `goal-${Date.now()}`;
    const newGoal: Goal = {
      id: newId,
      userId: user.uid,
      title,
      description,
      progress: 0,
      status: "active",
      targetDate,
      createdAt: new Date().toISOString()
    };

    if (user.uid === "simulated_local_guest_session_id") {
      const updated = [newGoal, ...goals];
      setGoals(updated);
      localStorage.setItem("local_goals", JSON.stringify(updated));
      return;
    }

    await setDoc(doc(db, "users", user.uid, "goals", newId), newGoal);
  };

  const handleUpdateGoalProgress = async (id: string, progress: number) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = goals.map(g => g.id === id ? { ...g, progress } : g);
      setGoals(updated);
      localStorage.setItem("local_goals", JSON.stringify(updated));
      return;
    }
    await setDoc(doc(db, "users", user.uid, "goals", id), { progress }, { merge: true });
  };

  const handleUpdateGoalStatus = async (id: string, status: "active" | "completed" | "paused") => {
    if (!user) return;
    const mergeData: Partial<Goal> = { status };
    if (status === "completed") {
      mergeData.progress = 100;
    }

    if (user.uid === "simulated_local_guest_session_id") {
      const updated = goals.map(g => g.id === id ? { ...g, ...mergeData } : g);
      setGoals(updated);
      localStorage.setItem("local_goals", JSON.stringify(updated));
      return;
    }

    await setDoc(doc(db, "users", user.uid, "goals", id), mergeData, { merge: true });
  };

  const handleDeleteGoal = async (id: string) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = goals.filter(g => g.id !== id);
      setGoals(updated);
      localStorage.setItem("local_goals", JSON.stringify(updated));
      return;
    }
    await deleteDoc(doc(db, "users", user.uid, "goals", id));
  };

  const handleSavePlan = async (plan: ActionPlan) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const exists = actionPlans.some(p => p.id === plan.id);
      const updated = exists ? actionPlans.map(p => p.id === plan.id ? plan : p) : [plan, ...actionPlans];
      setActionPlans(updated);
      localStorage.setItem("local_plans", JSON.stringify(updated));
      return;
    }
    await setDoc(doc(db, "users", user.uid, "action_plans", plan.id), plan);
  };

  const handleAddHabit = async (name: string, frequency: "daily" | "weekly") => {
    if (!user) return;
    const newId = `habit-${Date.now()}`;
    const newHabit: Habit = {
      id: newId,
      userId: user.uid,
      name,
      frequency,
      streak: 0,
      history: [],
      createdAt: new Date().toISOString()
    };

    if (user.uid === "simulated_local_guest_session_id") {
      const updated = [newHabit, ...habits];
      setHabits(updated);
      localStorage.setItem("local_habits", JSON.stringify(updated));
      return;
    }

    await setDoc(doc(db, "users", user.uid, "habits", newId), newHabit);
  };

  const handleToggleHabitDate = async (id: string, date: string) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = habits.map(h => {
        if (h.id !== id) return h;
        let history = [...h.history];
        let streak = h.streak;
        if (history.includes(date)) {
          history = history.filter((d) => d !== date);
          streak = Math.max(0, streak - 1);
        } else {
          history.push(date);
          streak += 1;
        }
        return { ...h, history, streak };
      });
      setHabits(updated);
      localStorage.setItem("local_habits", JSON.stringify(updated));
      return;
    }

    const habitRef = doc(db, "users", user.uid, "habits", id);
    const snap = await getDoc(habitRef);
    if (!snap.exists()) return;

    const habit = snap.data() as Habit;
    let history = [...habit.history];
    let streak = habit.streak;

    if (history.includes(date)) {
      history = history.filter((d) => d !== date);
      streak = Math.max(0, streak - 1);
    } else {
      history.push(date);
      streak += 1;
    }

    await setDoc(habitRef, { history, streak }, { merge: true });
  };

  const handleDeleteHabit = async (id: string) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = habits.filter(h => h.id !== id);
      setHabits(updated);
      localStorage.setItem("local_habits", JSON.stringify(updated));
      return;
    }
    await deleteDoc(doc(db, "users", user.uid, "habits", id));
  };

  const handleAddTask = async (title: string, priority: "low" | "medium" | "high", category: string, deadline?: string) => {
    if (!user) return;
    const newId = `task-${Date.now()}`;
    const newTask: Task = {
      id: newId,
      userId: user.uid,
      title,
      category: category || "General",
      deadline: deadline || new Date().toISOString().split("T")[0],
      priority,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    if (user.uid === "simulated_local_guest_session_id") {
      const updated = [newTask, ...tasks];
      setTasks(updated);
      localStorage.setItem("local_tasks", JSON.stringify(updated));
      return;
    }

    await setDoc(doc(db, "users", user.uid, "tasks", newId), newTask);
  };

  const handleToggleTask = async (id: string, status: "pending" | "completed") => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = tasks.map(t => t.id === id ? { ...t, status } : t);
      setTasks(updated);
      localStorage.setItem("local_tasks", JSON.stringify(updated));
      return;
    }
    await setDoc(doc(db, "users", user.uid, "tasks", id), { status }, { merge: true });
  };

  const handleDeleteTask = async (id: string) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = tasks.filter(t => t.id !== id);
      setTasks(updated);
      localStorage.setItem("local_tasks", JSON.stringify(updated));
      return;
    }
    await deleteDoc(doc(db, "users", user.uid, "tasks", id));
  };

  const handleAddNote = async (title: string, content: string) => {
    if (!user) return;
    const newId = `note-${Date.now()}`;
    const newNote: Note = {
      id: newId,
      userId: user.uid,
      title,
      content,
      updatedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    if (user.uid === "simulated_local_guest_session_id") {
      const updated = [newNote, ...notes];
      setNotes(updated);
      localStorage.setItem("local_notes", JSON.stringify(updated));
      return;
    }

    await setDoc(doc(db, "users", user.uid, "notes", newId), newNote);
  };

  const handleDeleteNote = async (id: string) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const updated = notes.filter(n => n.id !== id);
      setNotes(updated);
      localStorage.setItem("local_notes", JSON.stringify(updated));
      return;
    }
    await deleteDoc(doc(db, "users", user.uid, "notes", id));
  };

  const handleSaveReport = async (report: ProductivityReport) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      const exists = reports.some(r => r.period === report.period);
      const updated = exists ? reports.map(r => r.period === report.period ? report : r) : [report, ...reports];
      setReports(updated);
      localStorage.setItem("local_reports", JSON.stringify(updated));
      return;
    }
    await setDoc(doc(db, "users", user.uid, "reports", report.period), report);
  };

  const handleSaveInterests = async (newInterests: LearnedInterest[]) => {
    if (!user) return;
    if (user.uid === "simulated_local_guest_session_id") {
      setInterests(newInterests);
      localStorage.setItem("local_interests", JSON.stringify(newInterests));
      return;
    }
    await setDoc(doc(db, "users", user.uid), { learnedInterests: newInterests }, { merge: true });
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen w-full bg-[#0a0f1d] flex flex-col items-center justify-center gap-4 text-white font-mono">
        <Terminal className="w-12 h-12 text-cyan-400 animate-spin" />
        <span className="text-xs uppercase tracking-widest text-slate-400">Booting Cognitive Layer...</span>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen 
        onAuthSuccess={(uid, isGuest) => {
          // Auth state is synchronized via onAuthStateChanged listener
          console.log("Authentication successful, waiting for sync...");
        }} 
        isDarkMode={isDarkMode} 
      />
    );
  }

  return (
    <div className={`min-h-screen flex flex-col ${isDarkMode ? "bg-cyber-bg-dark text-slate-100" : "bg-cyber-bg-light text-slate-800"}`}>
      
      {/* Top command HUD header bar */}
      <Header 
        displayName={user.displayName}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onToggleTheme={toggleTheme}
        activeGoalsCount={goals.filter(g => g.status === "active").length}
      />

      {/* Frame content */}
      <div className="flex flex-grow overflow-hidden">
        
        {/* Left Cyber Sidebar Navigation Rail */}
        <aside className={`w-16 md:w-56 flex flex-col justify-between border-r shrink-0 transition-all ${isDarkMode ? "bg-[#0b101f]/85 border-slate-800" : "bg-white border-slate-200"}`}>
          <div className="py-6 px-3 space-y-2">
            
            {/* Dashboard Link */}
            <button
              id="tab-dashboard"
              onClick={() => setActiveTab("dashboard")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? isDarkMode ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500" : "bg-cyan-50 text-cyan-700 border-l-2 border-cyan-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Uplink Hub</span>
            </button>

            {/* Daily Planner Link */}
            <button
              id="tab-planner"
              onClick={() => setActiveTab("planner")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "planner"
                  ? isDarkMode ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500" : "bg-cyan-50 text-cyan-700 border-l-2 border-cyan-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Daily Itinerary</span>
            </button>

            {/* Goals Tracker Link */}
            <button
              id="tab-goals"
              onClick={() => setActiveTab("goals")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "goals"
                  ? isDarkMode ? "bg-purple-500/10 text-purple-400 border-l-2 border-purple-500" : "bg-purple-50 text-purple-700 border-l-2 border-purple-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <Target className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Milestones</span>
            </button>

            {/* Habit Tracker Link */}
            <button
              id="tab-habits"
              onClick={() => setActiveTab("habits")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "habits"
                  ? isDarkMode ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500" : "bg-cyan-50 text-cyan-700 border-l-2 border-cyan-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <RefreshCw className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Routines</span>
            </button>

            {/* Task Manager Link */}
            <button
              id="tab-tasks"
              onClick={() => setActiveTab("tasks")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "tasks"
                  ? isDarkMode ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500" : "bg-cyan-50 text-cyan-700 border-l-2 border-cyan-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <CheckSquare className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Task Backlog</span>
            </button>

            {/* Notes Manager Link */}
            <button
              id="tab-notes"
              onClick={() => setActiveTab("notes")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "notes"
                  ? isDarkMode ? "bg-purple-500/10 text-purple-400 border-l-2 border-purple-500" : "bg-purple-50 text-purple-700 border-l-2 border-purple-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <FileText className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Documents</span>
            </button>

            {/* Cognitive Interest Mind-mapper Link */}
            <button
              id="tab-interests"
              onClick={() => setActiveTab("interests")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "interests"
                  ? isDarkMode ? "bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500" : "bg-cyan-50 text-cyan-700 border-l-2 border-cyan-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <Brain className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Interests Profile</span>
            </button>

            {/* Productivity Diagnostic Audits Link */}
            <button
              id="tab-reports"
              onClick={() => setActiveTab("reports")}
              className={`w-full py-2.5 px-3 rounded-lg flex items-center gap-3 transition-all cursor-pointer ${
                activeTab === "reports"
                  ? isDarkMode ? "bg-purple-500/10 text-purple-400 border-l-2 border-purple-500" : "bg-purple-50 text-purple-700 border-l-2 border-purple-600"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/10 dark:hover:bg-slate-900/40"
              }`}
            >
              <BarChart2 className="w-5 h-5" />
              <span className="hidden md:inline text-xs font-semibold">Diagnostics</span>
            </button>

          </div>

          {/* Left Rail Footer badge */}
          <div className="hidden md:block py-4 px-6 border-t border-slate-100 dark:border-slate-800 text-[9px] font-mono text-slate-500">
            <span>SECURE_SESSION // ESTABLISHED</span>
          </div>
        </aside>

        {/* Main Work Area Workspace Canvas */}
        <main className={`flex-grow overflow-y-auto p-6 transition-all relative ${isDarkMode ? "cyber-grid" : "cyber-grid-light"}`}>
          {activeTab === "dashboard" && (
            <Dashboard 
              displayName={user.displayName}
              goals={goals}
              habits={habits}
              tasks={tasks}
              notes={notes}
              isDarkMode={isDarkMode}
              onAddTask={handleAddTask}
              onAddNote={handleAddNote}
              onToggleTask={handleToggleTask}
            />
          )}

          {activeTab === "planner" && (
            <DailyPlanner 
              actionPlans={actionPlans}
              goals={goals}
              habits={habits}
              tasks={tasks}
              isDarkMode={isDarkMode}
              onSavePlan={handleSavePlan}
            />
          )}

          {activeTab === "goals" && (
            <GoalsTracker 
              goals={goals}
              isDarkMode={isDarkMode}
              onAddGoal={handleAddGoal}
              onUpdateGoalProgress={handleUpdateGoalProgress}
              onUpdateGoalStatus={handleUpdateGoalStatus}
              onDeleteGoal={handleDeleteGoal}
            />
          )}

          {activeTab === "habits" && (
            <HabitTracker 
              habits={habits}
              isDarkMode={isDarkMode}
              onAddHabit={handleAddHabit}
              onToggleHabitDate={handleToggleHabitDate}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {activeTab === "tasks" && (
            <TaskManager 
              tasks={tasks}
              isDarkMode={isDarkMode}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
            />
          )}

          {activeTab === "notes" && (
            <NotesManager 
              notes={notes}
              isDarkMode={isDarkMode}
              onAddNote={handleAddNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === "interests" && (
            <InterestLearner 
              interests={interests}
              notes={notes}
              tasks={tasks}
              isDarkMode={isDarkMode}
              onSaveInterests={handleSaveInterests}
            />
          )}

          {activeTab === "reports" && (
            <ProductivityReports 
              reports={reports}
              goals={goals}
              habits={habits}
              tasks={tasks}
              notes={notes}
              isDarkMode={isDarkMode}
              onSaveReport={handleSaveReport}
            />
          )}
        </main>

      </div>
      <SpeedInsights />
    </div>
  );
}
