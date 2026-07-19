export interface UserProfile {
  userId: string;
  email: string;
  displayName?: string;
  interests: string[];
  theme: "dark" | "light";
  createdAt: string;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description: string;
  progress: number; // 0 to 100
  status: "active" | "completed" | "paused";
  targetDate: string; // YYYY-MM-DD
  createdAt: string;
}

export interface ActionItem {
  id: string;
  title: string;
  completed: boolean;
  timeSlot?: string; // e.g., "09:00 AM"
  category?: string;
}

export interface ActionPlan {
  id: string; // usually YYYY-MM-DD
  userId: string;
  date: string; // YYYY-MM-DD
  focusText: string; // AI generated focus statement
  actions: ActionItem[];
  completed: boolean;
  createdAt: string;
}

export interface Habit {
  id: string;
  userId: string;
  name: string;
  frequency: "daily" | "weekly";
  streak: number;
  history: string[]; // dates of completion YYYY-MM-DD
  createdAt: string;
}

export interface Task {
  id: string;
  userId: string;
  title: string;
  category: string;
  deadline: string; // YYYY-MM-DD
  priority: "low" | "medium" | "high";
  status: "pending" | "completed";
  createdAt: string;
}

export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string; // markdown content
  updatedAt: string;
  createdAt: string;
}

export interface ProductivityReport {
  id: string;
  userId: string;
  period: "daily" | "weekly" | "monthly";
  date: string; // starting date
  completionScore: number; // 0 - 100
  summary: string; // AI generated markdown summary
  stats: {
    tasksCreated: number;
    tasksCompleted: number;
    habitsMaintained: number;
    goalsAdvanced: number;
  };
  createdAt: string;
}

export interface LearnedInterest {
  category: string;
  weight: number; // 0 - 100
  subtopics: string[];
  recommendedActions: string[];
}
