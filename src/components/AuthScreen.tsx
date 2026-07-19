import React, { useState } from "react";
import { auth, db } from "../lib/firebase";
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { Cpu, Mail, Lock, ShieldAlert, ArrowRight, UserCheck, ExternalLink, AlertTriangle } from "lucide-react";
import { motion } from "motion/react";

interface AuthScreenProps {
  onAuthSuccess: (userId: string, isGuest: boolean) => void;
  isDarkMode: boolean;
}

export default function AuthScreen({ onAuthSuccess, isDarkMode }: AuthScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOperationNotAllowedError, setIsOperationNotAllowedError] = useState(false);
  const [attemptedProvider, setAttemptedProvider] = useState<string>("");

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    setIsOperationNotAllowedError(false);
    setAttemptedProvider("");
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;

      // Initialize or retrieve user doc
      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);
      if (!userDoc.exists()) {
        await setDoc(userDocRef, {
          userId: user.uid,
          email: user.email || "google_user@example.com",
          displayName: user.displayName || "Google Navigator",
          interests: ["Machine Learning", "Daily Organization", "Habit Optimization"],
          theme: isDarkMode ? "dark" : "light",
          createdAt: new Date().toISOString(),
        });
      }
      onAuthSuccess(user.uid, false);
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === "auth/operation-not-allowed") {
        setIsOperationNotAllowedError(true);
        setAttemptedProvider("Google");
        friendlyMessage = "Google Sign-In is disabled. Please verify that Google Login is enabled as a sign-in provider in your Firebase Console (Authentication > Sign-in method).";
      } else if (err.code === "auth/popup-blocked") {
        friendlyMessage = "The authentication popup was blocked. Please allow popups for this site.";
      } else if (err.code === "auth/popup-closed-by-user") {
        friendlyMessage = "The login popup was closed before completing authentication. Please try again.";
      }
      setError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsOperationNotAllowedError(false);
    setAttemptedProvider("");
    setIsLoading(true);

    const trimmedEmail = email.trim();
    const trimmedDisplayName = displayName.trim();

    try {
      if (isRegistering) {
        if (!trimmedEmail || !password || !trimmedDisplayName) {
          throw new Error("All fields are required for registration.");
        }
        // Firebase Auth Create User
        const userCredential = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        const user = userCredential.user;

        // Initialize user document in firestore
        await setDoc(doc(db, "users", user.uid), {
          userId: user.uid,
          email: user.email,
          displayName: trimmedDisplayName,
          interests: ["Machine Learning", "Daily Organization", "Habit Optimization"],
          theme: isDarkMode ? "dark" : "light",
          createdAt: new Date().toISOString(),
        });

        onAuthSuccess(user.uid, false);
      } else {
        if (!trimmedEmail || !password) {
          throw new Error("Email and password are required.");
        }
        // Firebase Auth Sign In
        const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onAuthSuccess(userCredential.user.uid, false);
      }
    } catch (err: any) {
      console.error(err);
      let friendlyMessage = err.message;
      if (err.code === "auth/operation-not-allowed") {
        setIsOperationNotAllowedError(true);
        setAttemptedProvider("Email/Password");
        friendlyMessage = "Email/Password authentication is disabled in your Firebase configuration. Please use the Google Sign-In button below, or go to the Firebase Console (Auth > Sign-in method) to enable Email/Password.";
      } else if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        friendlyMessage = "Invalid credentials. Please verify your email and password. If you don't have an account yet, click 'Establish a brand-new LifeOS core profile' at the bottom to register first.";
      } else if (err.code === "auth/email-already-in-use") {
        friendlyMessage = "This email is already linked with another LifeOS profile.";
      } else if (err.code === "auth/weak-password") {
        friendlyMessage = "Password must be at least 6 characters long.";
      }
      setError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen w-full flex items-center justify-center relative p-4 transition-colors duration-500 ${isDarkMode ? "bg-cyber-bg-dark text-slate-100 cyber-grid" : "bg-cyber-bg-light text-slate-800 cyber-grid-light"}`}>
      
      {/* Dynamic Glow Accents */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div 
        id="auth-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`w-full max-w-md rounded-2xl border p-8 shadow-2xl relative overflow-hidden backdrop-blur-xl ${isDarkMode ? "bg-[#111827]/80 border-slate-800" : "bg-white/90 border-slate-200"}`}
      >
        {/* Shimmer line top */}
        <div className="absolute top-0 left-0 right-0 h-1 shimmer-border" />

        {/* Brand logo */}
        <div className="flex flex-col items-center text-center mb-6">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 15 }}
            className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 border shadow-lg ${isDarkMode ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 ai-pulse-glow" : "bg-cyan-50 border-cyan-200 text-cyan-500"}`}
          >
            <Cpu className="w-8 h-8" />
          </motion.div>
          <h1 className="text-3xl font-bold font-display tracking-tight">
            Life<span className={isDarkMode ? "text-cyan-400" : "text-cyan-600"}>OS</span> AI
          </h1>
          <p className={`text-xs mt-1 max-w-[260px] ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            The intelligence layer designed to proactively architect your daily potential.
          </p>
        </div>

        {/* Account Switcher Tabs */}
        <div className={`flex p-1 rounded-xl mb-5 border ${isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-100 border-slate-200"}`}>
          <button
            id="tab-login"
            type="button"
            onClick={() => {
              setIsRegistering(false);
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              !isRegistering
                ? (isDarkMode ? "bg-cyan-500 text-slate-950 shadow-lg font-bold" : "bg-white text-cyan-600 shadow-sm font-bold")
                : (isDarkMode ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800")
            }`}
          >
            Log In (Account Holder)
          </button>
          <button
            id="tab-signup"
            type="button"
            onClick={() => {
              setIsRegistering(true);
              setError(null);
            }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
              isRegistering
                ? (isDarkMode ? "bg-cyan-500 text-slate-950 shadow-lg font-bold" : "bg-white text-cyan-600 shadow-sm font-bold")
                : (isDarkMode ? "text-slate-400 hover:text-slate-200" : "text-slate-500 hover:text-slate-800")
            }`}
          >
            Sign Up (New User)
          </button>
        </div>

        {/* Onboarding / Setup Steps Guidelines for Registering Users */}
        {isRegistering && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`mb-5 p-3.5 rounded-xl border text-[11px] leading-relaxed ${isDarkMode ? "bg-cyan-500/5 border-cyan-500/10 text-slate-300" : "bg-cyan-50/50 border-cyan-200 text-slate-700"}`}
          >
            <span className={`font-bold uppercase tracking-wider block mb-1 text-[10px] ${isDarkMode ? "text-cyan-400" : "text-cyan-600"}`}>LifeOS Registration Steps</span>
            <ol className="space-y-1.5 list-decimal list-inside text-[11px]">
              <li>Choose a <strong>Display Name</strong> for your personal AI companion</li>
              <li>Provide a valid <strong>Email</strong> and set a safe <strong>Password</strong></li>
              <li>Click <strong>Generate Identity</strong> below to secure your cloud Firestore database and enter your workspace</li>
            </ol>
          </motion.div>
        )}

        {/* Error message */}
        {error && !isOperationNotAllowedError && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 p-3 rounded-lg flex flex-col gap-2 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs"
          >
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
            {error.includes("register first") && !isRegistering && (
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(true);
                  setError(null);
                }}
                className="self-start mt-1 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 transition-all cursor-pointer underline decoration-dotted"
              >
                Switch to Sign Up (New User)
              </button>
            )}
          </motion.div>
        )}

        {/* Operation Not Allowed Instructions Box */}
        {isOperationNotAllowedError && (
          <motion.div
            id="auth-config-alert"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`mb-6 p-4 rounded-xl border flex flex-col gap-3 text-xs leading-relaxed ${isDarkMode ? "bg-amber-500/10 border-amber-500/30 text-amber-200" : "bg-amber-50 border-amber-200 text-amber-800"}`}
          >
            <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-[10px]">
              <AlertTriangle className="w-4.5 h-4.5 text-amber-400 shrink-0" />
              <span>Firebase Provider Setup Required</span>
            </div>
            <p>
              The <strong>{attemptedProvider}</strong> sign-in provider is disabled in your Firebase project. To enable it:
            </p>
            <ol className="list-decimal list-inside space-y-1 ml-1 text-slate-400">
              <li>Open your <a href="https://console.firebase.google.com/project/gen-lang-client-0413911668/authentication/providers" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-cyan-400 inline-flex items-center gap-0.5 hover:text-cyan-300">Firebase Console <ExternalLink className="w-3 h-3" /></a></li>
              <li>Navigate to <strong>Authentication &gt; Sign-in method</strong></li>
              <li>Click <strong>Add new provider</strong>, choose <strong>{attemptedProvider}</strong>, enable it and save</li>
            </ol>
          </motion.div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Display Name</label>
              <div className="relative">
                <input
                  id="reg-name"
                  type="text"
                  placeholder="e.g. Neo Spartan"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none transition-all ${isDarkMode ? "bg-slate-900/50 border-slate-800 focus:border-cyan-500 text-white" : "bg-slate-50 border-slate-200 focus:border-cyan-600 text-slate-900"}`}
                />
                <UserCheck className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Security Email</label>
            <div className="relative">
              <input
                id="auth-email"
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none transition-all ${isDarkMode ? "bg-slate-900/50 border-slate-800 focus:border-cyan-500 text-white" : "bg-slate-50 border-slate-200 focus:border-cyan-600 text-slate-900"}`}
              />
              <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-slate-400">Access Password</label>
            <div className="relative">
              <input
                id="auth-pass"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 rounded-lg border text-sm outline-none transition-all ${isDarkMode ? "bg-slate-900/50 border-slate-800 focus:border-cyan-500 text-white" : "bg-slate-50 border-slate-200 focus:border-cyan-600 text-slate-900"}`}
              />
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            </div>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            disabled={isLoading}
            className={`w-full py-2.5 mt-2 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${isDarkMode ? "bg-cyan-500 hover:bg-cyan-400 text-[#0a0f1d] hover:shadow-[0_0_15px_rgba(6,182,212,0.4)]" : "bg-cyan-600 hover:bg-cyan-700 text-white hover:shadow-lg"} disabled:opacity-50`}
          >
            {isLoading ? "Synchronizing..." : isRegistering ? "Generate Identity" : "Establish Secure Uplink"}
            {!isLoading && <ArrowRight className="w-4 h-4" />}
          </button>
        </form>

        <button
          id="google-signin-btn"
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading}
          className={`w-full py-2.5 mt-3 rounded-lg font-medium text-sm transition-all flex items-center justify-center gap-2 border cursor-pointer ${isDarkMode ? "border-slate-800 bg-slate-950/60 hover:bg-slate-900 text-slate-200 hover:border-cyan-500/30" : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:border-slate-300"}`}
        >
          <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
          </svg>
          {isLoading ? "Authenticating..." : "Sign In with Google"}
        </button>


        <div className="text-center mt-6">
          <button
            id="toggle-auth-mode"
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs text-slate-400 hover:text-slate-200 underline transition-all bg-transparent border-0 cursor-pointer"
          >
            {isRegistering ? "Back to secure log-in interface" : "Establish a brand-new LifeOS core profile"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
